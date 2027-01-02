"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Banknote,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { EquipmentCard } from "@/components/equipment/equipment-card";
import { EquipmentCompareModal } from "@/components/equipment/equipment-compare-modal";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { EQUIPMENT_CATEGORIES } from "@/data/mock-data";
import { formatBDT } from "@/lib/currency";
import type { PaginationMeta } from "@/lib/api-config";
import { useAppStore } from "@/providers/app-store-provider";
import type {
  CategoryMeta,
  Equipment,
  EquipmentCategory,
  RentalType,
} from "@/types";

export type SortOption = "recent" | "price_asc" | "price_desc" | "rating_desc";

export interface CatalogFilterState {
  search: string;
  categories: string[];
  locations: string[];
  rentalTypes: string[];
  availabilities: string[];
  conditions: string[];
  minPrice: string;
  maxPrice: string;
  sort: SortOption;
  page: number;
}

interface EquipmentCatalogViewProps {
  items: Equipment[];
  pagination: PaginationMeta;
  categories: CategoryMeta[];
  initialFilters: CatalogFilterState;
  apiError?: string;
}

const MAX_CATALOG_PRICE = 250000;

const RENTAL_TABS: { id: "All" | RentalType; label: string }[] = [
  { id: "All", label: "All Rentals" },
  { id: "Daily", label: "Daily" },
  { id: "Weekly", label: "Weekly" },
  { id: "Monthly", label: "Monthly" },
];

const LOCATION_HUBS = [
  "Dhaka",
  "Gazipur",
  "Chattogram",
  "Narayanganj",
  "Purbachal",
  "Bogura",
  "Rajshahi",
];

const CONDITION_OPTIONS: Equipment["condition"][] = [
  "Like New",
  "Excellent",
  "Good",
  "Heavy-Duty Ready",
];

const AVAILABILITY_OPTIONS: Equipment["availability"][] = [
  "Available",
  "Limited",
];

function RentoraCheckbox({
  checked,
  label,
  count,
  onChange,
}: {
  checked: boolean;
  label: string;
  count?: number;
  onChange: () => void;
}) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-2 py-1 text-xs select-none">
      <span className="flex items-center gap-2.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          onClick={onChange}
          className={cn(
            "flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-all",
            checked
              ? "border-[#301078] bg-[#301078] text-[#A7F000] dark:border-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
              : "border-input bg-background group-hover:border-[#301078]/60 dark:group-hover:border-[#A7F000]/60"
          )}
        >
          {checked && <Check className="size-3 stroke-[3]" />}
        </button>
        <span
          onClick={onChange}
          className={cn(
            "transition-colors",
            checked
              ? "font-semibold text-foreground"
              : "text-muted-foreground group-hover:text-foreground"
          )}
        >
          {label}
        </span>
      </span>
      {typeof count === "number" && (
        <span className="text-[11px] text-muted-foreground/80 tabular-nums">
          {count}
        </span>
      )}
    </label>
  );
}

function buildQueryString(next: CatalogFilterState): string {
  const params = new URLSearchParams();
  if (next.search.trim()) params.set("search", next.search.trim());
  if (next.categories.length > 0) params.set("category", next.categories.join(","));
  if (next.locations.length > 0) params.set("location", next.locations.join(","));
  if (next.rentalTypes.length > 0) {
    params.set("rentalType", next.rentalTypes.join(","));
  }
  if (next.availabilities.length > 0) {
    params.set("availability", next.availabilities.join(","));
  }
  if (next.conditions.length > 0) {
    params.set("condition", next.conditions.join(","));
  }
  if (next.minPrice.trim()) params.set("minPrice", next.minPrice.trim());
  if (
    next.maxPrice.trim() &&
    Number(next.maxPrice) > 0 &&
    Number(next.maxPrice) < MAX_CATALOG_PRICE
  ) {
    params.set("maxPrice", next.maxPrice.trim());
  }
  if (next.sort !== "recent") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  return params.toString();
}

