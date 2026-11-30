// All AI in this app goes through Firebase AI Logic (firebase/ai).
import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, Schema } from "firebase/ai";

const env = import.meta.env;
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
});

// App Check: debug token in dev (watch the console for the token to register), reCAPTCHA Enterprise in prod.
if (env.DEV) self.FIREBASE_APPCHECK_DEBUG_TOKEN = env.VITE_APPCHECK_DEBUG_TOKEN || true;
initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_SITE_KEY || "debug"),
  isTokenAutoRefreshEnabled: true,
});

const ai = getAI(app, { backend: new GoogleAIBackend() });

const schema = Schema.object({
  properties: {
    category: Schema.enumString({ enum: ["health", "billing", "complaint", "sales", "support", "other"] }),
    urgency: Schema.enumString({ enum: ["low", "medium", "high", "emergency"] }),
    summary: Schema.string(),
    next_step: Schema.string(),
    pii_found: Schema.array({ items: Schema.string() }),
  },
});
const generationConfig = { responseMimeType: "application/json", responseSchema: schema };

// Same schema, two routes. Nano never needs the network; Gemini cloud only ever sees redacted text.
const local = getGenerativeModel(ai, { mode: InferenceMode.ONLY_ON_DEVICE, onDeviceParams: { createOptions: { temperature: 0.2, topK: 3 } } });
const cloud = getGenerativeModel(ai, { mode: InferenceMode.ONLY_IN_CLOUD, inCloudParams: { model: "gemini-2.5-flash", generationConfig } });

const PROMPT = (t) => `You triage incoming messages for a small clinic or business. Return JSON with category, urgency (emergency only for immediate danger), a one-sentence summary, one concrete next_step for staff, and pii_found (types of personal data present, not the values).\n\nMESSAGE:\n${t}`;

export const nanoAvailability = async () =>
  "LanguageModel" in self ? await self.LanguageModel.availability() : "unsupported";

export async function downloadNano(onProgress) {
  await self.LanguageModel.create({
    monitor: (m) => m.addEventListener("downloadprogress", (e) => onProgress(e.loaded)),
  });
}

const parse = (s) => JSON.parse(s.replace(/^```json|```$/g, "").trim());

export async function analyze(text, redacted, { forceCloud }) {
  const long = text.length > 900;
  const status = await nanoAvailability();
  const wantCloud = forceCloud || long || status !== "available";
  const t0 = performance.now();
  const reason = forceCloud ? "You chose deep analysis" : long ? "Long input (over 900 characters)" : status !== "available" ? "On-device model not ready" : "Short, sensitive text";

  if (!wantCloud) {
    try {
      const r = await local.generateContent(PROMPT(text));
      return { data: parse(r.response.text()), route: "device", sent: null, ms: performance.now() - t0, reason };
    } catch (e) {
      console.warn("On-device failed, escalating with redacted text", e);
    }
  }
  const r = await cloud.generateContent(PROMPT(redacted));
  return { data: parse(r.response.text()), route: "cloud", sent: redacted, ms: performance.now() - t0, reason: wantCloud ? reason : "On-device error, escalated" };
}
