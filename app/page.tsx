"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState("");

  const createSession = () => {
    const id = Math.random().toString(36).substr(2, 6).toUpperCase();
    router.push(`/wall/${id}`);
  };

  const joinSession = () => {
    if (sessionId.trim()) {
      router.push(`/join/${sessionId.toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-6xl font-bold text-white mb-4">
            💭 Whisper Wall
          </h1>
          <p className="text-xl text-gray-300">
            Anonymous messages that float and fade
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Create Session */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20"
          >
            <h2 className="text-2xl font-bold text-white mb-4">
              Create Wall
            </h2>
            <p className="text-gray-300 mb-6">
              Start a new session and display messages on the big screen
            </p>
            <button
              onClick={createSession}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-4 px-6 rounded-xl hover:scale-105 transition"
            >
              Create Session
            </button>
          </motion.div>

          {/* Join Session */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20"
          >
            <h2 className="text-2xl font-bold text-white mb-4">
              Join Wall
            </h2>
            <p className="text-gray-300 mb-6">
              Enter the session code to send anonymous messages
            </p>
            <input
              type="text"
              placeholder="Enter code (e.g. ABC123)"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value.toUpperCase())}
              onKeyPress={(e) => e.key === 'Enter' && joinSession()}
              className="w-full bg-white/20 text-white placeholder-gray-400 px-4 py-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={joinSession}
              disabled={!sessionId.trim()}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold py-4 px-6 rounded-xl hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Join Session
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center text-gray-400 text-sm"
        >
          <p>Messages are anonymous and disappear after 60 seconds</p>
        </motion.div>
      </div>
    </div>
  );
}
