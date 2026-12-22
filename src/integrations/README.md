# InnSaveur Integrations

This directory contains configuration for external services.

## Integrations

- Maps: Hotel locations and delivery maps.
- Payments: Payment provider configuration.
- Notifications: Email, SMS and push notification settings.
- Analytics: Application usage analytics.

## Security

Never store secret API keys in frontend source code.
Frontend environment variables prefixed with VITE_ are public.
Sensitive credentials must remain on the backend.

All integrations are disabled until their providers are selected
and their backend implementation is ready.
