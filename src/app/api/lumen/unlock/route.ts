import { Resend } from "resend";
import { NextResponse } from "next/server";
import { getContactDb, getRuntimeEnv } from "@/lib/cloudflare-runtime";
import { LUMEN, normaliseXIdentity } from "@/lib/lumen";

const SITE_URL = "https://josephmasonda.qzz.io";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );

// Email limits, so the endpoint can't be used to flood an inbox or drain the Resend quota.
// The file link is still returned on screen when an email is skipped.
const RECIPIENT_COOLDOWN_MS = 24 * 60 * 60 * 1000; // one email per address per day
const IP_WINDOW_MS = 60 * 60 * 1000;
const IP_MAX_EMAILS = 5; // emails per visitor per hour

async function hashIp(ip: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`lumen:${ip}`));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function POST(req: Request) {
  let payload: Record<string, unknown>;

  try {
    const raw = await req.text();
    if (raw.length > 4000) {
      return NextResponse.json({ error: "Request is too long" }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid request");
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const env = getRuntimeEnv();
  // Kept in a secret, not in this public repo, so the link only reaches people who finish the steps.
  const figmaUrl = env.LUMEN_FIGMA_URL?.trim();

  // Honeypot: bots fill the hidden field. Answer like a success, reveal nothing.
  if (payload.website) return NextResponse.json({ success: true, emailed: false });

  const field = (key: string) =>
    typeof payload[key] === "string" ? (payload[key] as string).trim() : "";

  const name = field("name");
  const email = field("email").toLowerCase();
  const xIdentity = normaliseXIdentity(field("xIdentity"));
  const marketingOptIn = payload.marketingOptIn === true;

  if (!name || name.length > 120) {
    return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please check your email address." }, { status: 400 });
  }
  if (!xIdentity) {
    return NextResponse.json(
      { error: "Add your X username, or the link to your quote post." },
      { status: 400 },
    );
  }
  if (!figmaUrl) {
    return NextResponse.json(
      { error: "The file link isn't set up yet. Please try again a little later." },
      { status: 503 },
    );
  }

  const db = getContactDb();
  const now = new Date().toISOString();
  const referrer = req.headers.get("referer")?.slice(0, 1000) || null;
  const userAgent = req.headers.get("user-agent")?.slice(0, 1000) || null;
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "";
  const ipHash = ip ? await hashIp(ip) : null;

  let unsubscribeToken: string | null = null;
  let stored = false;
  let mayEmail = false;
  let alreadyEmailed = false;

  if (db) {
    try {
      // One row per person per resource. A repeat visit refreshes the details,
      // and never switches updates back on after someone said no.
      await db
        .prepare(
          `INSERT INTO resource_leads (
            id, resource, name, email, x_identity, marketing_opt_in,
            unsubscribe_token, created_at, updated_at, referrer, user_agent, ip_hash
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (resource, email) DO UPDATE SET
            name = excluded.name,
            x_identity = excluded.x_identity,
            marketing_opt_in = CASE
              WHEN resource_leads.unsubscribed_at IS NOT NULL THEN resource_leads.marketing_opt_in
              ELSE MAX(resource_leads.marketing_opt_in, excluded.marketing_opt_in)
            END,
            unlock_count = resource_leads.unlock_count + 1,
            ip_hash = excluded.ip_hash,
            updated_at = excluded.updated_at`,
        )
        .bind(
          crypto.randomUUID(),
          LUMEN.resource,
          name,
          email,
          xIdentity,
          marketingOptIn ? 1 : 0,
          randomToken(),
          now,
          now,
          referrer,
          userAgent,
          ipHash,
        )
        .run();

      const row = await db
        .prepare(
          "SELECT unsubscribe_token, last_emailed_at FROM resource_leads WHERE resource = ? AND email = ?",
        )
        .bind(LUMEN.resource, email)
        .first<{ unsubscribe_token: string; last_emailed_at: string | null }>();
      unsubscribeToken = row?.unsubscribe_token ?? null;
      stored = true;

      const recentlyEmailed =
        row?.last_emailed_at &&
        Date.now() - Date.parse(row.last_emailed_at) < RECIPIENT_COOLDOWN_MS;

      let ipEmails = 0;
      if (ipHash) {
        const since = new Date(Date.now() - IP_WINDOW_MS).toISOString();
        const count = await db
          .prepare(
            "SELECT COUNT(*) AS n FROM resource_leads WHERE ip_hash = ? AND last_emailed_at > ?",
          )
          .bind(ipHash, since)
          .first<{ n: number }>();
        ipEmails = Number(count?.n ?? 0);
      }

      alreadyEmailed = Boolean(recentlyEmailed);
      mayEmail = !recentlyEmailed && ipEmails < IP_MAX_EMAILS;
    } catch (error) {
      console.error("D1 lead insert failed", error);
    }
  }

  let emailed = false;
  const from = env.LUMEN_FROM_EMAIL || env.CONTACT_FROM_EMAIL;
  // Without the database there is no way to rate-limit, so no email is sent.
  if (mayEmail && env.RESEND_API_KEY && from) {
    const firstName = name.split(/\s+/)[0];
    const unsubscribeUrl = unsubscribeToken
      ? `${SITE_URL}/api/lumen/unsubscribe?t=${unsubscribeToken}`
      : null;
    const footerText = unsubscribeUrl
      ? `You're getting this because you asked for the Lumen file on ${SITE_URL}/lumen. Stop any emails from me: ${unsubscribeUrl}`
      : `You're getting this because you asked for the Lumen file on ${SITE_URL}/lumen. Reply "unsubscribe" and I won't email you again.`;

    try {
      const resend = new Resend(env.RESEND_API_KEY);
      const result = await resend.emails.send({
        from,
        to: email,
        subject: "Your Lumen Figma file",
        headers: unsubscribeUrl
          ? {
              "List-Unsubscribe": `<${unsubscribeUrl}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            }
          : undefined,
        text: `Hi ${firstName},\n\nHere's the Lumen Figma file: ${figmaUrl}\n\nOpen it, then choose "Duplicate to your drafts" from the file menu to get your own editable copy. Every page uses components and variables, so you can rebrand it quickly.\n\nThanks for the follow and the repost.\n\nJoseph\n\n${footerText}`,
        html: `<div style="font-family:Arial,sans-serif;color:#111110;max-width:560px;padding:24px;line-height:1.55">
<p>Hi ${escapeHtml(firstName)},</p>
<p>Here's the Lumen Figma file:</p>
<p><a href="${escapeHtml(figmaUrl)}" style="display:inline-block;background:#111110;color:#f5f3ef;padding:12px 20px;border-radius:999px;text-decoration:none">Open Lumen in Figma</a></p>
<p>Open it, then choose <b>Duplicate to your drafts</b> from the file menu to get your own editable copy. Every page uses components and variables, so you can rebrand it quickly.</p>
<p>Thanks for the follow and the repost.</p>
<p>Joseph</p>
<p style="color:#8c8881;font-size:12px;border-top:1px solid #e8e6e1;padding-top:12px">${
          unsubscribeUrl
            ? `You're getting this because you asked for the Lumen file on josephmasonda.qzz.io/lumen. <a href="${unsubscribeUrl}" style="color:#8c8881">Stop any emails from me</a>.`
            : `You're getting this because you asked for the Lumen file on josephmasonda.qzz.io/lumen. Reply "unsubscribe" and I won't email you again.`
        }</p></div>`,
      });
      emailed = Boolean(result.data?.id) && !result.error;
    } catch (error) {
      console.error("Lumen email failed", error);
    }
  }

  if (emailed && stored && db) {
    try {
      await db
        .prepare(
          "UPDATE resource_leads SET file_emailed = 1, last_emailed_at = ?, updated_at = ? WHERE resource = ? AND email = ?",
        )
        .bind(new Date().toISOString(), new Date().toISOString(), LUMEN.resource, email)
        .run();
    } catch (error) {
      console.error("D1 lead email flag failed", error);
    }
  }

  // The file is free: even if saving or emailing failed, the person still gets it.
  return NextResponse.json({ success: true, figmaUrl, emailed, alreadyEmailed });
}
