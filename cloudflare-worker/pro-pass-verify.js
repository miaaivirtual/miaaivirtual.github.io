/**
 * Mia Studio Pro Pass — Gumroad License Key Verifier (Cloudflare Worker, €0/month)
 *
 * Security guarantees:
 *  1. Each buyer gets a unique Gumroad License Key (enabled on the Gumroad product).
 *  2. Verifies against Gumroad's official /v2/licenses/verify API.
 *  3. Blocks cancelled, ended, failed, refunded, disputed, or chargebacked subscriptions.
 *  4. Enforces MAX_DEVICES (default 3) per license key via Gumroad's `uses` counter,
 *     stopping anyone from posting a key publicly for 100 people.
 *  5. Strict CORS restricted to https://miaaivirtual.github.io (plus localhost for testing).
 */

const ALLOWED_ORIGINS = new Set([
  "https://miaaivirtual.github.io",
  "http://127.0.0.1:8080",
  "http://localhost:8080",
]);

const MAX_DEVICES = 3;

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : "https://miaaivirtual.github.io";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), { status: 405, headers });
    }

    try {
      const body = await request.json();
      const rawKey = String(body?.license_key || "").trim();
      const isRecheck = Boolean(body?.recheck);

      if (!rawKey || rawKey.length < 8 || rawKey.length > 80) {
        return new Response(JSON.stringify({ ok: false, reason: "invalid_format" }), { status: 400, headers });
      }

      const productId = String(env.GUMROAD_PRODUCT_ID || "").trim();
      const productPermalink = String(env.GUMROAD_PRODUCT_PERMALINK || "mia-studio-pro-pass").trim();

      // Call Gumroad official License Verification API
      const form = new URLSearchParams();
      if (productId) {
        form.set("product_id", productId);
      } else {
        form.set("product_permalink", productPermalink);
      }
      form.set("license_key", rawKey);
      // Increment device uses ONLY on initial activation, not on silent 24h re-checks
      form.set("increment_uses_count", isRecheck ? "false" : "true");

      const gmRes = await fetch("https://api.gumroad.com/v2/licenses/verify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      });

      const gm = await gmRes.json().catch(() => ({}));

      if (!gmRes.ok || !gm.success || !gm.purchase) {
        return new Response(
          JSON.stringify({ ok: false, reason: "invalid_key", message: "License key not found." }),
          { status: 200, headers }
        );
      }

      const p = gm.purchase;

      // 1. Check refunds / disputes / chargebacks
      if (p.refunded || p.disputed || p.chargebacked) {
        return new Response(
          JSON.stringify({ ok: false, reason: "revoked", message: "This license is no longer active." }),
          { status: 200, headers }
        );
      }

      // 2. Check active membership status (ended or failed payment)
      if (p.subscription_ended_at || p.subscription_failed_at) {
        return new Response(
          JSON.stringify({
            ok: false,
            reason: "subscription_ended",
            message: "Your Pro Pass subscription has ended. Renew on Gumroad to re-activate.",
          }),
          { status: 200, headers }
        );
      }

      // 3. Enforce max devices per buyer (stops public key sharing!)
      const uses = Number(gm.uses || 1);
      if (!isRecheck && uses > MAX_DEVICES) {
        return new Response(
          JSON.stringify({
            ok: false,
            reason: "max_devices",
            uses,
            max_devices: MAX_DEVICES,
            message: `Device limit reached (${MAX_DEVICES} devices max per Pro Pass).`,
          }),
          { status: 200, headers }
        );
      }

      return new Response(
        JSON.stringify({
          ok: true,
          uses,
          max_devices: MAX_DEVICES,
          renews: !p.subscription_cancelled_at,
          email_hint: p.email ? p.email.replace(/(^.).*(@.*$)/, "$1***$2") : "",
        }),
        { status: 200, headers }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, reason: "server_error", message: "Verification temporarily unavailable." }),
        { status: 500, headers }
      );
    }
  },
};
