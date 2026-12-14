import { EmailMessage } from "cloudflare:email";
const FROM = "mockups@centerstagehq.app";
const TO = "cshq615@gmail.com";
const clean = (v, n = 500) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, n);
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/api/mockup") return new Response("Not found", { status: 404 });
    if (req.method !== "POST") return json({ ok: false, error: "POST only" }, 405);
    let d = {};
    const ct = req.headers.get("content-type") || "";
    try { d = ct.includes("json") ? await req.json() : Object.fromEntries(await req.formData()); } catch { return json({ ok: false, error: "Bad form" }, 400); }
    if (d.company_site) return json({ ok: true }); // honeypot
    const email = clean(d.email, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: "Please enter a real email." }, 400);
    const ip = req.headers.get("cf-connecting-ip") || "x";
    const rk = "rl:" + ip;
    const n = parseInt((await env.LEADS.get(rk)) || "0");
    if (n >= 5) return json({ ok: false, error: "Too many requests. Try again later." }, 429);
    await env.LEADS.put(rk, String(n + 1), { expirationTtl: 3600 });
    const lead = {
      at: new Date().toISOString(), email,
      name: clean(d.name, 120), business: clean(d.business, 160), want: clean(d.want, 120),
      site: clean(d.site, 200), notes: String(d.notes ?? "").trim().slice(0, 2000), page: clean(d.page, 200),
      city: clean(req.cf?.city, 80), region: clean(req.cf?.region, 80)
    };
    const id = lead.at + "-" + crypto.randomUUID().slice(0, 8);
    await env.LEADS.put("lead:" + id, JSON.stringify(lead));
    const subj = `Free mockup request: ${lead.business || lead.name || email}`;
    const body = [
      "New free mockup request from centerstagehq.app", "",
      `Name: ${lead.name || "-"}`, `Email: ${email}`, `Business: ${lead.business || "-"}`,
      `Wants: ${lead.want || "-"}`, `Current website or social: ${lead.site || "-"}`,
      `From: ${[lead.city, lead.region].filter(Boolean).join(", ") || "-"}`, `Page: ${lead.page || "-"}`, "",
      "Notes:", lead.notes || "-", "", "Reply to this email to answer them directly."
    ].join("\r\n");
    const enc = (s) => "=?UTF-8?B?" + btoa(unescape(encodeURIComponent(s))) + "?=";
    const raw = [
      `From: ${enc("Center Stage HQ Mockups")} <${FROM}>`, `To: <${TO}>`, `Reply-To: <${email}>`,
      `Subject: ${enc(subj)}`, `Message-ID: <${crypto.randomUUID()}@centerstagehq.app>`, `Date: ${new Date().toUTCString()}`,
      "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
      btoa(unescape(encodeURIComponent(body))).replace(/.{76}/g, "$&\r\n")
    ].join("\r\n");
    try { await env.MAIL.send(new EmailMessage(FROM, TO, raw)); }
    catch (e) { await env.LEADS.put("err:" + id, String(e)); return json({ ok: true, saved: true }); }
    return json({ ok: true });
  }
};
