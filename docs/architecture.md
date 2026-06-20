# Backend Architecture

## Overview

The backend is a Spring Boot layered application for a peer-to-peer rental platform. Users can rent products, list their own products, manage rental orders, and leave reviews after completed rentals. Admin users can manage users and moderate products.

Project path:

```text
backend-layered/
```

Main package:

```text
com.shario
```

## Technology Stack

- Java 17 target
- Spring Boot 3.3.5
- Spring Web
- Spring Security with stateless JWT
- Spring Data JPA and Hibernate
- PostgreSQL
- Flyway migrations
- Swagger/OpenAPI through springdoc
- JUnit 5 and Mockito for tests

## Layered Structure

```text
src/main/java/com/shario/
├── Application.java
├── common/
│   ├── base/
│   ├── constants/
│   ├── exception/
│   └── utils/
├── config/
├── controller/
│   └── admin/
├── dto/
│   ├── request/
│   └── response/
├── entity/
├── repository/
│   └── custom/
└── service/
    └── impl/
```

## Responsibilities

### `controller`

Defines REST endpoints and returns only DTO responses wrapped in `ApiRes<T>`.

Implemented controllers:

- `AuthController`
- `UserController`
- `ProductController`
- `RentalController`
- `ReviewController`
- `admin/AdminUserController`
- `admin/AdminProductController`

### `service`

Defines business use cases as interfaces.

Implemented service contracts:

- `AuthService`
- `UserService`
- `ProductService`
- `RentalService`
- `ReviewService`
- `AuthUserDetailsService`

### `service/impl`

Implements business rules, transaction boundaries, validation, entity loading, and DTO mapping.

Implemented services:

- `AuthServiceImpl`
- `UserServiceImpl`
- `ProductServiceImpl`
- `RentalServiceImpl`
- `ReviewServiceImpl`

### `repository`

Provides database access through Spring Data JPA.

Implemented repositories:

- `UserRepository`
- `CategoryRepository`
- `ProductRepository`
- `RentalRepository`
- `ReviewRepository`

`ProductRepository` supports `JpaSpecificationExecutor` for product search filters.

`RentalRepository` includes a date-overlap query for rental conflict detection.

### `entity`

Maps PostgreSQL tables to JPA entities.

Implemented entities:

- `UserEntity`
- `CategoryEntity`
- `ProductEntity`
- `RentalEntity`
- `ReviewEntity`

Implemented enums:

- `UserRole`
- `ProductStatus`
- `RentalStatus`

### `dto`

Defines request and response contracts. Controllers do not return entities directly.

Response wrapper:

- `ApiRes<T>`
- `PaginatedRes<T>`
- `ErrorDetailRes`

### `common`

Contains shared infrastructure:

- `BaseEntity`: UUID id, `createdAt`, `updatedAt`
- `BaseController`: localized success response helper
- `ErrorCodes`: stable business error codes and HTTP status mapping
- `MessageKeys`: localized message keys
- `GlobalExceptionHandler`: centralized exception-to-response mapping
- `JwtUtils`: JWT generation and validation
- `DateUtils`: rental date calculation helpers
- `PasswordEncoderUtils`: password hashing wrapper

### `config`

Contains application configuration:

- `SecurityConfig`: stateless JWT security, CORS, route authorization
- `JwtAuthenticationFilter`: bearer-token authentication filter
- `OpenApiConfig`: Swagger/OpenAPI with bearer auth
- `DatabaseConfig`: reserved database configuration entry point

## Authentication And Authorization

Authentication is stateless and JWT-based.

Public endpoints:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/refresh`
- `GET /api/products`
- `GET /api/products/{id}`
- Swagger/OpenAPI endpoints

Protected endpoints require a valid bearer token.

Admin endpoints require role `ADMIN`:

- `/api/admin/**`

## Business Rules Implemented

### Products

- New products are created with status `PENDING`.
- Product updates reset status to `PENDING`.
- Public product detail only returns `APPROVED` products.
- Product search only returns `APPROVED` products.
- Only the owner can update a product.
- Admin can approve or reject products.

### Rentals

- Rental date range must be valid.
- Rental price is calculated inclusively: `days between start and end + 1`.
- Product must be `APPROVED`.
- User cannot rent their own product.
- Date conflicts are checked against `PENDING`, `CONFIRMED`, and `ACTIVE` rentals.
- Status transitions are constrained:
  - `PENDING -> CONFIRMED`: owner only
  - `CONFIRMED -> ACTIVE`: owner only
  - `ACTIVE -> COMPLETED`: owner only
  - `PENDING/CONFIRMED -> CANCELLED`: renter or owner

### Reviews

- Only the renter can review.
- Rental must be `COMPLETED`.
- Only one review is allowed per rental.

### Users

- Email must be unique.
- Passwords are BCrypt-hashed.
- Admin can list users and update ban status.

## Database Migrations

Flyway migrations are located in:

```text
src/main/resources/db/migration/
```

Implemented migrations:

- `V1__Init_Tables.sql`: users
- `V2__Create_Categories_Table.sql`: categories
- `V3__Create_Products_Table.sql`: products
- `V4__Create_Rentals_Table.sql`: rentals
- `V5__Create_Reviews_Table.sql`: reviews

Schema rules:

- UUID primary keys
- PostgreSQL `TIMESTAMP WITH TIME ZONE`
- Enum-like `CHECK` constraints for roles and statuses
- Search/filter indexes for email, role, product status, category, owner, price, dates, and review rating

## Verification

The backend has been compiled and tested successfully with:

```powershell
& 'C:\Program Files\apache-maven-3.9.16\bin\mvn.cmd' clean compile
& 'C:\Program Files\apache-maven-3.9.16\bin\mvn.cmd' test
```

Current test result:

```text
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```
