# API Layer

See `src/lib/api/README.md` for the client itself. Summary:

- `client.ts` is server-only: pages, Server Actions and route handlers use it. Client Components call a Server Action.
- Requests time out, GETs are retried once on network errors and 502/503/504, and writes are never repeated.
- Services (`src/services/*`) wrap the client. Features call services, not the client directly.

## Adding an endpoint

1. Add its path to `src/constants/api-urls.ts` and its types to `src/types/ticket.ts`.
2. Add a function to the matching file in `src/services/`, taking the access token as its last argument.
3. Call it from a page or a Server Action. Catch `ApiError` to show the backend's message.
