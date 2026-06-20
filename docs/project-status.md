# Project Status

## Current Workspace State

Implemented backend path:

```text
C:\Users\admin\OneDrive\Tài liệu\Du an muon do\backend-layered
```

Frontend foundation path exists from the interrupted frontend phase:

```text
C:\Users\admin\OneDrive\Tài liệu\Du an muon do\nextjs-frontend
```

This document focuses on the current backend implementation.

## Backend Implementation Status

### Completed

- Maven Spring Boot project setup
- Dockerfile
- Docker Compose with PostgreSQL service
- Spring profile configuration:
  - `application.yml`
  - `application-dev.yml`
  - `application-prod.yml`
- Localized message bundles:
  - `messages_vi.properties`
  - `messages_en.properties`
- Flyway migrations V1 through V5
- JPA entities and enums
- Spring Data repositories
- DTO request and response contracts
- Standard response envelope `ApiRes<T>`
- Pagination response `PaginatedRes<T>`
- Centralized business exception handling
- Stateless JWT utilities
- Spring Security filter chain
- Swagger/OpenAPI configuration
- Auth, user, product, rental, review, and admin controllers
- Auth, user, product, rental, and review services
- Unit tests for product and rental services

## Backend Verification Status

The backend has been verified with Maven.

Commands run:

```powershell
& 'C:\Program Files\apache-maven-3.9.16\bin\mvn.cmd' clean compile
& 'C:\Program Files\apache-maven-3.9.16\bin\mvn.cmd' test
```

Results:

```text
mvn clean compile: BUILD SUCCESS
mvn test: BUILD SUCCESS
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```

One compile issue was found and fixed:

- `JwtUtils` now uses `javax.crypto.SecretKey` instead of `java.security.Key` for JJWT 0.12 HMAC verification.

## Current Backend Files Of Interest

### Application Entry

- `backend-layered/src/main/java/com/shario/Application.java`

### Security

- `backend-layered/src/main/java/com/shario/config/SecurityConfig.java`
- `backend-layered/src/main/java/com/shario/config/JwtAuthenticationFilter.java`
- `backend-layered/src/main/java/com/shario/common/utils/JwtUtils.java`
- `backend-layered/src/main/java/com/shario/service/AuthUserDetailsService.java`

### Controllers

- `backend-layered/src/main/java/com/shario/controller/AuthController.java`
- `backend-layered/src/main/java/com/shario/controller/UserController.java`
- `backend-layered/src/main/java/com/shario/controller/ProductController.java`
- `backend-layered/src/main/java/com/shario/controller/RentalController.java`
- `backend-layered/src/main/java/com/shario/controller/ReviewController.java`
- `backend-layered/src/main/java/com/shario/controller/admin/AdminUserController.java`
- `backend-layered/src/main/java/com/shario/controller/admin/AdminProductController.java`

### Services

- `backend-layered/src/main/java/com/shario/service/impl/AuthServiceImpl.java`
- `backend-layered/src/main/java/com/shario/service/impl/UserServiceImpl.java`
- `backend-layered/src/main/java/com/shario/service/impl/ProductServiceImpl.java`
- `backend-layered/src/main/java/com/shario/service/impl/RentalServiceImpl.java`
- `backend-layered/src/main/java/com/shario/service/impl/ReviewServiceImpl.java`

### Database

- `backend-layered/src/main/resources/db/migration/V1__Init_Tables.sql`
- `backend-layered/src/main/resources/db/migration/V2__Create_Categories_Table.sql`
- `backend-layered/src/main/resources/db/migration/V3__Create_Products_Table.sql`
- `backend-layered/src/main/resources/db/migration/V4__Create_Rentals_Table.sql`
- `backend-layered/src/main/resources/db/migration/V5__Create_Reviews_Table.sql`

### Tests

- `backend-layered/src/test/java/com/shario/unitest/ProductServiceTest.java`
- `backend-layered/src/test/java/com/shario/unitest/RentalServiceTest.java`

## Known Gaps And Next Work

### Backend

- Add category seed data migration or admin category management.
- Add integration tests for controllers and security.
- Add database-backed Flyway validation against PostgreSQL through Docker Compose.
- Add refresh-token persistence or revocation strategy if logout/revocation is required.
- Add image upload/storage support for product images if required by future frontend screens.
- Add complaints/statistics APIs if admin dashboard scope expands.

### Frontend

- The frontend phase was started but dependency installation was interrupted by the user.
- `npm install`, `npm run lint`, and `npm run type-check` still need to be completed before frontend work continues.
- No page implementation should be considered complete yet.

## Git Status Note

At the time these docs were created, the main generated directories are untracked:

```text
backend-layered/
nextjs-frontend/
docs/
```

There is also an untracked `.vscode/` directory visible in git status. It was not part of the backend implementation work.
