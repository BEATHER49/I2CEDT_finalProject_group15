// backend/api.js
import { politePrefix } from "./constants.js";

export async function loadPrompt(originalText, level) {
  const res = await fetch("prompt.txt");
  let template = await res.text();

  template = template
    .replace("{{originalText}}", originalText)
    .replace("{{level}}", politePrefix[level]);

  return template;
}

export async function generatePoliteText(originalText, level) {
  const prompt = await loadPrompt(originalText, level);

  const aiRes = await fetch("/openai/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  const aiData = await aiRes.json();
  return aiData.data || "เกิดข้อผิดพลาดในการใช้ AI";
}