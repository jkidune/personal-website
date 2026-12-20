import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getContactDb, type ResourceLead } from "@/lib/cloudflare-runtime";

export const dynamic = "force-dynamic";

// Quote every cell and neutralise spreadsheet formulas (=, +, -, @).
const cell = (value: unknown) => {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }
  const db = getContactDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const result = await db
    .prepare("SELECT * FROM resource_leads ORDER BY created_at DESC")
    .all<ResourceLead>();
  const rows = result.results ?? [];

  const header = [
    "resource",
    "name",
    "email",
    "x_identity",
    "wants_updates",
    "unsubscribed_at",
    "file_emailed",
    "unlock_count",
    "created_at",
  ];
  const lines = rows.map((lead) =>
    [
      lead.resource,
      lead.name,
      lead.email,
      lead.x_identity,
      lead.marketing_opt_in && !lead.unsubscribed_at ? "yes" : "no",
      lead.unsubscribed_at,
      lead.file_emailed ? "yes" : "no",
      lead.unlock_count,
      lead.created_at,
    ]
      .map(cell)
      .join(","),
  );

  return new Response([header.join(","), ...lines].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
