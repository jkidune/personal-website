import { getContactDb } from "@/lib/cloudflare-runtime";

export const dynamic = "force-dynamic";

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0c0b;color:#f5f3ef;font-family:Manrope,Inter,Arial,sans-serif">
<main style="max-width:440px;padding:32px;text-align:center"><h1 style="font-weight:500;letter-spacing:-0.03em">${title}</h1><p style="color:#a19d96;line-height:1.6">${body}</p>
<p><a href="/" style="color:#f5f3ef">josephmasonda.qzz.io</a></p></main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

const validToken = (token: string) => /^[a-f0-9]{48}$/.test(token);

// GET only shows a confirm button, so mail scanners that open links can't unsubscribe anyone.
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!validToken(token)) {
    return page("Link not recognised", "This unsubscribe link looks incomplete. Reply to any email from me with \"unsubscribe\" and I'll take you off the list.", 400);
  }
  return page(
    "Stop emails from Joseph?",
    `You'll get no more emails from me. <form method="post" action="/api/lumen/unsubscribe?t=${token}" style="margin-top:20px"><button type="submit" style="border:0;border-radius:999px;padding:12px 22px;background:#f5f3ef;color:#0d0c0b;font:inherit;font-weight:600;cursor:pointer">Unsubscribe</button></form>`,
  );
}

// POST does the change. Mail apps' one-click unsubscribe (List-Unsubscribe-Post) also lands here.
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!validToken(token)) {
    return page("Link not recognised", "This unsubscribe link looks incomplete. Reply to any email from me with \"unsubscribe\" and I'll take you off the list.", 400);
  }

  const db = getContactDb();
  if (!db) {
    return page("Something went wrong", "I couldn't update your settings just now. Reply to any email from me with \"unsubscribe\" and I'll take you off the list.", 503);
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      "UPDATE resource_leads SET marketing_opt_in = 0, unsubscribed_at = COALESCE(unsubscribed_at, ?), updated_at = ? WHERE unsubscribe_token = ?",
    )
    .bind(now, now, token)
    .run();

  return page("You're unsubscribed", "You won't get any more emails from me. The Lumen file is still yours to keep.");
}
