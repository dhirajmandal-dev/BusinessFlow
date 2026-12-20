# BusinessFlow — Development Log

## 1. Project Overview

**Project:** BusinessFlow — Business Management Platform

**Architecture:** Monorepository, feature-based modular architecture.

**Backend technology:**
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod
- Argon2
- JOSE (JWT)

## 2. Backend Foundation

### Application setup

- `app.ts`: Configures Express, middleware, and application routes.
- `server.ts`: Starts the HTTP server and listens on the configured port.

### Architecture

We follow feature-based modular architecture.

Each feature module contains:
- Router
- Controller
- Service
- Validation

### Shared directory

- `database`: Prisma Client initialization.
- `middleware`: Reusable request validation and authentication.
- `utils`: Reusable application utilities.

## 3. Authentication Module

### Features implemented

1. User registration
2. User login
3. Access and refresh token generation
4. Access-token authentication middleware
5. Protected profile endpoint
6. Refresh-token rotation

### Registration flow

1. Client sends registration data.
2. Zod validates the request body.
3. Controller passes validated data to the service.
4. Service checks whether the email already exists.
5. Password is hashed using Argon2.
6. User is created in PostgreSQL using Prisma.
7. Access and refresh tokens are generated.
8. Refresh token is hashed using Node.js crypto.
9. Refresh-token hash and session expiry information are stored in PostgreSQL.
10. User information and tokens are returned.

### Login flow

1. Client sends email and password.
2. Zod validates the incoming data.
3. Controller passes validated data to the service.
4. Service finds the user using email.
5. Argon2 verifies the submitted password.
6. Access and refresh tokens are generated.
7. Refresh token is hashed.
8. Refresh-token record is stored in PostgreSQL.
9. Login response is returned.

### Token configuration

| Token | Expiration | Purpose |
|---|---|---|
| Access token | 15 minutes | Access protected APIs |
| Refresh token | Up to 7 days | Obtain replacement tokens |
| Absolute session | 30 days | Limit the overall login session |

### Authentication middleware

1. Reads the Authorization header.
2. Extracts the Bearer access token.
3. Verifies JWT signature and claims.
4. Extracts user ID and role.
5. Stores authenticated user information in `res.locals.user`.
6. Allows the request to continue.

### Protected profile endpoint

Created `/auth/profile` to test access-token authentication.

### Refresh-token rotation

1. Client sends a refresh token.
2. Backend verifies its JWT signature and claims.
3. Backend hashes the incoming refresh token.
4. Finds the corresponding database record.
5. Checks whether it is revoked or expired.
6. Finds the associated user.
7. Generates replacement access and refresh tokens.
8. Revokes the old refresh-token record.
9. Creates a new refresh-token record.
10. Uses Prisma transaction to make the database operations atomic.
11. Returns replacement tokens.

Old refresh tokens are rejected when reused.

## 4. Important Utilities and Dependencies

| Utility | Responsibility |
|---|---|
| `password.ts` | Argon2 password hashing and verification |
| `token.ts` | JWT generation, verification and refresh-token hashing |
| `session.ts` | Session and refresh-token expiry calculations |
| `response.ts` | Consistent API response structures |

## 5. Database

### User model

Stores user identity, email, hashed password, role, and timestamps.

### RefreshToken model

Stores:
- Token hash
- User relationship
- Token expiry
- Revocation timestamp
- Absolute session expiry
- Creation timestamp

The raw refresh token is not stored in PostgreSQL.

## 6. Remaining Authentication Work

- Implement logout endpoint.
- Improve centralized error handling.
- Add automated authentication tests.
- Review refresh-token reuse and session security.
- Implement role-based authorization.
- Implement permission-based access control.

## 7. Development Principle

For every new feature:

1. Understand the requirement.
2. Identify database changes.
3. Plan the request flow.
4. Implement validation, routes, controllers and services.
5. Test the feature.
6. Document what was built and why.
7. Commit changes to GitHub.