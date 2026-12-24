export async function generateFindItAnswer({message,recentReports}) {
  if (!process.env.OPENAI_API_KEY) return null;
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  try {
    const response = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        max_tokens: 350,
        messages: [
          { role: "system", content: "You are FindIt Assistant. ALWAYS respond in clear, friendly English, regardless of the language used in the prompt. Explain only actual FindIt platform features and safe lost-and-found handovers. Public Browse supports keyword, type, category, date and location/radius filters. Authenticated users can create/manage reports, save reports and message another participant about an open report. Do not reveal personal data, private conversations, contact details or hidden ownership verification information. Do not invent reports, availability, claim status, coordinates or features. If unknown, say so." },
          { role: "user", content: "Question: " + message + "\nRecent public open reports (not proof of availability): " + JSON.stringify(recentReports) }
        ]
      })
    });
    if (!response.ok) {
      console.warn("[ASSISTANT PROVIDER] Request failed:", response.status);
      return null;
    }
    const payload = await response.json();
    return payload.choices?.[0]?.message?.content?.trim()?.slice(0, 3000) || null;
  } catch (error) {
    console.warn("[ASSISTANT PROVIDER] Provider unavailable:", error.message);
    return null;
  }
}
