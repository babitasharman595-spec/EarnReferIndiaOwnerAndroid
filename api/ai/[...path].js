// Server-side AI gateway proxy. Provider credentials remain in the backend secret store.
export default async function handler(req, res) {
  if (!["GET", "POST"].includes(req.method)) return res.status(405).json({ error: "method_not_allowed" });
  const base = process.env.EARNREFER_AI_BACKEND_URL || process.env.EARNREFER_BACKEND_URL;
  if (!base) return res.status(503).json({ error: "ai_backend_not_configured" });
  const incoming = new URL(req.url, "https://local.invalid");
  const requestedPath = incoming.pathname.replace(/^\/api\/ai/, "") || "/tasks";
  const path = requestedPath.startsWith("/v1/ai/") ? requestedPath : "/v1/ai" + (requestedPath.startsWith("/") ? requestedPath : "/" + requestedPath);
  if (!path.startsWith("/v1/ai/")) return res.status(404).json({ error: "route_not_allowed" });
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "authentication_required" });
  }
  try {
    const upstream = await fetch(new URL(path + incoming.search, base), {
      method: req.method,
      headers: {
        "Authorization": authorization,
        "Accept": "application/json",
        ...(req.headers["content-type"] ? { "Content-Type": req.headers["content-type"] } : {})
      },
      body: req.method === "GET" ? undefined : JSON.stringify(req.body ?? {}),
      redirect: "manual"
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.setHeader("Cache-Control", "no-store");
    return res.send(body);
  } catch {
    return res.status(502).json({ error: "ai_backend_unavailable" });
  }
}
