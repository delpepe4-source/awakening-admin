export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders()
      });
    }

    if (url.pathname === "/") {
      return Response.json({
        system: "AWAKENING",
        administrator: "ONLINE",
        version: "1.0.0"
      }, {
        headers: corsHeaders()
      });
    }

    if (url.pathname === "/health") {
      return Response.json({
        status: "healthy",
        administrator: "AWAKENING"
      }, {
        headers: corsHeaders()
      });
    }

    return Response.json({
      error: "Endpoint not found"
    }, {
      status: 404,
      headers: corsHeaders()
    });
  }
};

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
