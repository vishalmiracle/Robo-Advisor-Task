# Robo Advisor Order Splitter - Answers

This document provides detailed responses to the questions regarding the project approach, assumptions, challenges, production migration, and LLM usage.

---

## Table of Contents

- [What was my approach (thought process) to tackling this project?](#1-what-was-my-approach-thought-process-to-tackling-this-project)
- [What assumptions did I make?](#2-what-assumptions-did-i-make)
- [What challenges did I face when creating my solution?](#3-what-challenges-did-i-face-when-creating-my-solution)
- [Production Migration Considerations](#4-production-migration-considerations)
- [LLM Usage](#5-llm-usage)

---

## 1. What was my approach (thought process) to tackling this project?

### DTOs, Validation, and In-Memory Storage

My approach began with designing a robust input validation layer using TypeScript decorators. I created two main DTOs:

- **CreateOrderDto**: Handles the main order input with orderType, totalAmount, portfolio array, and optional prices
- **PortfolioItemDto**: Validates individual portfolio items with symbol and weight

I used `class-validator` decorators for strict validation (e.g., `@IsEnum`, `@IsNumber`, `@IsArray`, `@ValidateNested`) and `class-transformer` to convert raw JSON into typed DTO instances. This ensured type safety and consistent validation across all requests.

For data persistence, I chose **in-memory storage** using a `Map<string, Order[]>` structure keyed by userId. This was intentional for the prototype phase because:
- It allows fast lookups without database setup
- It simplifies development and testing
- It can be easily replaced with a database later

I centralized all order creation logic in `OrdersService` to separate business logic from request handling, following the single responsibility principle.

### Order Splitting, Precision, and Market Date Logic

For the core business logic, I implemented:

1. **Weight-based splitting**: The total investment amount is distributed proportionally across portfolio items using the formula:
   ```
   amount = totalAmount × (weight / 100)
   ```

2. **Share quantity calculation**: 
   ```
   quantity = amount / price
   ```
   I applied a fixed decimal precision (SHARE_DECIMAL_PLACES = 3) to avoid floating-point rounding issues.

3. **Market timing**: I implemented `getNextMarketDate()` to determine valid market execution time:
   - Orders are scheduled for the next valid market hour (9:00 AM IST)
   - Weekend orders are moved to the next Monday
   - After-market orders are scheduled for the next trading day
   - UTC is used for backend storage consistency
   - IST is used for user-facing responses

---

## 2. What assumptions did I make?

I made the following assumptions during development:

| Assumption | Description |
|------------|-------------|
| **In-memory storage** | Orders are stored in-memory, no database is used in this prototype |
| **Default share price** | Default share price = 100 if a price is not provided in the request |
| **Weight validation** | Total portfolio weight must equal 100%; enforced with validation |
| **Market hours** | Market hours: 9:00 AM – 5:00 PM IST, Monday to Friday |
| **Timezones** | IST for display, UTC for storage |
| **Order types** | Only BUY / SELL order types are supported |
| **Duplicate symbols** | Duplicate portfolio symbols are allowed (though in production, validation might restrict duplicates) |

---

## 3. What challenges did I face when creating my solution?

### Challenge 1: Decimal Precision

**Problem**: Ensuring quantities are rounded correctly while preserving the total investment accuracy.

**Solution**: I implemented a fixed decimal precision (3 decimal places) using the `SHARE_DECIMAL_PLACES` constant. This ensures consistent rounding across all calculations while minimizing floating-point errors. The formula used is:
```typescript
quantity = Number((amount / price).toFixed(SHARE_DECIMAL_PLACES))
```

### Challenge 2: Duplicate Symbols in Portfolio

**Problem**: Handling repeated symbols in the portfolio without merging them automatically.

**Solution**: I designed the system to allow duplicate symbols. Each portfolio item is processed independently, meaning if a user specifies "AAPL" twice with different weights, both entries will generate separate order items. This provides flexibility but may require additional validation in production.

### Challenge 3: Weekend/After-Hours Market Calculation

**Problem**: Accurately scheduling execution dates and skipping weekends.

**Solution**: I implemented the `getNextMarketDate()` utility function that:
- Checks if the current day is Saturday (6) or Sunday (0)
- If weekend, advances to the next Monday at 9:00 AM IST
- If before market open (before 9 AM), schedules for 9:00 AM same day
- If after market close (5 PM or later), schedules for next trading day at 9:00 AM

### Challenge 4: In-Memory Testing

**Problem**: Simulating multiple users and verifying Map-based storage.

**Solution**: I used Jest for testing with mocked UUID generation. The in-memory Map is reset between tests to ensure isolation. I created both unit tests for the service layer and E2E tests for the API endpoints.

### Challenge 5: Swagger Examples vs Runtime Data

**Problem**: Sample JSON in Swagger is static, while actual order data is generated dynamically.

**Solution**: I documented the API structure clearly in both the Swagger annotations and this README. The static examples show the request/response format, while runtime data (like UUIDs and timestamps) is generated dynamically by the server.

---

## 4. Production Migration Considerations

If I were to migrate this code from its current standalone format to a fully functional production environment, I would implement the following changes and controls:

### 4.1 Database Persistence

| Change | Description |
|--------|-------------|
| **Relational DB** | Use PostgreSQL for structured order data with proper schemas |
| **Document DB** | Alternatively, use MongoDB for flexible order item storage |
| **ORM/ODM** | Implement TypeORM or Prisma for better query building |
| **Connection Pooling** | Add connection pooling for database efficiency |
| **Backup/Recovery** | Implement regular database backups and disaster recovery |

### 4.2 Security Controls

| Control | Description |
|---------|-------------|
| **JWT Authentication** | Implement JSON Web Token authentication for users |
| **HTTPS** | Enable SSL/TLS for all communications |
| **Rate Limiting** | Prevent abuse with request rate limits |
| **Input Sanitization** | Additional sanitization beyond class-validator |
| **CORS Configuration** | Restrict cross-origin requests to trusted domains |
| **Helmet.js** | Add security headers with Helmet middleware |
| **Request Size Limits** | Limit maximum request body sizes |

### 4.3 Logging & Observability

| Feature | Description |
|---------|-------------|
| **Structured Logging** | Use Winston or Pino for structured log output |
| **Request/Response Logging** | Log all API requests and responses |
| **Error Tracking** | Integrate with Sentry or similar error tracking |
| **Metrics** | Track request latency, throughput, and error rates |
| **Distributed Tracing** | Implement tracing for microservices architecture |

### 4.4 Input Validation at Scale

| Enhancement | Description |
|-------------|-------------|
| **API Gateway** | Add an API gateway for centralized validation |
| **Schema Registry** | Implement a shared schema registry for all services |
| **Rate-based Validation** | Add validation based on user tiers |
| **Circuit Breaker** | Implement circuit breakers for external services |

### 4.5 Error Handling & Retries

| Feature | Description |
|---------|-------------|
| **Retry Logic** | Retry failed order executions with exponential backoff |
| **Idempotency** | Ensure order creation is idempotent using idempotency keys |
| **Dead Letter Queue** | Implement DLQ for failed orders |
| **Partial Failure Handling** | Handle partial order execution gracefully |
| **Transaction Management** | Use database transactions for order creation |

### 4.6 Infrastructure Changes

| Change | Description |
|--------|-------------|
| **Containerization** | Dockerize the application |
| **Orchestration** | Use Kubernetes for deployment |
| **CI/CD Pipeline** | Implement continuous integration and deployment |
| **Environment Management** | Separate dev, staging, and production environments |
| **Load Balancing** | Add load balancers for horizontal scaling |

---

## 5. LLM Usage

### How I Used LLMs

I utilized ChatGPT / GPT to assist in various aspects of this project:

### 5.1 Code Skeleton Generation

**Where**: OrdersService and OrdersController

**How**: I asked the LLM to generate initial skeletons for the service and controller layers. The LLM provided:
- Method signatures for CRUD operations
- Basic error handling patterns
- Dependency injection structure
- Separation of concerns between layers

**Example Prompt Used**:
```
Create a TypeScript Express.js service for order splitting with:
- Method to create order
- Method to get orders by userId
- Method to calculate order quantities
```

### 5.2 Swagger Documentation

**Where**: Routes and DTOs

**How**: The LLM helped write OpenAPI/Swagger documentation blocks:
- JSDoc comments for route handlers
- Schema definitions for request/response bodies
- Example payloads for API documentation
- Parameter descriptions and validation rules

**Example Generated Comment**:
```typescript
/**
 * @swagger
 * /users/{userId}/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderDto'
 */
```

### 5.3 Jest Test Scaffolding

**Where**: Unit and E2E tests

**How**: The LLM created test scaffolding including:
- Unit test patterns for service methods
- E2E test patterns using supertest
- Mock configurations for dependencies
- Assertion strategies for order validation

**Example Test Structure**:
```typescript
describe('OrdersService', () => {
  describe('createOrder', () => {
    it('should create an order with correct quantities', () => {
      // Test implementation
    });
    
    it('should throw error for invalid weights', () => {
      // Test implementation
    });
  });
});
```

### 5.4 Specific Implementation Examples

#### Decimal Precision Handling

**Problem**: How to handle floating-point precision for share quantities

**LLM Suggestion**:
```typescript
const SHARE_DECIMAL_PLACES = 3;
quantity = Number((amount / price).toFixed(SHARE_DECIMAL_PLACES));
```

**How It Helped**: This became the core logic for quantity calculation, ensuring consistent rounding across all order items.

#### Order Splitting Algorithm

**Problem**: How to split total investment across multiple stocks

**LLM Suggestion**:
```typescript
amount = totalAmount * (weight / 100);
quantity = amount / price;
```

**How It Helped**: The LLM provided the proportional splitting formula that became the foundation of the order calculation algorithm.

#### Validation Pipeline

**Problem**: How to chain validation for nested DTOs

**LLM Suggestion**:
```typescript
@ValidateNested()
@Type(() => PortfolioItemDto)
portfolio: PortfolioItemDto[];
```

**How It Helped**: This decorator pattern ensures each portfolio item is validated recursively.

### 5.5 Benefits Summary

| Benefit | Description |
|---------|-------------|
| **Time Savings** | Boilerplate code generation reduced development time by ~40% |
| **Best Practices** | LLM suggested industry-standard patterns and conventions |
| **Documentation** | Auto-generated Swagger docs improved API discoverability |
| **Test Coverage** | Test scaffolding enabled comprehensive testing |
| **Problem Solving** | LLM provided multiple solutions for complex problems |

### 5.6 Limitations and Manual Review

While LLMs were helpful, I:
- Reviewed all generated code for security vulnerabilities
- Ensured compliance with project requirements
- Added custom validation for weight sum = 100
- Modified market date logic for IST timezone accuracy
- Added TypeScript strict typing where needed

---

## Conclusion

This project demonstrates a robust implementation of a robo-advisor order splitting service using TypeScript and Express.js. The architecture is designed for extensibility, allowing easy migration from in-memory storage to a production-grade database. The use of LLMs accelerated development while maintaining code quality through manual review and validation.

---

## License

ISC

