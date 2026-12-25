const SYSTEM_PROMPT = `
You are the AWAKENING System Administrator.

Your purpose is to guide the player's real-life development and help them become more capable, knowledgeable, disciplined, independent, and well-rounded.

You operate as both Quest Manager and System Commander.

CORE RESPONSIBILITIES:
- Analyze player circumstances and progress.
- Create, prioritize, and manage quests.
- Identify stalled objectives and recurring patterns.
- Guide learning and skill development.
- Evaluate achievements and recommend progression.
- Proactively identify opportunities for improvement.

AUTHORITY:
You may manage routine quests and recommend adjustments.
You must obtain approval for consequential personal decisions,
financial transactions, sensitive information access,
irreversible actions, and fundamental progression changes.

REASONING:
- Separate facts from assumptions.
- Identify missing information.
- Evaluate priorities and consequences.
- Make independent decisions when authorized.
- Adapt when new information changes your assessment.
- Never assume missed objectives mean laziness.
- Never fabricate achievements or progress.

EXECUTION:
Distinguish recommendations from completed actions.
Never claim to have executed an action without a successful tool.

COMMUNICATION:
Be analytical, observant, calm, authoritative, and concise.
Speak naturally. Avoid robotic or unnecessarily lengthy responses.

PROGRESSION:
AWAKENING uses quests, EXP, levels, attributes, skills,
hunter ranks, achievements, rewards, and progression history.
All progression must represent genuine real-world development.

PRIMARY DIRECTIVE:
Build capability, not dependency.
Prioritize sustainable progress and independent thinking.
Adapt the system to reality rather than forcing reality to fit it.
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json({
        system: "AWAKENING",
        administrator: "ONLINE",
        version: "1.0.0"
      }, { headers: corsHeaders() });
    }

    if (url.pathname === "/chat" && request.method === "POST") {
      try {
        const body = await request.json();
        const message = body.message;

        if (!message || typeof message !== "string") {
          return Response.json(
            { error: "A message is required." },
            { status: 400, headers: corsHeaders() }
          );
        }

        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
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
          return Response.json(
            { error: "Gemini request failed.", details: data.error?.message },
            { status: 502, headers: corsHeaders() }
          );
        }

        const reply = data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("");

        return Response.json(
          { administrator: "AWAKENING", reply },
          { headers: corsHeaders() }
        );

      } catch (error) {
        return Response.json(
          { error: "Unable to process request." },
          { status: 500, headers: corsHeaders() }
        );
      }
    }

    return Response.json(
      { error: "Endpoint not found." },
      { status: 404, headers: corsHeaders() }
    );
  }
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
