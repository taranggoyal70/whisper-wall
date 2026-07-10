# Whisper Wall

💭 **Whisper Wall** is an anonymous, real-time messaging wall. Share messages anonymously that float and fade away after a minute. Perfect for big screens, events, and spontaneous group chats.

## Features

- **Anonymous Messaging**: No login required. All messages are posted without identity.
- **Real-time Wall**: Messages appear instantly on the session wall for all participants.
- **Session-based Walls**: Create unique sessions for different groups or events.
- **Easy Joining**: Users can join a wall by session code.
- **Floating Effects**: Messages float and fade, each assigned random positions for dynamic visuals.
- **Auto-Destruct**: Messages disappear after 60 seconds.
- **Reactions**: Attendees can add quick reactions to messages.
- **Live User Count**: See how many are connected to a session.

## Setup Instructions

1. **Install dependencies**:
    ```bash
    npm install
    ```

2. **Start the app (development mode)**:
    ```bash
    npm run dev
    ```
    - This starts both the Next.js frontend and the WebSocket server.

3. **Open in browser**:
    Visit [http://localhost:3000](http://localhost:3000) to get started.

## Usage

- **Create Wall**: Launch a new session and display the wall fullscreen for group viewing.
- **Join Wall**: Enter the session code to submit anonymous messages from your device.
- **All Anonymous**: Messages are not tied to user identities.
- **Reactions**: Click to add reactions to messages on the wall.
- **Ephemeral**: Each message auto-deletes after 60 seconds.

---

Built with Next.js, Express, and Socket.IO.

> For issues or feature requests, open an issue on GitHub!
