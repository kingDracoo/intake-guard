# Submission text (paste into the form)

**Intake Guard** triages sensitive customer and patient messages without leaking them. Built with Firebase AI Logic hybrid inference on Chrome, it runs Gemini Nano on-device for short messages (private, instant, works offline) and escalates long threads to Gemini in the cloud only after a local redaction step removes names, emails, phone and card numbers. Both routes return the same structured JSON (category, urgency, summary, next step, personal data types) via AI Logic structured output. The UI shows which route ran and the exact payload sent to the cloud. App Check protects the AI Logic backend (debug token in dev, reCAPTCHA Enterprise in production).

**Value:** clinics, SMEs and WhatsApp-first businesses in markets with costly data and patchy connectivity get AI triage that is private by default, free for most requests, and still capable when a task needs the cloud.

# 3-minute demo script
0:00-0:20 Problem: sensitive messages, costly data, privacy risk. Show the app.
0:20-1:10 Health intake sample. Point at "Stayed on this device". Turn on airplane mode, run again, still works.
1:10-2:00 Long thread. Show "Escalated to Gemini cloud" and the "Exactly what was sent" box with [PHONE_1], [EMAIL_1].
2:00-2:30 Show `src/ai.js` (AI Logic calls) and App Check enforced in the console.
2:30-3:00 Value proposition and repo/license.

# Checklist
- [ ] Public GitHub repo, LICENSE visible
- [ ] App Check enforced, debug token registered
- [ ] Hosted URL (Firebase Hosting)
- [ ] YouTube demo public, under 3:00
