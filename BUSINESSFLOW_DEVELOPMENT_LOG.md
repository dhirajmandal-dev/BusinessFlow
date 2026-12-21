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

| Token            | Expiration   | Purpose                         |
| ---------------- | ------------ | ------------------------------- |
| Access token     | 15 minutes   | Access protected APIs           |
| Refresh token    | Up to 7 days | Obtain replacement tokens       |
| Absolute session | 30 days      | Limit the overall login session |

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

### Logout API

**Status:** Implemented and tested successfully.

**Endpoint:** `POST /auth/logout`

**Request body:**

```json
{
  "refreshToken": "<refresh-token>"
}
```

**Implementation flow:**

1. Zod validates the refresh token in the request body.
2. Controller receives the validated refresh token.
3. Service verifies the refresh JWT using `verifyRefreshToken()`.
4. Generates the SHA-256 hash using `hashRefreshToken()`.
5. Finds the matching refresh-token record in PostgreSQL.
6. Checks token ownership, revocation status, token expiry, and session expiry.
7. Updates `revokedAt` with the current timestamp using Prisma.
8. Returns a successful logout response.

**Database behavior:**

- Revoked refresh-token records are retained rather than deleted.
- `revokedAt` stores the logout timestamp.
- Previously revoked or expired tokens are rejected.

**Testing results:**

- Logout with a valid refresh token: Successful.
- Database `revokedAt` update: Verified.
- Reusing the same revoked refresh token: Rejected.
- Response message: `Logged out successfully`.

**Security note:**
Revoking a refresh token does not immediately invalidate an already-issued access token. Under the current stateless authentication middleware, the access token remains usable until its 15-minute expiry.

### Centralized error handling

Implemented centralized error handling to maintain consistent API error responses.

**Components:**

- `AppError`: Custom error class containing HTTP status code, error message, and optional error details.
- `error.middleware.ts`: Global Express error-handling middleware.
- `response.ts`: Provides a standardized error response structure.

**Implementation flow:**

1. Errors are passed from controllers or middleware using `next(error)`.
2. Global error middleware receives the error.
3. If the error is an `AppError`, its status code, message, and details are returned.
4. Unexpected errors return HTTP 500 with a generic message.
5. Zod validation errors are converted into `AppError` responses.

**Standard error response:**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email"
    }
  ]
}
```

## 4. Important Utilities and Dependencies

| Utility       | Responsibility                                         |
| ------------- | ------------------------------------------------------ |
| `password.ts` | Argon2 password hashing and verification               |
| `token.ts`    | JWT generation, verification and refresh-token hashing |
| `session.ts`  | Session and refresh-token expiry calculations          |
| `response.ts` | Consistent API response structures                     |
| `app-error.ts` | Custom application error class with HTTP status and error details |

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
