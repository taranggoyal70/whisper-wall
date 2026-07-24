# Whisper Wall

An anonymous, ephemeral, real-time message wall. Open a wall on a big screen,
share the join link (or QR), and the room posts anonymous messages that float in
and disappear after 60 seconds.

## How it works

- **Wall** (`/wall/[id]`) — the shared screen. Messages drift in at random
  positions and fade out after 60s. Live viewer count.
- **Join** (`/join/[id]`) — the phone view. Type an anonymous message and send.
- Real-time transport is **Socket.IO**; the Next.js app is the client and
  `server.js` is the WebSocket server (port 3003).

## Safety & moderation

Because the wall is anonymous and public, every message is checked **server-side**
before it is broadcast — the client is never trusted:

- **Content moderation** (`moderation.js`) — normalizes whitespace, caps length
  at 200 characters, and masks profanity/slurs. Empty or all-masked messages are
  rejected.
- **Anti-spam** — each connection may send at most **5 messages per 10 seconds**;
  excess sends are rejected.
- Rejections are sent back to the author as a `messageRejected` event and shown
  inline on the join screen.

### Transport hardening

- **CORS allowlist** — set `ALLOWED_ORIGINS` (comma-separated) in production;
  the server no longer accepts requests from any origin.
- **HTTP security headers** — `nosniff`, `DENY` framing, `no-referrer`, and a
  restrictive `Permissions-Policy`.
- **Payload cap** — Socket.IO events are limited to 100 KB.

## Run

```bash
npm install
node server.js     # WebSocket server on :3003
npm run dev        # Next.js app
```

Open the wall, then join from another device with the same session id.

## Stack

Next.js · React · Socket.IO · Framer Motion · Tailwind

## Troubleshooting

### Most common setup issue: WebSocket connection errors

If you see errors in the browser console or terminal like `WebSocket connection failed` or messages are not appearing on the wall:
- **Check that BOTH the Next.js app and the WebSocket server are running**:
  - `npm run dev` (for the app, typically on http://localhost:3000)
  - `node server.js` (for Socket.IO, on port 3003 by default)
- **If using production CORS**, ensure `ALLOWED_ORIGINS` includes the app's URL. Otherwise, you'll get CORS errors or connections rejected by the server.
- **Firewall/port issues**: Make sure nothing else is blocking port 3003, and both the app and server can communicate on your network.
- **Changing default ports**: If you change any ports, update both client and server connection configurations accordingly.

If you still have issues, try restarting both processes and refreshing the browser. For further help, check the logs from `node server.js` for more detailed error output.
