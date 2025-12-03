"use client";

import { useEffect, useState, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { io, Socket } from "socket.io-client";

interface Message {
  id: number;
  text: string;
  x: number;
  y: number;
  reactions: number;
}

export default function WallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const newSocket = io("http://localhost:3003");
    setSocket(newSocket);

    newSocket.emit("joinSession", { sessionId: id, role: "wall" });

    newSocket.on("existingMessages", (msgs: Message[]) => {
      setMessages(msgs);
    });

    newSocket.on("newMessage", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    newSocket.on("deleteMessage", (msgId: number) => {
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
    });

    newSocket.on("messageReaction", ({ messageId, reactions }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
      );
    });

    newSocket.on("userCount", (count: number) => {
      setUserCount(count);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [id]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-6 bg-black/30 backdrop-blur-sm z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            <h1 className="text-3xl font-bold text-white">💭 Whisper Wall</h1>
            <p className="text-gray-300">Session: {id}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-white">{userCount}</div>
            <div className="text-gray-300">connected</div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="absolute inset-0 pt-32">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              style={{
                position: "absolute",
                left: `${msg.x}%`,
                top: `${msg.y}%`,
              }}
              className="max-w-xs"
            >
              <div className="bg-white/20 backdrop-blur-lg p-4 rounded-2xl border border-white/30 shadow-2xl">
                <p className="text-white text-lg mb-2">{msg.text}</p>
                {msg.reactions > 0 && (
                  <div className="text-yellow-400 text-sm">
                    💚 {msg.reactions}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Instructions */}
      {messages.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              💭
            </motion.div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Waiting for messages...
            </h2>
            <p className="text-gray-300">
              Share code <span className="font-mono font-bold">{id}</span> with your audience
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
