import {Resend} from "resend";
import PostalMime from "postal-mime";

// POST /api/mail-eingang – Webhook von Resend (Ereignis "email.received").
// Leitet jede Mail an @ki-standheute.online an das Postfach in MAIL_WEITERLEITUNG weiter.
// "Antworten" geht an den ursprünglichen Absender.
// Benötigte Netlify-Umgebungsvariablen:
//   RESEND_API_KEY         API-Schlüssel aus Resend (re_…)
//   RESEND_WEBHOOK_SECRET  Signatur-Geheimnis des Webhooks (whsec_…)
//   MAIL_WEITERLEITUNG     Zieladresse, z. B. das t-online-Postfach
//   MAIL_ABSENDER          optional, Standard: weiterleitung@ki-standheute.online
export default async (req) => {
  const {RESEND_API_KEY: key, RESEND_WEBHOOK_SECRET: secret, MAIL_WEITERLEITUNG: ziel} = process.env;
  if (req.method !== "POST") return new Response("Nicht gefunden", {status:404});
  if (!key || !secret || !ziel) return new Response("Nicht eingerichtet", {status:503});

  const resend = new Resend(key);
  const payload = await req.text();
  let event;
  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: req.headers.get("svix-id") || "",
        timestamp: req.headers.get("svix-timestamp") || "",
        signature: req.headers.get("svix-signature") || "",
      },
      webhookSecret: secret,
    });
  } catch {
    return new Response("Ungültige Signatur", {status:400});
  }
  if (event?.type !== "email.received") return new Response("ignoriert", {status:200});

  const id = event.data.email_id;
  const {data: mail, error} = await resend.emails.receiving.get(id);
  if (error || !mail) return new Response("Mail nicht abrufbar", {status:502});

  let text = mail.text || undefined, html = mail.html || undefined, attachments;
  if (mail.raw?.download_url) {
    const res = await fetch(mail.raw.download_url);
    if (res.ok) {
      const parsed = await PostalMime.parse(await res.arrayBuffer(), {attachmentEncoding:"base64"});
      text = parsed.text || text;
      html = parsed.html || html;
      attachments = parsed.attachments.map(a => ({
        filename: a.filename || "anhang",
        content: a.content,
        contentType: a.mimeType,
        contentId: a.contentId ? a.contentId.replace(/^<|>$/g, "") : undefined,
      }));
      if (!attachments.length) attachments = undefined;
    }
  }

  const an = (mail.to || []).join(", ");
  const {error: sendError} = await resend.emails.send({
    from: process.env.MAIL_ABSENDER || "KI StandHeute Weiterleitung <weiterleitung@ki-standheute.online>",
    to: ziel,
    replyTo: mail.reply_to?.length ? mail.reply_to : mail.from,
    subject: `[${an}] ${mail.subject || "(kein Betreff)"}`,
    text: text || (html ? undefined : `(leere Nachricht von ${mail.from})`),
    html,
    attachments,
    headers: {"X-Original-From": String(mail.from || "")},
  }, {idempotencyKey: `weiterleitung-${id}`});
  if (sendError) return new Response("Weiterleitung fehlgeschlagen", {status:502});
  return new Response("ok", {status:200});
};

export const config = {path:"/api/mail-eingang"};