export function EquipmentCatalogView({
  items,
  pagination,
  categories,
  initialFilters,
  apiError,
}: EquipmentCatalogViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const { isAuthenticated } = useAppStore();
  const [isPending, startTransition] = React.useTransition();
  const resultsTopRef = React.useRef<HTMLDivElement>(null);

  // Controlled text inputs synced to URL on debounce / submit
  const [searchInput, setSearchInput] = React.useState(initialFilters.search);
  const [minPriceDraft, setMinPriceDraft] = React.useState(initialFilters.minPrice);
  const [maxPriceDraft, setMaxPriceDraft] = React.useState<number>(() => {
    const parsed = Number(initialFilters.maxPrice || MAX_CATALOG_PRICE);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.min(parsed, MAX_CATALOG_PRICE)
      : MAX_CATALOG_PRICE;
  });
  const [locationSearch, setLocationSearch] = React.useState("");
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [comparedItems, setComparedItems] = React.useState<Equipment[]>([]);
  const [compareDialogOpen, setCompareDialogOpen] = React.useState(false);

  const navigateFilters = React.useCallback(
    (patch: Partial<CatalogFilterState>, resetPage = true) => {
      const merged: CatalogFilterState = {
        ...initialFilters,
        ...patch,
        page: resetPage ? 1 : patch.page ?? initialFilters.page,
      };
      const qs = buildQueryString(merged);
      startTransition(() => {
        router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [initialFilters, pathname, router]
  );

  // Debounced server-side search trigger as user types
  const searchDebounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleSearchInputChange = (value: string) => {
    setSearchInput(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      navigateFilters({ search: value }, true);
    }, 350);
  };

  React.useEffect(() => {
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, []);

  const toggleMulti = (
    key: "categories" | "locations" | "rentalTypes" | "availabilities" | "conditions",
    value: string
  ) => {
    const current = initialFilters[key];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    navigateFilters({ [key]: next } as Partial<CatalogFilterState>, true);
  };

  const resetAllFilters = () => {
    setSearchInput("");
    setLocationSearch("");
    setMinPriceDraft("");
    setMaxPriceDraft(MAX_CATALOG_PRICE);
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    navigateFilters({ search: searchInput }, true);
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleApplyPriceRange = () => {
    navigateFilters(
      {
        minPrice: minPriceDraft.trim(),
        maxPrice:
          maxPriceDraft < MAX_CATALOG_PRICE ? String(maxPriceDraft) : "",
      },
      true
    );
    setMobileFiltersOpen(false);
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleToggleCompare = (equipmentId: string) => {
    setComparedItems((prev) => {
      if (prev.some((eq) => eq.id === equipmentId)) {
        return prev.filter((eq) => eq.id !== equipmentId);
      }
      if (prev.length >= 3) {
        toast.info("You can compare up to 3 equipment listings at a time.");
        return prev;
      }
      const match = items.find((eq) => eq.id === equipmentId);
      return match ? [...prev, match] : prev;
    });
  };

  const handleCompareNavigate = (id: string) => {
    setCompareDialogOpen(false);
    if (!isAuthenticated) {
      toast.info("Sign in to inspect full specifications and reserve.");
      router.push(`/login?redirect=${encodeURIComponent(`/equipment/${id}`)}`);
      return;
    }
    router.push(`/equipment/${id}`);
  };

  const activeHeroTab: "All" | RentalType =
    initialFilters.rentalTypes.length === 1
      ? (initialFilters.rentalTypes[0] as RentalType)
      : "All";

  const activeFilterCount =
    initialFilters.categories.length +
    initialFilters.locations.length +
    initialFilters.rentalTypes.length +
    initialFilters.availabilities.length +
    initialFilters.conditions.length +
    (initialFilters.search.trim() ? 1 : 0) +
    (initialFilters.minPrice.trim() ? 1 : 0) +
    (initialFilters.maxPrice.trim() ? 1 : 0);

  const categoryCountMap = React.useMemo(() => {
    const map = new Map<string, number>();
    categories.forEach((c) => map.set(c.name, c.count));
    return map;
  }, [categories]);

  const visibleLocations = LOCATION_HUBS.filter((hub) =>
    hub.toLowerCase().includes(locationSearch.trim().toLowerCase())
  );

  const compareIdSet = new Set(comparedItems.map((i) => i.id));
  const safePage = pagination.page;
  const totalPages = pagination.totalPages;
  const startIdx =
    pagination.total === 0 ? 0 : (safePage - 1) * pagination.limit + 1;
  const endIdx = Math.min(safePage * pagination.limit, pagination.total);

  const sidebarFiltersContent = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-border pb-3.5">
          <h2 className="font-heading text-base font-extrabold text-foreground">
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-2 inline-flex size-5 items-center justify-center rounded-full bg-[#A7F000] text-[10px] font-bold text-[#17113B]">
                {activeFilterCount}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={resetAllFilters}
            className="cursor-pointer text-xs font-semibold text-[#301078] transition-colors hover:underline dark:text-[#A7F000]"
          >
            Clear All
          </button>
        </div>

        {/* 1. Location Filter */}
        <div className="border-b border-border py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <MapPin className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Location</span>
          </div>
          <div className="relative mt-2.5">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              placeholder="Search location..."
              className="h-8.5 w-full rounded-lg border border-border bg-background pr-2.5 pl-8 text-xs outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
            />
          </div>
          <div className="mt-2.5 space-y-0.5">
            {visibleLocations.map((hub) => (
              <RentoraCheckbox
                key={hub}
                label={hub}
                checked={initialFilters.locations.includes(hub)}
                onChange={() => toggleMulti("locations", hub)}
              />
            ))}
          </div>
        </div>

        {/* 2. Equipment Category Filter */}
        <div className="border-b border-border py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <Layers className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Equipment Category</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {EQUIPMENT_CATEGORIES.map((category: EquipmentCategory) => (
              <RentoraCheckbox
                key={category}
                label={category}
                count={categoryCountMap.get(category)}
                checked={initialFilters.categories.includes(category)}
                onChange={() => toggleMulti("categories", category)}
              />
            ))}
          </div>
        </div>

        {/* 3. Price Range Slider & Inputs */}
        <div className="border-b border-border py-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold text-foreground">
              <Banknote className="size-4 text-[#301078] dark:text-[#A7F000]" />
              <span>Price Range (BDT)</span>
            </span>
            <span className="text-xs font-bold text-[#301078] tabular-nums dark:text-[#A7F000]">
              {maxPriceDraft >= MAX_CATALOG_PRICE
                ? "Any"
                : `≤ ${formatBDT(maxPriceDraft)}`}
            </span>
          </div>

          <div className="mt-3">
            <input
              type="range"
              min={1000}
              max={MAX_CATALOG_PRICE}
              step={1000}
              value={maxPriceDraft}
              aria-label="Maximum rental price in BDT"
              onChange={(e) => setMaxPriceDraft(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#301078]/15 accent-[#301078] dark:bg-white/15 dark:accent-[#A7F000]"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
              <span>৳1,000</span>
              <span>৳250,000+</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minPriceDraft}
              onChange={(e) => setMinPriceDraft(e.target.value)}
              placeholder="Min ৳"
              aria-label="Minimum rental price in BDT"
              className="h-8.5 w-full rounded-lg border border-border bg-background px-2.5 text-xs outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
            />
            <input
              type="number"
              min={1000}
              max={MAX_CATALOG_PRICE}
              value={maxPriceDraft < MAX_CATALOG_PRICE ? maxPriceDraft : ""}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMaxPriceDraft(
                  e.target.value && v > 0
                    ? Math.min(v, MAX_CATALOG_PRICE)
                    : MAX_CATALOG_PRICE
                );
              }}
              placeholder="Max ৳"
              aria-label="Maximum price input in BDT"
              className="h-8.5 w-full rounded-lg border border-border bg-background px-2.5 text-xs outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
            />
          </div>
        </div>

        {/* 4. Rental Type Filter */}
        <div className="border-b border-border py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <CalendarRange className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Rental Type</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {(["Daily", "Weekly", "Monthly"] as RentalType[]).map((rt) => (
              <RentoraCheckbox
                key={rt}
                label={`${rt} Hire`}
                checked={initialFilters.rentalTypes.includes(rt)}
                onChange={() => toggleMulti("rentalTypes", rt)}
              />
            ))}
          </div>
        </div>

        {/* 5. Availability Filter */}
        <div className="border-b border-border py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <CheckCircle2 className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Availability</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {AVAILABILITY_OPTIONS.map((status) => (
              <RentoraCheckbox
                key={status}
                label={status === "Available" ? "Available Now" : "Limited Stock"}
                checked={initialFilters.availabilities.includes(status)}
                onChange={() => toggleMulti("availabilities", status)}
              />
            ))}
          </div>
        </div>

        {/* 6. Equipment Condition Filter */}
        <div className="py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <ShieldCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Condition</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {CONDITION_OPTIONS.map((condition) => (
              <RentoraCheckbox
                key={condition}
                label={condition}
                checked={initialFilters.conditions.includes(condition)}
                onChange={() => toggleMulti("conditions", condition)}
              />
            ))}
          </div>
        </div>

        {/* Apply Price & Filters CTA */}
        <Button
          type="button"
          variant="purple"
          size="default"
          disabled={isPending}
          onClick={handleApplyPriceRange}
          className="mt-2 w-full rounded-xl dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <SlidersHorizontal className="size-4" />
          )}
          Apply Price &amp; Filters
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F8] pb-20 dark:bg-[#0E0A21]">
      {/* Hero Banner with Floating Tabbed Search Bar */}
      <section className="relative overflow-hidden bg-[#17113B] pt-10 pb-10 text-white sm:pt-12 sm:pb-12">
        <div className="absolute inset-0">
          <Image
            src="/images/categories/construction.jpg"
            alt="Rentora verified equipment fleet catalog"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#17113B] via-[#301078]/92 to-[#17113B]/80" />
        </div>

        <div className="rentora-container relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-white/70"
          >
            <Link href="/" className="transition-colors hover:text-[#A7F000]">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#A7F000]">All Equipment</span>
          </nav>

          <div className="mt-3 max-w-2xl">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
              Find Verified Gear for{" "}
              <span className="text-[#A7F000]">Every Job</span>
            </h1>
            <p className="mt-2 text-sm text-white/80 sm:text-base">
              Server-powered search, live category filters, and transparent BDT
              rental rates across Rentora&apos;s verified fleet.
            </p>
          </div>

          <form onSubmit={handleHeroSearchSubmit} className="mt-7">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-t-2xl bg-white/95 px-2.5 pt-2.5 pb-2 shadow-xs dark:bg-[#17113B]">
              {RENTAL_TABS.map((tab) => {
                const isActive = activeHeroTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      navigateFilters(
                        { rentalTypes: tab.id === "All" ? [] : [tab.id] },
                        true
                      )
                    }
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm",
                      isActive
                        ? "bg-[#301078] text-white shadow-xs dark:bg-[#A7F000] dark:text-[#17113B]"
                        : "text-[#17113B]/75 hover:bg-[#301078]/8 hover:text-[#301078] dark:text-white/75 dark:hover:bg-white/10"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 rounded-b-2xl rounded-tr-2xl border border-white/15 bg-white p-3 text-[#17113B] shadow-2xl md:grid-cols-12 md:items-center dark:bg-[#17113B] dark:text-white">
              <div className="relative md:col-span-4">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#301078] dark:text-[#A7F000]" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  placeholder="Search by equipment name, location, or brand..."
                  aria-label="Search equipment by name, location, or brand"
                  className="h-11 w-full rounded-xl border border-border bg-[#F5F5F8] pr-8 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#301078] focus:bg-card dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      navigateFilters({ search: "" }, true);
                    }}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter by equipment category"
                  value={
                    initialFilters.categories.length === 1
                      ? initialFilters.categories[0]
                      : "All"
                  }
                  onChange={(e) =>
                    navigateFilters(
                      {
                        categories:
                          e.target.value === "All" ? [] : [e.target.value],
                      },
                      true
                    )
                  }
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-[#F5F5F8] px-3 text-sm font-medium text-foreground outline-none focus:border-[#301078] dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                >
                  <option value="All">Equipment Category</option>
                  {EQUIPMENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Filter by price range"
                  value={
                    initialFilters.maxPrice === "10000" ||
                    initialFilters.maxPrice === "25000" ||
                    initialFilters.maxPrice === "75000"
                      ? initialFilters.maxPrice
                      : "any"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setMinPriceDraft("");
                    setMaxPriceDraft(
                      val === "any" ? MAX_CATALOG_PRICE : Number(val)
                    );
                    navigateFilters(
                      { minPrice: "", maxPrice: val === "any" ? "" : val },
                      true
                    );
                  }}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-[#F5F5F8] px-3 text-sm font-medium text-foreground outline-none focus:border-[#301078] dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                >
                  <option value="any">Price Range</option>
                  <option value="10000">Up to ৳10,000</option>
                  <option value="25000">Up to ৳25,000</option>
                  <option value="75000">Up to ৳75,000</option>
                </select>
              </div>

              <div className="md:col-span-1">
                <select
                  aria-label="Filter by availability"
                  value={
                    initialFilters.availabilities.length === 1
                      ? initialFilters.availabilities[0]
                      : "All"
                  }
                  onChange={(e) =>
                    navigateFilters(
                      {
                        availabilities:
                          e.target.value === "All" ? [] : [e.target.value],
                      },
                      true
                    )
                  }
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-[#F5F5F8] px-2.5 text-sm font-medium text-foreground outline-none focus:border-[#301078] dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                >
                  <option value="All">Status</option>
                  <option value="Available">Available</option>
                  <option value="Limited">Limited</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <Button
                  type="submit"
                  variant="lime"
                  size="lg"
                  disabled={isPending}
                  className="h-11 w-full rounded-xl text-sm font-bold"
                >
                  {isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Search className="size-4" />
                  )}
                  Search
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <section ref={resultsTopRef} className="rentora-container mt-8">
        {apiError && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-3.5 text-sm text-destructive">
            <AlertTriangle className="size-4.5 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[276px_1fr]">
          <aside
            aria-label="Equipment catalog filters"
            className="hidden lg:sticky lg:top-21 lg:block"
          >
            {sidebarFiltersContent}
          </aside>

          <div className={cn("min-w-0 transition-opacity", isPending && "opacity-65")}>
            {/* Results Summary, Mobile Trigger, Sort & Grid/List Switch */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-xs sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <Sheet
                  open={mobileFiltersOpen}
                  onOpenChange={setMobileFiltersOpen}
                >
                  <SheetTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline-purple"
                        size="sm"
                        className="rounded-xl lg:hidden"
                      />
                    }
                  >
                    <SlidersHorizontal className="size-3.5" />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="ml-0.5 flex size-4.5 items-center justify-center rounded-full bg-[#A7F000] text-[10px] font-bold text-[#17113B]">
                        {activeFilterCount}
                      </span>
                    )}
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="w-[310px] overflow-y-auto p-4 sm:w-[340px]"
                  >
                    <SheetHeader className="mb-3 p-0 text-left">
                      <SheetTitle className="font-heading text-base font-extrabold uppercase">
                        Filter Rentora Fleet
                      </SheetTitle>
                      <SheetDescription className="text-xs">
                        Narrow listings by city, category, price, and availability.
                      </SheetDescription>
                    </SheetHeader>
                    {sidebarFiltersContent}
                  </SheetContent>
                </Sheet>

                <p className="text-xs text-muted-foreground tabular-nums sm:text-sm">
                  Showing{" "}
                  <strong className="font-bold text-foreground">
                    {startIdx}–{endIdx}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-bold text-foreground">
                    {pagination.total}
                  </strong>{" "}
                  equipment listings
                  {isPending && (
                    <Loader2 className="ml-2 inline size-3.5 animate-spin text-[#301078] dark:text-[#A7F000]" />
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center rounded-xl border border-border bg-background px-3 py-1.5 text-xs">
                  <label
                    htmlFor="catalog-sort-select"
                    className="mr-1.5 text-muted-foreground"
                  >
                    Sort by:
                  </label>
                  <select
                    id="catalog-sort-select"
                    value={initialFilters.sort}
                    onChange={(e) =>
                      navigateFilters(
                        { sort: e.target.value as SortOption },
                        true
                      )
                    }
                    className="cursor-pointer bg-transparent font-bold text-foreground outline-none"
                  >
                    <option value="recent">Recently Added</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating_desc">Highest Rated</option>
                  </select>
                </div>

                <div className="hidden items-center rounded-xl border border-border bg-background p-0.5 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="3-column grid view"
                    className={cn(
                      "flex size-7.5 cursor-pointer items-center justify-center rounded-lg transition-colors",
                      viewMode === "grid"
                        ? "bg-[#301078] text-[#A7F000]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <LayoutGrid className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={cn(
                      "flex size-7.5 cursor-pointer items-center justify-center rounded-lg transition-colors",
                      viewMode === "list"
                        ? "bg-[#301078] text-[#A7F000]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <List className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterCount > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {initialFilters.search && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    &ldquo;{initialFilters.search}&rdquo;
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        navigateFilters({ search: "" }, true);
                      }}
                      aria-label="Clear search"
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                )}
                {initialFilters.categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {cat}
                    <button
                      type="button"
                      onClick={() => toggleMulti("categories", cat)}
                      aria-label={`Remove ${cat}`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {initialFilters.locations.map((loc) => (
                  <span
                    key={loc}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {loc}
                    <button
                      type="button"
                      onClick={() => toggleMulti("locations", loc)}
                      aria-label={`Remove ${loc}`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {initialFilters.rentalTypes.map((rt) => (
                  <span
                    key={rt}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {rt} Hire
                    <button
                      type="button"
                      onClick={() => toggleMulti("rentalTypes", rt)}
                      aria-label={`Remove ${rt} hire`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {initialFilters.availabilities.map((av) => (
                  <span
                    key={av}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {av === "Available" ? "Available Now" : "Limited Stock"}
                    <button
                      type="button"
                      onClick={() => toggleMulti("availabilities", av)}
                      aria-label={`Remove ${av}`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {initialFilters.conditions.map((cond) => (
                  <span
                    key={cond}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {cond}
                    <button
                      type="button"
                      onClick={() => toggleMulti("conditions", cond)}
                      aria-label={`Remove ${cond}`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {initialFilters.minPrice && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    Min {formatBDT(Number(initialFilters.minPrice) || 0)}
                    <button
                      type="button"
                      onClick={() => {
                        setMinPriceDraft("");
                        navigateFilters({ minPrice: "" }, true);
                      }}
                      aria-label="Clear minimum price"
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                )}
                {initialFilters.maxPrice && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    Max {formatBDT(Number(initialFilters.maxPrice) || 0)}
                    <button
                      type="button"
                      onClick={() => {
                        setMaxPriceDraft(MAX_CATALOG_PRICE);
                        navigateFilters({ maxPrice: "" }, true);
                      }}
                      aria-label="Clear max price"
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:border-[#301078] hover:text-foreground"
                >
                  <RotateCcw className="size-3" />
                  Clear all
                </button>
              </div>
            )}

            {/* Equipment 3-Column Equal-Height Grid or List */}
            {items.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  <Search className="size-7" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold text-foreground">
                  No matching equipment found
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                  Try widening your price range, clearing a location filter, or
                  searching another equipment category.
                </p>
                <Button
                  type="button"
                  variant="lime"
                  size="lg"
                  onClick={resetAllFilters}
                  className="mt-6 rounded-xl"
                >
                  <RotateCcw className="size-4" />
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <div
                className={cn(
                  "mt-5",
                  viewMode === "grid"
                    ? "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-5"
                )}
              >
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    className="h-full"
                  >
                    <EquipmentCard
                      item={item}
                      layout={viewMode}
                      isCompared={compareIdSet.has(item.id)}
                      onToggleCompare={handleToggleCompare}
                    />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Server-Driven Numbered Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Equipment catalog pagination"
                className="mt-10 flex items-center justify-center gap-2"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage || isPending}
                  onClick={() => {
                    navigateFilters({ page: Math.max(1, safePage - 1) }, false);
                    resultsTopRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="rounded-xl"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        disabled={isPending}
                        aria-current={pageNum === safePage ? "page" : undefined}
                        onClick={() => {
                          navigateFilters({ page: pageNum }, false);
                          resultsTopRef.current?.scrollIntoView({
                            behavior: "smooth",
                          });
                        }}
                        className={cn(
                          "flex size-9 cursor-pointer items-center justify-center rounded-xl text-xs font-bold tabular-nums transition-all",
                          pageNum === safePage
                            ? "bg-[#301078] text-[#A7F000] shadow-xs dark:bg-[#A7F000] dark:text-[#17113B]"
                            : "border border-border bg-card text-foreground hover:border-[#301078]/40"
                        )}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage || isPending}
                  onClick={() => {
                    navigateFilters(
                      { page: Math.min(totalPages, safePage + 1) },
                      false
                    );
                    resultsTopRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="rounded-xl"
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </nav>
            )}
          </div>
        </div>
      </section>

      {/* Floating Side-by-Side Equipment Compare Tray */}
      {comparedItems.length > 0 && (
        <div className="fixed right-4 bottom-4 z-40">
          <div className="flex items-center gap-3 rounded-2xl border border-[#A7F000]/40 bg-[#17113B] px-4 py-3 text-white shadow-2xl">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#A7F000] text-[#17113B]">
                <Scale className="size-4" />
              </span>
              <div>
                <p className="font-heading text-xs font-bold">
                  Compare Equipment ({comparedItems.length}/3)
                </p>
                <p className="text-[10px] text-white/65">
                  Side-by-side rates &amp; specs
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="lime"
              size="sm"
              onClick={() => setCompareDialogOpen(true)}
              className="rounded-lg"
            >
              Compare
            </Button>
            <button
              type="button"
              onClick={() => setComparedItems([])}
              aria-label="Clear compare list"
              className="cursor-pointer rounded-md p-1 text-white/65 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      <EquipmentCompareModal
        open={compareDialogOpen}
        onOpenChange={setCompareDialogOpen}
        items={comparedItems}
        onRemove={handleToggleCompare}
        onClearAll={() => {
          setComparedItems([]);
          setCompareDialogOpen(false);
        }}
        onViewDetails={handleCompareNavigate}
      />
    </div>
  );
}
