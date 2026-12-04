// Vercel server-side panel API proxy. Authentication and role authorization are enforced by the trusted backend.
const ALLOWED_PREFIXES = ["/v1/owner", "/v1/customer", "/v1/worker", "/v1/auth", "/v1/reports"];
const METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

export default async function handler(req, res) {
  if (!METHODS.has(req.method)) return res.status(405).json({ error: "method_not_allowed" });
  const base = process.env.EARNREFER_BACKEND_URL;
  if (!base) return res.status(503).json({ error: "backend_not_configured" });
  const incoming = new URL(req.url, "https://local.invalid");
  const path = incoming.pathname.replace(/^\/api\/panel/, "") || "/";
  if (!ALLOWED_PREFIXES.some(prefix => path === prefix || path.startsWith(prefix + "/"))) {
    return res.status(404).json({ error: "route_not_allowed" });
  }
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "authentication_required" });
  }
  const target = new URL(path + incoming.search, base);
  const headers = { "Authorization": authorization, "Accept": "application/json" };
  if (req.headers["content-type"]) headers["Content-Type"] = req.headers["content-type"];
  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : JSON.stringify(req.body ?? {}),
      redirect: "manual"
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.setHeader("Cache-Control", "no-store");
    return res.send(body);
  } catch {
    return res.status(502).json({ error: "backend_unavailable" });
  }
}
