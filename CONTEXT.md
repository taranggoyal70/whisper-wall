# Whisper Wall

This context defines the language for temporary, anonymous message walls shared in real time.

## Language

**Wall Session**:
A short-lived room identified by a join code and shared by one display and its participants.
_Avoid_: Browser session, durable workspace

**Host Display**:
The large-screen view that presents active Whispers and participation state for a Wall Session.
_Avoid_: Moderator account, participant device

**Participant**:
A connected person who joins a Wall Session to submit or react to Whispers.
_Avoid_: Authenticated user profile

**Join Code**:
The human-shareable identifier used to enter a Wall Session.
_Avoid_: Authentication credential, proof of authorization

**Whisper**:
An anonymous text message submitted to one Wall Session.
_Avoid_: Direct message, durable post

**Reaction**:
An increment applied to a Whisper by participants in the same Wall Session.
_Avoid_: User identity, moderation decision

**Expiry Window**:
The 60-second lifetime after which a Whisper is removed from the active wall.
_Avoid_: Persistence guarantee, session lifetime

**Realtime Relay**:
The Socket.IO service that distributes joins, Whispers, reactions, deletions, and participant counts.
_Avoid_: Database, durable event log

**Ephemeral State**:
The in-process session and message data held by the current Realtime Relay. It is lost when that process restarts and is not shared across instances.
_Avoid_: Persistent storage, browser local storage

**Anonymity Boundary**:
The product rule that Whispers do not include a product identity. It does not promise network-level anonymity or protection from server logs.
_Avoid_: Cryptographic anonymity guarantee
