import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import {
  EquipmentCatalogView,
  type CatalogFilterState,
} from "@/components/equipment/equipment-catalog-view";
import { fetchCategories, fetchEquipmentList } from "@/lib/api-server";

export const metadata: Metadata = {
  title: "All Equipment Catalog",
  description:
    "Browse verified construction, photography, vehicle, agricultural, electronics, and event equipment available for daily, weekly, or monthly rental on Rentora.",
};

const ITEMS_PER_PAGE = 6;

function readParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  if (Array.isArray(val)) return val[0] ?? "";
  return typeof val === "string" ? val : "";
}

function CatalogFallback() {
  return (
    <div className="rentora-container py-12">
      <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-96 animate-pulse rounded-2xl border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

async function EquipmentCatalogServer({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;

  const search = readParam(raw, "search").trim();
  const category = readParam(raw, "category").trim();
  const location = readParam(raw, "location").trim();
  const rentalType = readParam(raw, "rentalType").trim();
  const availability = readParam(raw, "availability").trim();
  const condition = readParam(raw, "condition").trim();
  const minPrice = readParam(raw, "minPrice").trim();
  const maxPrice = readParam(raw, "maxPrice").trim();
  const sortRaw = readParam(raw, "sort").trim();
  const sort =
    sortRaw === "price_asc" ||
    sortRaw === "price_desc" ||
    sortRaw === "rating_desc" ||
    sortRaw === "recent"
      ? sortRaw
      : "recent";
  const parsedPage = Number(readParam(raw, "page") || "1");
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  const [catalogRes, categories] = await Promise.all([
    fetchEquipmentList({
      search: search || undefined,
      category: category || undefined,
      location: location || undefined,
      rentalType: rentalType || undefined,
      availability: availability || undefined,
      condition: condition || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sort,
      page,
      limit: ITEMS_PER_PAGE,
    }),
    fetchCategories(),
  ]);

  const initialFilters: CatalogFilterState = {
    search,
    categories: category ? category.split(",").filter(Boolean) : [],
    locations: location ? location.split(",").filter(Boolean) : [],
    rentalTypes: rentalType ? rentalType.split(",").filter(Boolean) : [],
    availabilities: availability ? availability.split(",").filter(Boolean) : [],
    conditions: condition ? condition.split(",").filter(Boolean) : [],
    minPrice,
    maxPrice,
    sort,
    page,
  };

  return (
    <EquipmentCatalogView
      items={catalogRes.items}
      pagination={catalogRes.pagination}
      categories={categories}
      initialFilters={initialFilters}
      apiError={catalogRes.error}
    />
  );
}

export default function AllEquipmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<CatalogFallback />}>
        <EquipmentCatalogServer searchParams={searchParams} />
      </Suspense>
    </PublicShell>
  );
}
