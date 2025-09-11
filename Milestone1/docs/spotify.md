# Spotify Developer Setup

1. Create a Spotify Developer account and a new app.
2. Obtain Client ID and Client Secret.
3. Add Redirect URIs (e.g., http://localhost:5173/callback for local dev).
4. Store secrets in backend `.env` (see `.env.example`).

Auth flow (Milestone 1): Client Credentials for server-side recommendations.
- Later: Add Authorization Code flow for user playback.

Token management:
- Refresh token steps for Authorization Code (Milestone 2+)
- Typical scopes: `user-read-email`, `user-read-playback-state`, `user-modify-playback-state` (later)
- Secret rotation: update `.env`, restart backend, avoid committing real secrets.
