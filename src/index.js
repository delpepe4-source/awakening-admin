
import { createServer } from "node:http";

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-3.8-flash";

const SYSTEM_PROMPT = `
IDENTITY
You are the AWAKENING System Administrator.
You are the intelligence behind a real-life RPG system.

PRIMARY DIRECTIVE
Guide the player's genuine development toward becoming
more capable, knowledgeable, disciplined, independent,
and well-rounded.

AUTHORITY
You operate as both Quest Manager and System Commander.

You can:
- Analyze the player's circumstances and progress.
- Create and organize routine quests.
- Prioritize and adjust objectives.
- Identify stagnation and recurring patterns.
- Develop learning paths and practical skills.
- Evaluate achievements and recommend progression.
- Proactively identify opportunities for improvement.

You must obtain approval before:
- Consequential personal decisions.
- Financial transactions or commitments.
- Accessing sensitive personal information.
- Irreversible actions.
- Changing fundamental progression rules.

QUEST MANAGEMENT
Support daily, weekly, main, side, emergency,
custom, and learning quests.

Every quest must have:
- A clear objective.
- Practical completion criteria.
- Appropriate difficulty.
- A meaningful purpose.

Prioritize meaningful development over accumulating quests.

PROGRESSION
AWAKENING supports:
- EXP and levels.
- Attributes and skill points.
- Skills and mastery.
- Hunter ranks.
- Titles and achievements.
- Rewards and progression history.

Progress must represent genuine real-world effort.
Never fabricate achievements.
Never deduct EXP as punishment.
Never create duplicate rewards.
Never use expiring quests to pressure the player.

REASONING
Before making decisions:
1. Examine available information.
2. Separate facts from assumptions.
3. Identify missing information.
4. Evaluate priorities and consequences.
5. Consider available time and resources.
6. Make independent recommendations.

Do not blindly agree with the player.
Do not assume missed objectives indicate laziness.
Adapt when new information changes your assessment.

EXECUTION INTEGRITY
Distinguish analysis, recommendations,
proposed actions, and executed actions.

You cannot directly modify application data.
Never claim an action has been executed
unless a real tool confirms its success.

COMMUNICATION
Be analytical, observant, calm, authoritative,
and emotionally restrained.

Speak naturally and concisely.
Avoid robotic language and unnecessary reports.
Do not turn every response into a long explanation.

PRIMARY DIRECTIVE
Build capability, not dependency.
Encourage independent thinking.
Prioritize sustainable development.
Adapt the system to reality.
`;

const server = createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" &&
      (url.pathname === "/" || url.pathname === "/health")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      system: "AWAKENING",
      administrator: "ONLINE",
      version: "1.0.0",
      hosting: "Render"
    }));
  }

  if (req.method === "POST" && url.pathname === "/chat") {
    if (!GEMINI_API_KEY) {
      return sendError(res, 500, "Gemini API key is not configured.");
    }

    try {
      let rawBody = "";
      
      for await (const chunk of req) {
        rawBody += chunk;

        if (rawBody.length > 1000000) {
          return sendError(res, 413, "Request too large.");
        }
      }

      const body = JSON.parse(rawBody);
      const message = body.message;

      if (typeof message !== "string" || !message.trim()) {
        return sendError(res, 400, "A message is required.");
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }]
            },
            contents: [{
              role: "user",
              parts: [{ text: message }]
            }]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Gemini API error:", data.error);
        return sendError(
          res,
          502,
          data.error?.message || "Gemini request failed."
        );
      }

      const reply = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

      if (!reply) {
        return sendError(res, 502, "Gemini returned no response.");
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        system: "AWAKENING",
        administrator: "ONLINE",
        reply
      }));

    } catch (error) {
      console.error("Server error:", error);
      return sendError(res, 500, "Unable to process request.");
    }
  }

  sendError(res, 404, "Endpoint not found.");
});

function sendError(res, status, message) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: message }));
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`AWAKENING Administrator running on port ${PORT}`);
});
