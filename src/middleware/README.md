# Frontend Middleware

Reusable helpers for frontend authentication checks and API processing.

## Files

- auth.middleware.ts: Basic authentication-state helper.
- request.middleware.ts: Prepares common request headers.
- response.middleware.ts: Checks HTTP response status.

## Security

Frontend checks improve user experience but do not secure API resources.
The backend must independently authenticate users and authorize access.
Never trust frontend authentication checks as a security mechanism.
