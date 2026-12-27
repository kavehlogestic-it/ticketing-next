# Environment Variables

`.env.example` lists every variable the app reads. Copy it to `.env.local`, which is never committed.

`API_BASE_URL` is also read at build time for the `/ticketHub` proxy: rebuild after changing it.
