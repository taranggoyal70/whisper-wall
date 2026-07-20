// Content moderation for the anonymous wall. The client is never trusted:
// every message is normalized, length-capped, and profanity-masked here on the
// server before it is broadcast. Masking (not blocking) keeps the wall friendly
// while preventing slurs and obvious abuse from appearing.

const MAX_LENGTH = 200;

// A compact, representative blocklist. Masked with asterisks on a word boundary.
const BLOCKED = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "dick",
  "piss",
  "cunt",
  "slut",
  "whore",
  "retard",
  "nigger",
  "faggot",
];

const PROFANITY_RE = new RegExp(`\\b(${BLOCKED.join("|")})\\b`, "gi");

function moderateMessage(raw) {
  if (typeof raw !== "string") return { ok: false, reason: "Invalid message." };
  let text = raw.replace(/\s+/g, " ").trim();
  if (!text) return { ok: false, reason: "Message can't be empty." };
  if (text.length > MAX_LENGTH) text = text.slice(0, MAX_LENGTH);
  const masked = text.replace(PROFANITY_RE, (match) => "*".repeat(match.length));
  if (!masked.replace(/[*\s]/g, "")) {
    return { ok: false, reason: "Message can't be posted." };
  }
  return { ok: true, text: masked };
}

module.exports = { moderateMessage, MAX_LENGTH };
