# Lumen share-to-unlock page

`/lumen` gives away the Lumen Figma file. Visitors follow on X, repost the post, then leave a name and email. The page shows the Figma link and emails it to them.

It runs on trust: nothing checks the follow or the repost (that needs X's paid API). The X username they give is saved so you can look people up if you want to.

## Files

- `src/app/lumen/` — the page, the steps card, the fluid background and styles
- `src/lib/lumen.ts` — your X username and the post link
- `src/app/api/lumen/unlock/route.ts` — saves the lead, emails the link, returns it
- `src/app/api/lumen/unsubscribe/route.ts` — one-click unsubscribe from the email
- `src/app/admin/leads/page.tsx` and `src/app/api/admin/leads/export/route.ts` — leads list and CSV in the admin
- `migrations/0002_resource_leads.sql` — the `resource_leads` table in the existing D1 database

## Before it goes live

1. **X details.** `xHandle` is set to `AliyeMbugani` in `src/lib/lumen.ts`. Once the post is up, replace `POST_ID` in `postUrl` with the post's number.
2. **Figma link.** In Figma, open the Lumen file → Share → set "Anyone with the link" to **can view**, or visitors will hit a request-access screen. The link is kept out of the code because this repo is public.
3. **Secrets.** In Cloudflare → Workers & Pages → `personal-website` → Settings → Variables and secrets, add:
   - `LUMEN_FIGMA_URL` — the Lumen Figma share link. Until it is set, the last step says the link isn't ready yet.
   - `LUMEN_FROM_EMAIL` — for example `Joseph Masonda <hello@your-domain>`; the domain must be verified in Resend. Without it, the API falls back to `CONTACT_FROM_EMAIL`.
   Resend's test sender (`onboarding@resend.dev`) only delivers to your own Resend account address, so visitors would not get the email. The link still shows on the page either way.
4. **Database table.** Apply the new migration to the existing D1 database:

   ```bash
   npx wrangler d1 migrations apply personal-website-contact --remote
   ```

   This only adds `resource_leads`; `contact_messages` is untouched.
5. **Deploy** as usual (merge to `main`; the GitHub Action deploys).

## Reusing it for the next free file

The table has a `resource` column. Copy `src/app/lumen/`, give the new file its own `resource` key and secret, and leads land in the same admin list.
