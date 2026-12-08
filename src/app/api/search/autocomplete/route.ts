import { NextRequest, NextResponse } from "next/server";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { ALL_CATEGORIES } from "@/lib/categories";
import { getAllBrands } from "@/lib/mock-data";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  if (!q || q.length < 2) {
    return NextResponse.json({ products: [], categories: [], brands: [] });
  }

  const managed = await getManagedProducts();
  const products = managed
    .filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.modelNumber?.toLowerCase().includes(q) ?? false)
    )
    .slice(0, 6)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      brand: p.brand,
      category: p.category,
    }));

  const categories = ALL_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q))
    .slice(0, 3)
    .map((c) => ({ slug: c.slug, name: c.name }));

  const brands = getAllBrands()
    .filter((b) => b.name.toLowerCase().includes(q))
    .slice(0, 3)
    .map((b) => ({ slug: b.slug, name: b.name }));

  return NextResponse.json({ products, categories, brands });
}
