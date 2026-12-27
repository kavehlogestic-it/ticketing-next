# Live notifications

Notifications work entirely on the local network; no cloud push service is involved.

```
browser --/ticketHub--> Next.js (proxy) --> backend TicketHub (SignalR)
```

- `src/lib/realtime/ticket-hub.ts` keeps one connection per tab. It reconnects by itself.
- The backend puts each connection in one group: its department's agents, or its user group. It sends an
  event only to the groups that may see the ticket.
- `NotificationProvider` turns events into the bell, toast, sound and desktop alert, and skips your own actions.
- `LiveRefresh` reloads the dashboard, the ticket list and an open ticket when a ticket changes, and after a lost
  connection returns.
- Opening a ticket joins that ticket's room, which delivers new replies to the chat.

| Event | Sent to |
| :--- | :--- |
| `ticket.created` | Agents of the receiving department |
| `ticket.reply.created` | Those agents and the ticket's user group |
| `ticket.status.changed`, `ticket.closed` | Those agents and the ticket's user group |

Notification history is kept in the browser per account and is removed at sign-out.

## Reverse proxy

`/ticketHub` needs WebSocket upgrades. Without them it falls back to slower transports.

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_buffering off;
    proxy_read_timeout 3600s;
}
```
