import { redirect } from "next/navigation";
import AdminHeader from "@/components/AdminHeader";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getContactDb, type ResourceLead } from "@/lib/cloudflare-runtime";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Dar_es_Salaam",
  }).format(new Date(value));
}

export default async function AdminLeadsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const db = getContactDb();
  let leads: ResourceLead[] = [];
  let stats = { total: 0, optedIn: 0, emailed: 0 };
  let tableMissing = false;

  if (db) {
    try {
      const result = await db
        .prepare("SELECT * FROM resource_leads ORDER BY created_at DESC LIMIT 500")
        .all<ResourceLead>();
      leads = result.results ?? [];
      const row = await db
        .prepare(
          `SELECT COUNT(*) AS total,
            SUM(CASE WHEN marketing_opt_in = 1 THEN 1 ELSE 0 END) AS opted_in,
            SUM(CASE WHEN file_emailed = 1 THEN 1 ELSE 0 END) AS emailed
          FROM resource_leads`,
        )
        .first<{ total: number; opted_in: number; emailed: number }>();
      stats = {
        total: Number(row?.total ?? 0),
        optedIn: Number(row?.opted_in ?? 0),
        emailed: Number(row?.emailed ?? 0),
      };
    } catch {
      tableMissing = true;
    }
  }

  return (
    <main className="admin-page">
      <AdminHeader active="leads" />
      <section className="admin-toolbar">
        <div>
          <p className="eyebrow">Free resources</p>
          <h1>Leads</h1>
          <p>People who unlocked a free file, such as Lumen at /lumen.</p>
        </div>
        <div className="admin-stats">
          <span className="admin-stat active">
            <strong>{stats.total}</strong>
            <span>All</span>
          </span>
          <span className="admin-stat">
            <strong>{stats.optedIn}</strong>
            <span>Want updates</span>
          </span>
          <span className="admin-stat">
            <strong>{stats.emailed}</strong>
            <span>File emailed</span>
          </span>
        </div>
      </section>

      {!db || tableMissing ? (
        <section className="admin-empty card">
          <p className="eyebrow">Setup required</p>
          <h2>Add the leads table</h2>
          <p>
            Run <code>npx wrangler d1 migrations apply personal-website-contact --remote</code>{" "}
            to apply <code>migrations/0002_resource_leads.sql</code>. See{" "}
            <code>docs/lumen-unlock.md</code>.
          </p>
        </section>
      ) : leads.length === 0 ? (
        <section className="admin-empty card">
          <h2>No leads yet.</h2>
          <p>New sign-ups from /lumen will appear here.</p>
        </section>
      ) : (
        <>
          <p style={{ margin: "0 0 16px" }}>
            <a className="button button-light" href="/api/admin/leads/export">
              Download CSV
            </a>
          </p>
          <section className="admin-message-list">
            {leads.map((lead) => (
              <article className="admin-message card" key={lead.id}>
                <div className="admin-message-head">
                  <div>
                    <span className="message-status status-new">{lead.resource}</span>
                    <h2>{lead.name}</h2>
                    <p>
                      <a href={`mailto:${lead.email}`}>{lead.email}</a>
                      {lead.x_identity ? <> · {lead.x_identity}</> : null}
                    </p>
                  </div>
                  <time dateTime={lead.created_at}>{formatDate(lead.created_at)}</time>
                </div>
                <div className="admin-message-meta">
                  <span>
                    {lead.unsubscribed_at
                      ? "Unsubscribed"
                      : lead.marketing_opt_in
                        ? "Wants monthly updates"
                        : "File only"}
                  </span>
                  <span>{lead.file_emailed ? "File emailed" : "Shown on page only"}</span>
                  {lead.unlock_count > 1 ? <span>Unlocked {lead.unlock_count} times</span> : null}
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
