# Robo Advisor Order Splitter

A TypeScript-based Express.js API that splits investment orders across multiple stocks based on portfolio weights. This service calculates the appropriate share quantities for each symbol in a portfolio, taking into account market timing and order splitting logic.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture & Flow](#architecture--flow)
- [Approach / Thought Process](#approach--thought-process)
- [Assumptions](#assumptions)
- [Challenges Faced](#challenges-faced)
- [Production Migration Considerations](#production-migration-considerations)
- [LLM Usage](#llm-usage)
- [Implementation Details](#implementation-details)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Configuration](#configuration)
- [Dependencies](#dependencies)

---

## Overview

The **Robo Advisor Order Splitter** is a backend service that:

1. Accepts an investment order with a total amount and portfolio allocation weights
2. Splits the order across multiple stocks based on the provided weights
3. Calculates the quantity of shares to purchase/sell for each symbol
4. Determines the next valid market execution time (IST timezone)
5. Returns a complete order with calculated quantities and execution timing

This is commonly used in robo-advisory platforms where user investments need to be automatically allocated across multiple assets according to their target portfolio allocations.

---

## Architecture & Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Request Flow                                     │
└─────────────────────────────────────────────────────────────────────────┘

  Client                   Express Server              Orders Service
     │                           │                           │
     │  POST /users/{userId}     │                           │
     │  /orders                 │                           │
     │ ─────────────────────>   │                           │
     │  { orderType,            │                           │
     │    totalAmount,          │                           │
     │    portfolio: [{         │                           │
     │      symbol, weight      │                           │
     │    }],                   │                           │
     │    prices?               │                           │
     │  }                       │                           │
     │                           │                           │
     │                           │  1. Validate DTO         │
     │                           │  2. Check weight sum=100 │
     │                           │  3. Call service         │
     │                           │ ─────────────────────>   │
     │                           │                           │
     │                           │  4. Calculate quantities │
     │                           │  5. Get market date      │
     │                           │  6. Create order         │
     │                           │                           │
     │                           │  7. Return Order         │
     │                           │ <─────────────────────   │
     │                           │                           │
     │  { id, orderType,        │                           │
     │    items: [{             │                           │
     │      symbol, amount,     │                           │
     │      price, quantity     │                           │
     │    }],                   │                           │
     │    executeAtUtc,         │                           │
     │    executeAtIst }        │                           │
     │ <─────────────────────   │                           │
     │                           │                           │


┌─────────────────────────────────────────────────────────────────────────┐
│                     Component Interaction                                │
└─────────────────────────────────────────────────────────────────────────┘

  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌──────────┐
  │  Controller │────>│   Service   │────>│   Models    │────>│  Utils   │
  │             │     │             │     │             │     │          │
  │ - Validation│     │ - Business  │     │ - Order     │     │ - Market │
  │ - Response  │     │   Logic     │     │ - OrderItem │     │   Date   │
  └─────────────┘     └─────────────┘     └─────────────┘     └──────────┘
         │                   │                                      │
         │                   │                                      │
         └───────────────────┴──────────────────────────────────────┘
                                   │
                            ┌──────▼──────┐
                            │   Routes    │
                            │   (Swagger) │
                            └─────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                      Order Calculation Flow                              │
└─────────────────────────────────────────────────────────────────────────┘

  Input:                    Processing:                   Output:
  ──────                    ───────────                   ──────
  totalAmount: 1000         ┌─────────────────┐
  portfolio:          ──>   │ 1. For each     │
    AAPL: 50%               │    portfolio item│
    TSLA: 50%               │    Calculate:    │
                            │    amount =      │
                            │    totalAmount * │
                            │    (weight/100)  │
                            │                  │
                            │ 2. Get price     │
                            │    (from input   │
                            │    or default 100│
                            │                  │
                            │ 3. Calculate:    │
                            │    quantity =    │
                            │    amount /      │
                            │    price         │
                            │    (3 decimals)  │
                            └─────────────────┘
                                              │
                                              ▼
                            ┌───────────────────────────────┐
                            │ Order Item:                   │
                            │ {                             │
                            │   symbol: "AAPL",             │
                            │   amount: 500,                │  AAPL: 500/100=5
                            │   price: 100,                 │  TSLA: 500/100=5
                            │   quantity: 5                 │
                            │ }                             │
                            └───────────────────────────────┘
```

---

## Approach / Thought Process

### DTOs, Validation, and In-Memory Storage

- **Designed CreateOrderDto and PortfolioItemDto** to strictly validate input using class-validator decorators
- **Used class-transformer** to convert raw JSON into typed DTO instances, ensuring type safety and consistent validation
- **Chose in-memory storage** (Map<string, Order[]>) keyed by userId for simplicity and fast lookups during this prototype
- **Centralized order creation logic** in OrdersService to separate business logic from request handling

### Order Splitting, Precision, and Market Date Logic

- **Split total investment amount** proportionally across portfolio items based on their weights
- **Calculated share quantity** as amount / price and applied a fixed decimal precision (SHARE_DECIMAL_PLACES = 3) to avoid floating-point rounding issues
- **Implemented getNextMarketDate()** to determine valid market execution time:
  - Orders scheduled for next valid market hour (9:00 AM IST)
  - Handles weekends (next Monday) and after-market hours (next trading day)
  - Stores UTC for backend consistency, converts to IST for user-facing response

## Assumptions

- Orders are stored in-memory, no database is used in this prototype
- Default share price = 100 if a price is not provided in the request
- Total portfolio weight must equal 100%; enforced with validation
- Market hours: 9:00 AM – 5:00 PM IST, Monday to Friday
- Timezones: IST for display, UTC for storage
- Order types supported: BUY / SELL only
- Duplicate portfolio symbols are allowed (though in production, validation might restrict duplicates)

## Challenges Faced

- **Decimal precision**: Ensuring quantities are rounded correctly while preserving the total investment
- **Duplicate symbols in portfolio**: Handling repeated symbols without merging automatically
- **Weekend/after-hours market calculation**: Accurately scheduling execution dates and skipping weekends
- **In-memory testing**: Simulating multiple users and verifying Map-based storage
- **Swagger examples vs runtime data**: Sample JSON in Swagger is static, while actual order data is generated dynamically

## Production Migration Considerations

- **Database persistence**: Use a relational DB (Postgres) or document DB (MongoDB) to persist orders
- **Security controls**:
  - JWT authentication for users
  - HTTPS for secure communication
  - Rate limiting to prevent abuse
- **Logging & observability**: Structured logging, request/response metrics, error tracking
- **Input validation at scale**: Additional checks, sanitization, schema enforcement at API gateway or service layer
- **Error handling & retries**: Retry failed order executions, handle partial failures, ensure idempotency

## LLM Usage

ChatGPT / GPT assisted in:

- Generating initial skeletons for OrdersService and OrdersController
- Writing Swagger documentation blocks for routes and DTOs
- Creating Jest test scaffolding for unit and E2E tests

**Benefits**: Saved time in boilerplate generation, helped structure validation and response formatting, and provided examples for handling precision and market date calculations.

**Example**: LLM suggested splitting order calculation into `amount = totalAmount * weight/100` and rounding to 3 decimals, which became the core logic.

---

## Implementation Details

### 1. Core Components

#### DTOs (Data Transfer Objects)
```typescript
// CreateOrderDto - Main input structure
{
  orderType: 'BUY' | 'SELL',     // Type of order
  totalAmount: number,            // Total investment amount
  portfolio: PortfolioItemDto[],  // Array of symbol-weight pairs
  prices?: Record<string, number> // Optional price map
}

// PortfolioItemDto - Individual portfolio allocation
{
  symbol: string,   // Stock ticker (e.g., "AAPL")
  weight: number    // Allocation weight (0-100)
}
```

#### Order Model
```typescript
// Order - Complete order structure
{
  id: string,              // Unique order identifier
  orderType: OrderType,    // BUY or SELL
  userId: string,          // User who placed the order
  executeAtUtc: string,    // Execution time in UTC
  executeAtIst: string,    // Execution time in IST (user-friendly)
  items: OrderItem[]       // Split order items
}

// OrderItem - Individual stock allocation
{
  symbol: string,   // Stock ticker
  amount: number,   // Amount allocated to this stock
  price: number,    // Share price used
  quantity: number  // Number of shares (3 decimal precision)
}
```

### 2. Order Calculation Algorithm

```
For each portfolio item:
  1. Calculate allocation amount:
     amount = totalAmount × (weight / 100)

  2. Determine share price:
     price = prices[symbol] ?? DEFAULT_PRICE (100)

  3. Calculate quantity:
     quantity = amount / price
     (rounded to 3 decimal places)
```

### 3. Market Date Calculation

```typescript
function getNextMarketDate() {
  // Current time in IST
  const now = getISTNow();

  // Check if weekend (0 = Sunday, 6 = Saturday)
  if (day === 0 || day === 6) {
    // Move to next Monday 9 AM
    while (day is weekend) { date += 1 }
    date.setHours(9, 0, 0, 0);
  }

  // Check if before market open (before 9 AM)
  else if (hour < 9) {
    date.setHours(9, 0, 0, 0);
  }

  // Check if after market close (5 PM or later)
  else if (hour >= 17) {
    date.setDate(date.getDate() + 1);
    // Skip to Monday if weekend
    while (day is weekend) { date += 1 }
    date.setHours(9, 0, 0, 0);
  }

  // Otherwise, execute immediately
  return {
    executeAtUtc: date.toISOString(),
    executeAtIst: date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  };
}
```

### 4. Validation Pipeline

```
Request Body
    │
    ▼
┌───────────────┐
│ express.json()│  Parse JSON body
└───────────────┘
    │
    ▼
┌───────────────────────┐
│ plainToInstance()     │  Transform to DTO instances
└───────────────────────┘
    │
    ▼
┌───────────────────────┐
│ @Validate()           │  Run class-validator decorators
│ - @IsEnum()           │  Check orderType is BUY or SELL
│ - @IsNumber()         │  Validate totalAmount
│ - @IsArray()          │  Ensure portfolio is array
│ - @ValidateNested()   │  Validate each portfolio item
│ - @IsString()         │  Validate symbol
│ - @IsNumber()         │  Validate weight
└───────────────────────┘
    │
    ▼ (if errors)
┌───────────────┐
│ 400 Bad Request│  Return validation errors
└───────────────┘
    │
    ▼ (if valid)
┌───────────────────────┐
│ Custom Validation     │  Additional checks
│ - Weight sum = 100    │
└───────────────────────┘
```

### 5. Middleware Stack

```typescript
// Request processing order:
app.use(express.json({ strict: true }));     // 1. Parse JSON
app.use(responseTime);                       // 2. Track response time
app.use('/users', ordersRoutes);             // 3. Route handling
app.use(errorHandler);                       // 4. Error handling
```

---

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Swagger Documentation
```
http://localhost:3000/api-docs
```

### Endpoints

#### 1. Create Order

```http
POST /users/:userId/orders
```

**Parameters:**
| Name | Type | Location | Description |
|------|------|----------|-------------|
| `userId` | string | path | Unique user identifier |

**Request Body:**
```json
{
  "orderType": "BUY",
  "totalAmount": 1000,
  "portfolio": [
    { "symbol": "AAPL", "weight": 50 },
    { "symbol": "TSLA", "weight": 50 }
  ],
  "prices": {
    "AAPL": 150,
    "TSLA": 200
  }
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "orderType": "BUY",
  "userId": "user123",
  "executeAtUtc": "2024-01-15T09:00:00.000Z",
  "executeAtIst": "15/01/2024, 14:30:00",
  "items": [
    {
      "symbol": "AAPL",
      "amount": 500,
      "price": 150,
      "quantity": 3.333
    },
    {
      "symbol": "TSLA",
      "amount": 500,
      "price": 200,
      "quantity": 2.5
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request` - Validation failed or weight sum ≠ 100
- `500 Internal Server Error` - Server error

---

#### 2. Get Orders

```http
GET /users/:userId/orders
```

**Parameters:**
| Name | Type | Location | Description |
|------|------|----------|-------------|
| `userId` | string | path | Unique user identifier (use "0" for all orders) |

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "orderType": "BUY",
    "userId": "user123",
    "executeAtUtc": "2024-01-15T09:00:00.000Z",
    "executeAtIst": "15/01/2024, 14:30:00",
    "items": [...]
  }
]
```

---

## Project Structure

```
robo-advisor-order-splitter/
├── src/
│   ├── __mock/
│   │   └── uuid.ts                    # Mock UUID for testing
│   ├── __test/
│   │   ├── jest.setup.ts              # Jest setup file
│   │   ├── orders.e2e.test.ts         # End-to-end API tests
│   │   └── orders.service.test.ts     # Service unit tests
│   ├── config/
│   │   └── share.config.ts            # Share calculation constants
│   ├── controllers/
│   │   └── orders.controller.ts       # Request handling & validation
│   ├── dto/
│   │   ├── create-order.dto.ts        # Create order input validation
│   │   └── portfolio-item.dto.ts      # Portfolio item validation
│   ├── middleware/
│   │   └── response-time.middleware.ts # Response time logging
│   ├── models/
│   │   └── order.model.ts             # TypeScript interfaces
│   ├── routes/
│   │   └── orders.routes.ts           # Route definitions & Swagger docs
│   ├── services/
│   │   └── orders.service.ts          # Business logic
│   ├── utils/
│   │   └── market-date.utils.ts       # Market timing utilities
│   ├── app.ts                         # Express app configuration
│   ├── server.ts                      # Server entry point
│   └── swagger.ts                     # Swagger configuration
├── jest.config.js                     # Jest configuration
├── package.json                       # Dependencies & scripts
└── tsconfig.json                      # TypeScript configuration
```

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd assignment-node/robo-advisor-order-splitter

# Install dependencies
npm install
```

### Development

```bash
# Run in development mode with hot reload
npm run dev

# Server will start at http://localhost:3000
# Swagger docs at http://localhost:3000/api-docs
```

### Production

```bash
# Build the TypeScript project
npm run build

# Start the compiled server
npm start

# Server will run on http://localhost:3000
```

---

## Testing

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Generate Coverage Report

```bash
npm run test:coverage
```

### Test Coverage

The project includes comprehensive tests:

1. **Unit Tests** (`orders.service.test.ts`):
   - Order creation with fixed price
   - Order creation with custom prices
   - Quantity calculation accuracy

2. **E2E Tests** (`orders.e2e.test.ts`):
   - Valid order creation
   - Weight validation (must sum to 100)
   - Invalid order type handling
   - Empty portfolio validation
   - Price override functionality
   - Order retrieval

---

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |

### Constants

Defined in `src/config/share.config.ts`:

```typescript
export const SHARE_DECIMAL_PLACES = 3;  // Precision for quantity calculation
```

## Dependencies

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| class-transformer | ^0.5.1 | Transform plain objects to class instances |
| class-validator | ^0.14.3 | Decorator-based validation for DTOs |
| express | ^5.2.1 | Web framework for Node.js |
| reflect-metadata | ^0.2.2 | Metadata reflection for decorators |
| swagger-jsdoc | ^6.2.8 | Generate OpenAPI spec from JSDoc comments |
| swagger-ui-express | ^5.0.1 | Serve Swagger UI documentation |
| uuid | ^13.0.0 | Generate unique identifiers for orders |
| yamljs | ^0.3.0 | Parse and serialize YAML for Swagger |
| zod | ^4.3.6 | Schema validation (additional validation layer) |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @types/express | ^5.0.6 | TypeScript types for Express |
| @types/jest | ^30.0.0 | TypeScript types for Jest |
| @types/node | ^25.1.0 | TypeScript types for Node.js |
| @types/supertest | ^6.0.3 | TypeScript types for supertest |
| @types/swagger-jsdoc | ^6.0.4 | TypeScript types for swagger-jsdoc |
| @types/swagger-ui-express | ^4.1.8 | TypeScript types for swagger-ui-express |
| jest | ^30.2.0 | Testing framework |
| supertest | ^7.2.2 | HTTP integration testing |
| ts-jest | ^29.4.6 | Jest transformer for TypeScript |
| ts-node-dev | ^2.0.0 | TypeScript execution with hot reload |
| typescript | ^5.9.3 | TypeScript compiler |

---

## Key Features

✅ **Weight-Based Order Splitting** - Automatically distributes investments across multiple stocks based on portfolio weights

✅ **Precise Quantity Calculation** - Calculates share quantities with 3 decimal place precision

✅ **Market Timing** - Intelligently schedules orders for valid market hours (IST timezone)

✅ **Input Validation** - Comprehensive validation using class-validator decorators

✅ **Swagger Documentation** - Auto-generated API documentation

✅ **Response Time Tracking** - Built-in middleware for performance monitoring

✅ **Comprehensive Testing** - Unit and E2E tests with Jest and supertest

✅ **TypeScript** - Full type safety throughout the codebase

---

## Example Usage

### Create a Diversified Portfolio Order

```bash
curl -X POST http://localhost:3000/users/user-001/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderType": "BUY",
    "totalAmount": 10000,
    "portfolio": [
      { "symbol": "AAPL", "weight": 30 },
      { "symbol": "GOOGL", "weight": 30 },
      { "symbol": "MSFT", "weight": 25 },
      { "symbol": "AMZN", "weight": 15 }
    ],
    "prices": {
      "AAPL": 180,
      "GOOGL": 140,
      "MSFT": 375,
      "AMZN": 155
    }
  }'
```

**Response:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "orderType": "BUY",
  "userId": "user-001",
  "executeAtUtc": "2024-01-15T09:00:00.000Z",
  "executeAtIst": "15/01/2024, 14:30:00",
  "items": [
    {
      "symbol": "AAPL",
      "amount": 3000,
      "price": 180,
      "quantity": 16.667
    },
    {
      "symbol": "GOOGL",
      "amount": 3000,
      "price": 140,
      "quantity": 21.429
    },
    {
      "symbol": "MSFT",
      "amount": 2500,
      "price": 375,
      "quantity": 6.667
    },
    {
      "symbol": "AMZN",
      "amount": 1500,
      "price": 155,
      "quantity": 9.677
    }
  ]
}
```

---

## License

ISC

