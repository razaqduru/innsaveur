# InnSaveur Services

This directory contains frontend services for communicating
with the InnSaveur backend.

## Structure

- api: API endpoint definitions
- auth: Authentication operations
- hotels: Hotel discovery and details
- meals: Menu and meal operations
- orders: Order management
- users: Customer profile operations
- payments: Payment requests and status

## Rules

1. Components should call service functions, not Axios directly.
2. All HTTP requests should use the shared apiClient.
3. Backend response types should be defined in src/types.
4. Never store secret API keys in frontend code.
5. Payment verification must happen on the backend.
