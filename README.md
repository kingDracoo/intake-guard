# Intake Guard

Privacy-first message triage built on **Firebase AI Logic** hybrid inference (Chrome, Gemini Nano on-device + Gemini in the cloud). Short, sensitive messages are analyzed entirely on-device. Long or complex ones escalate to Gemini cloud, but only after names, emails, phone and card numbers are stripped locally. The UI shows exactly which route ran and exactly what was sent.

## Run it
1. Chrome Desktop 139+. Enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`, restart, then click **Download model** in the app (needs a click).
2. Firebase console: create a project, **AI Services > AI Logic**, Gemini Developer API, register a web app.
3. `cp .env.example .env` and fill in the config values.
4. `npm install && npm run dev`
5. **App Check (required):** open DevTools console, copy the printed debug token, and register it under Firebase Console > App Check > your web app > Manage debug tokens. Make sure App Check is enforced for AI Logic.
6. Deploy: add a reCAPTCHA Enterprise key to `.env`, `npm run build`, `firebase deploy --only hosting`.

## How AI Logic is used
`src/ai.js` calls `getAI`, `getGenerativeModel` with `InferenceMode.ONLY_ON_DEVICE` (Nano) and `InferenceMode.ONLY_IN_CLOUD` (Gemini 2.5 Flash), both with the same JSON schema for structured output. Routing logic lives in `analyze()`. Redaction is in `src/redact.js`.

License: MIT
