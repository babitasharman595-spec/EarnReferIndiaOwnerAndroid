// Server-side AI gateway proxy. Provider credentials remain in the backend secret store.
// Limit JSON payload parsing before forwarding to the configured backend.
export const config = {
  api: { bodyParser: { sizeLimit: "16kb" } }
};

const ALLOWED_TASKS = new Set([
  "daily_business_report", "referral_growth_analytics", "fraud_duplicate_detection",
  "customer_support", "worker_help", "reminder_engine", "telegram_owner_alerts",
  "multilingual_support", "campaign_content", "referral_link_assistant",
  "commission_audit", "app_health", "staff_training", "task_assignment",
  "cost_budget_dashboard", "privacy_security_watch", "feedback_satisfaction",
  "retention_suggestions", "business_forecast"
]);

export default async function handler(req, res) {
  if (!["GET", "POST"].includes(req.method)) {
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const base = process.env.EARNREFER_AI_BACKEND_URL || process.env.EARNREFER_BACKEND_URL;
  if (!base) return res.status(503).json({ error: "ai_backend_not_configured" });

  const incoming = new URL(req.url, "https://local.invalid");
  const incomingPath = incoming.pathname.replace(/^\/api\/ai/, "") || "";
  // The AI Work Panel posts to /api/ai/tasks; map it to the documented upstream task route.
  const path = incomingPath === "/tasks" ? "/v1/ai/tasks" : incomingPath;
  if (!path.startsWith("/v1/ai/")) return res.status(404).json({ error: "route_not_allowed" });

  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "authentication_required" });
  }

  let body;
  if (req.method === "POST") {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    if (!contentType.includes("application/json")) {
      return res.status(415).json({ error: "application_json_required" });
    }
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ error: "invalid_json_body" });
    }
    body = req.body;
    if (path === "/v1/ai/tasks") {
      const feature = body.feature;
      const prompt = body.prompt;
      if (typeof feature !== "string" || !ALLOWED_TASKS.has(feature)) {
        return res.status(400).json({ error: "unsupported_ai_feature" });
      }
      if (typeof prompt !== "string" || prompt.trim().length === 0 || prompt.length > 6000) {
        return res.status(400).json({ error: "invalid_task_prompt" });
      }
      // Training is deliberately off until the Owner explicitly configures it server-side.
      if (feature === "staff_training" && process.env.EARNREFER_AI_TRAINING_ENABLED !== "true") {
        return res.status(403).json({ error: "feature_disabled_by_owner" });
      }
      // Enforce the approved safety posture at the gateway boundary, not only in the UI.
      if (feature === "fraud_duplicate_detection") {
        body = { ...body, actionMode: "flag_only", ownerApprovalRequired: true };
      }
      if (feature === "telegram_owner_alerts") {
        body = { ...body, deliveryMode: "draft_only", sendEnabled: false };
      }
    }
  }

  try {
    const upstream = await fetch(new URL(path + incoming.search, base), {
      method: req.method,
      headers: {
        "Authorization": authorization,
        "Accept": "application/json",
        ...(req.method === "POST" ? { "Content-Type": "application/json" } : {})
      },
      body: req.method === "GET" ? undefined : JSON.stringify(body),
      redirect: "manual"
    });
    const responseBody = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.setHeader("Cache-Control", "no-store");
    return res.send(responseBody);
  } catch {
    return res.status(502).json({ error: "ai_backend_unavailable" });
  }
}
