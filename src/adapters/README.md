# InnSaveur Data Adapters

Adapters convert backend API responses into frontend application models.

## Active adapters

- user.adapter.ts: Converts authentication and user API responses.

## Guidelines

1. Keep API response interfaces separate from frontend models.
2. Handle optional API fields safely.
3. Keep conversion logic outside React components.
4. Keep mappings aligned with the backend API contract.
