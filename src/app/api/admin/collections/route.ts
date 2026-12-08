import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/adminGuard";
import { appendAuditLog, readCollections, writeCollections } from "@/lib/admin/catalogStore";

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const productSlugs = Array.isArray(body?.productSlugs)
    ? body.productSlugs.filter((s: unknown): s is string => typeof s === "string")
    : [];

  if (!title) {
    return NextResponse.json({ error: "Collection title is required" }, { status: 400 });
  }

  const cols = await readCollections();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const created = {
    id: `col-${Date.now()}`,
    slug,
    title,
    description,
    productSlugs,
    createdAt: new Date().toISOString(),
  };
  cols.unshift(created);
  await writeCollections(cols);

  await appendAuditLog({
    actor: session.email,
    action: "CREATE_COLLECTION",
    entity: "Collection",
    entityId: slug,
    detail: title,
  });

  return NextResponse.json({ ok: true, collection: created });
}
