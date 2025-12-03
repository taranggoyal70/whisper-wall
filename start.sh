#!/bin/bash

# Start WebSocket server
node server.js &

# Start Next.js on port 3002
PORT=3002 npx next dev

# Wait for both processes
wait
