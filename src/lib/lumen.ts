// Settings for the Lumen share-to-unlock page (/lumen).
// The Figma link itself is NOT here: it lives in the LUMEN_FIGMA_URL secret,
// so it only reaches people after they finish the steps.

export const LUMEN = {
  /** Resource key stored with every lead, so other free files can reuse the table. */
  resource: "lumen",
  /** Your X username, without the @. */
  xHandle: "AliyeMbugani",
  /** Link to the X post that shares Lumen. Paste it once the post is up. */
  postUrl: "https://x.com/AliyeMbugani/status/POST_ID", // TODO: replace POST_ID once the post is up
} as const;

export const lumenFollowUrl = `https://x.com/intent/follow?screen_name=${encodeURIComponent(LUMEN.xHandle)}`;

/** Accepts an X username (@name or name) or a link to a post on x.com / twitter.com. */
export function normaliseXIdentity(raw: string): string | null {
  const value = raw.trim();
  if (!value || value.length > 300) return null;

  const handle = value.replace(/^@/, "");
  if (/^[A-Za-z0-9_]{1,15}$/.test(handle)) return `@${handle}`;

  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    const host = url.hostname.replace(/^(www\.|mobile\.)/, "");
    if (host !== "x.com" && host !== "twitter.com") return null;
    const match = url.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,25})/);
    if (!match) return null;
    return `https://x.com/${match[1]}/status/${match[2]}`;
  } catch {
    return null;
  }
}
