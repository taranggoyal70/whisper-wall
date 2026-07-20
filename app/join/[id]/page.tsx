"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { io, Socket } from "socket.io-client";

export default function JoinPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [message, setMessage] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const newSocket = io("http://localhost:3003");
    setSocket(newSocket);

    newSocket.emit("joinSession", { sessionId: id, role: "audience" });

    newSocket.on("messageRejected", ({ reason }: { reason: string }) => {
      setSent(false);
      setError(reason);
      setTimeout(() => setError(null), 3500);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [id]);

  const sendMessage = () => {
    if (message.trim() && socket) {
      setError(null);
      socket.emit("sendMessage", { sessionId: id, message: message.trim() });
      setMessage("");
      setSent(true);
      setTimeout(() => setSent(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">💭 Whisper</h1>
          <p className="text-gray-300">Session: {id}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20"
        >
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your anonymous message..."
            className="w-full bg-white/20 text-white placeholder-gray-400 px-4 py-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none h-32"
            maxLength={200}
          />

          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">
              {message.length}/200
            </span>
            <span className="text-gray-400 text-sm">
              Expires in 60s
            </span>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="mb-4 rounded-lg border border-red-400/40 bg-red-500/15 px-4 py-2 text-sm text-red-200"
            >
              {error}
            </motion.p>
          )}

          <button
            onClick={sendMessage}
            disabled={!message.trim()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-4 px-6 rounded-xl hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sent ? "✓ Sent!" : "Send Message"}
          </button>

          <div className="mt-6 text-center text-gray-400 text-sm">
            <p>🔒 Anonymous • 💭 Ephemeral • ✨ Public</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center"
        >
          <p className="text-gray-400 text-sm">
            Your message will appear on the wall and disappear after 60 seconds
          </p>
        </motion.div>
      </div>
    </div>
  );
}
