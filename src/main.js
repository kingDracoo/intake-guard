import "./style.css";
import { analyze, nanoAvailability, downloadNano } from "./ai.js";
import { redact } from "./redact.js";

const $ = (id) => document.getElementById(id);
const SAMPLES = {
  health: "Hello, my name is Amaka Obi. My son (4) has had fever and vomiting since last night and now he is very weak. My number is 0803 412 7765, email amaka.obi@gmail.com. Please is it safe to wait till tomorrow or should I come now?",
  billing: "This is Tunde Bello. I was charged twice for my subscription this month. Card ending 4111 1111 1111 1111. Please refund one charge before Friday or I will cancel. tunde@bello.ng",
  long: Array.from({ length: 4 }, (_, i) =>
    `Message ${i + 1}: My name is Chidi Eze, phone 0701 555 2290. Our depot in Port Harcourt has had delayed deliveries for ${i + 2} weeks, drivers are not confirming loads on WhatsApp, and customers keep asking for updates. We need a way to track which trucks are late and tell clients automatically. Contact me at chidi.eze@fleet.ng.`
  ).join("\n\n"),
};

const chip = $("nano"), btn = $("go"), input = $("text");
async function refreshNano() {
  const s = await nanoAvailability();
  chip.dataset.state = s;
  chip.textContent = { available: "Gemini Nano ready", downloadable: "Nano needs download", downloading: "Nano downloading", unsupported: "Nano unavailable", unavailable: "Nano unavailable" }[s] || s;
  $("dl").hidden = s !== "downloadable";
}
$("dl").onclick = async () => {
  $("dl").disabled = true;
  await downloadNano((p) => (chip.textContent = `Downloading Nano ${Math.round(p * 100)}%`));
  await refreshNano();
};
document.querySelectorAll("[data-sample]").forEach((b) => (b.onclick = () => (input.value = SAMPLES[b.dataset.sample])));
const updateCount = () => ($("count").textContent = `${input.value.length} chars`);
input.addEventListener("input", updateCount);

btn.onclick = async () => {
  const text = input.value.trim();
  if (!text) return;
  btn.disabled = true; btn.textContent = "Analyzing";
  $("out").hidden = true; $("err").hidden = true;
  try {
    const { data, route, sent, ms, reason } = await analyze(text, redact(text), { forceCloud: $("force").checked });
    $("lane").dataset.route = route;
    $("routeLabel").textContent = route === "device" ? "Stayed on this device" : "Escalated to Gemini cloud";
    $("routeWhy").textContent = `${reason} · ${Math.round(ms)} ms`;
    $("cat").textContent = data.category;
    $("urg").textContent = data.urgency; $("urg").dataset.u = data.urgency;
    $("sum").textContent = data.summary;
    $("next").textContent = data.next_step;
    $("pii").textContent = (data.pii_found || []).join(", ") || "none detected";
    $("sentBox").hidden = !sent;
    $("sent").textContent = sent || "";
    $("out").hidden = false;
  } catch (e) {
    console.error(e);
    $("err").textContent = `Analysis failed: ${e.message}. Check the Chrome flag, App Check token, and .env values (see README).`;
    $("err").hidden = false;
  } finally {
    btn.disabled = false; btn.textContent = "Analyze message";
  }
};
refreshNano(); updateCount();
