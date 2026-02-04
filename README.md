# Robo Advisor Order Splitter

A TypeScript-based Express.js API that splits investment orders across multiple stocks based on portfolio weights.

## Table of Contents

- [Must Compile](#must-compile)
- [Execution Instructions](#execution-instructions)
- [API Endpoints](#api-endpoints)
- [Example Requests](#example-requests)
- [Dependencies](#dependencies)

---

## Must Compile

The project is fully TypeScript-based and must be compiled before running in production.

```bash
# Build the TypeScript project
npm run build

# Start the compiled server
npm start
```

---

## Execution Instructions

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

### Run in Development Mode

```bash
# Run with hot reload
npm run dev

# Server starts at http://localhost:3000
# Swagger docs at http://localhost:3000/api-docs
```

### Run Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage
```

---

## API Endpoints

### Base URL

```
http://localhost:3000
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/users/:userId/orders` | Create a new order |
| GET | `/users/:userId/orders` | Get all orders for a user |

---

## Example Requests

### 1. Create Order - Basic

**Request:**
```bash
curl -X POST http://localhost:3000/users/user-001/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderType": "BUY",
    "totalAmount": 1000,
    "portfolio": [
      { "symbol": "AAPL", "weight": 50 },
      { "symbol": "TSLA", "weight": 50 }
    ]
  }'
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "orderType": "BUY",
  "userId": "user-001",
  "executeAtUtc": "2024-01-15T09:00:00.000Z",
  "executeAtIst": "15/01/2024, 14:30:00",
  "items": [
    {
      "symbol": "AAPL",
      "amount": 500,
      "price": 100,
      "quantity": 5
    },
    {
      "symbol": "TSLA",
      "amount": 500,
      "price": 100,
      "quantity": 5
    }
  ]
}
```

---

### 2. Create Order - With Custom Prices

**Request:**
```bash
curl -X POST http://localhost:3000/users/user-002/orders \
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

**Response (201 Created):**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "orderType": "BUY",
  "userId": "user-002",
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

### 3. Create Order - SELL Type

**Request:**
```bash
curl -X POST http://localhost:3000/users/user-003/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderType": "SELL",
    "totalAmount": 5000,
    "portfolio": [
      { "symbol": "NVDA", "weight": 60 },
      { "symbol": "AMD", "weight": 40 }
    ],
    "prices": {
      "NVDA": 500,
      "AMD": 150
    }
  }'
```

**Response (201 Created):**
```json
{
  "id": "98765432-e89b-12d3-a456-426614174000",
  "orderType": "SELL",
  "userId": "user-003",
  "executeAtUtc": "2024-01-15T09:00:00.000Z",
  "executeAtIst": "15/01/2024, 14:30:00",
  "items": [
    {
      "symbol": "NVDA",
      "amount": 3000,
      "price": 500,
      "quantity": 6
    },
    {
      "symbol": "AMD",
      "amount": 2000,
      "price": 150,
      "quantity": 13.333
    }
  ]
}
```

---

### 4. Get Orders for a User

**Request:**
```bash
curl http://localhost:3000/users/user-001/orders
```

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "orderType": "BUY",
    "userId": "user-001",
    "executeAtUtc": "2024-01-15T09:00:00.000Z",
    "executeAtIst": "15/01/2024, 14:30:00",
    "items": [
      {
        "symbol": "AAPL",
        "amount": 500,
        "price": 100,
        "quantity": 5
      },
      {
        "symbol": "TSLA",
        "amount": 500,
        "price": 100,
        "quantity": 5
      }
    ]
  }
]
```

---

### 5. Get All Orders

**Request:**
```bash
curl http://localhost:3000/users/0/orders
```

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "orderType": "BUY",
    "userId": "user-001",
    "executeAtUtc": "2024-01-15T09:00:00.000Z",
    "executeAtIst": "15/01/2024, 14:30:00",
    "items": [...]
  },
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "orderType": "BUY",
    "userId": "user-002",
    "executeAtUtc": "2024-01-15T09:00:00.000Z",
    "executeAtIst": "15/01/2024, 14:30:00",
    "items": [...]
  }
]
```

---

### 6. Error Response - Invalid Weight

**Request:**
```bash
curl -X POST http://localhost:3000/users/user-004/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderType": "BUY",
    "totalAmount": 1000,
    "portfolio": [
      { "symbol": "AAPL", "weight": 30 },
      { "symbol": "TSLA", "weight": 50 }
    ]
  }'
```

**Response (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": "Portfolio weights must sum to 100",
  "error": "Bad Request"
}
```

---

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

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @types/express | ^5.0.6 | TypeScript types for Express |
| @types/jest | ^30.0.0 | TypeScript types for Jest |
| @types/node | ^25.1.0 | TypeScript types for Node.js |
| @types/supertest | ^6.0.3 | TypeScript types for supertest |
| jest | ^30.2.0 | Testing framework |
| supertest | ^7.2.2 | HTTP integration testing |
| ts-jest | ^29.4.6 | Jest transformer for TypeScript |
| ts-node-dev | ^2.0.0 | TypeScript execution with hot reload |
| typescript | ^5.9.3 | TypeScript compiler |

---

## Swagger Documentation

Access the interactive API documentation at:

```
http://localhost:3000/api-docs
```

---

## License

ISC

