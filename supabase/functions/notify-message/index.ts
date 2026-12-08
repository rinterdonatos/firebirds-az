// Firebirds AZ — emails the club when someone sends a website form.
// Runs as a Supabase Edge Function, called by a Database Webhook on new rows in "submissions".
// Secrets (Supabase → Edge Functions → Secrets): RESEND_API_KEY, NOTIFY_EMAIL

const LABEL: Record<string, string> = {
  contact: "New message",
  tryout: "New tryout sign-up",
  subscribe: "New subscriber",
};
const DETAIL: Record<string, string> = {
  player: "Player",
  age_group: "Age group",
  position: "Position",
  current_team: "School / team",
};

function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

Deno.serve(async (req) => {
  // Only the database webhook (which sends the service-role key) may trigger an email.
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!service || req.headers.get("Authorization") !== `Bearer ${service}`) {
    return new Response("Not allowed", { status: 401 });
  }
  const key = Deno.env.get("RESEND_API_KEY");
  const to = Deno.env.get("NOTIFY_EMAIL");
  if (!key || !to) return new Response("Missing RESEND_API_KEY or NOTIFY_EMAIL", { status: 500 });

  const payload = await req.json().catch(() => null);
  const r = payload?.record;
  if (!r) return new Response("No record", { status: 400 });

  const label = LABEL[r.kind] ?? "New website form";
  const who = r.name || r.email || "someone";
  const rows: [string, unknown][] = [
    ["Name", r.name],
    ["Email", r.email],
    ["Phone", r.phone],
    ...Object.entries(r.details ?? {}).map(([k, v]) => [DETAIL[k] ?? k, v] as [string, unknown]),
  ];
  const table = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`)
    .join("");
  const when = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Phoenix", dateStyle: "medium", timeStyle: "short",
  }).format(new Date(r.created_at ?? Date.now()));

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#151515">
    <h2 style="margin:0 0 12px">${esc(label)} from the Firebirds website</h2>
    <p style="margin:0 0 12px;color:#666">${esc(when)} (Arizona time)</p>
    <table>${table}</table>
    ${r.message ? `<p style="white-space:pre-wrap;border-left:3px solid #a80000;padding-left:12px">${esc(r.message)}</p>` : ""}
    <p style="color:#666;font-size:13px">Reply to this email to answer them, or see all messages on the admin page.</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Firebirds Website <onboarding@resend.dev>",
      to: [to],
      reply_to: r.email || undefined,
      subject: `${label}: ${who}`,
      html,
    }),
  });
  return new Response(await res.text(), { status: res.ok ? 200 : 502 });
});
