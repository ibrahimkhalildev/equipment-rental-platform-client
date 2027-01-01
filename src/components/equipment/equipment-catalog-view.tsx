"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  Bell,
  Bookmark,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { EquipmentCard } from "@/components/equipment/equipment-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment, EquipmentCategory, RentalType } from "@/types";

type SortOption = "recent" | "price_asc" | "price_desc" | "rating_desc";

const ITEMS_PER_PAGE = 6;
const MAX_CATALOG_PRICE = 250000;
const SAVED_SEARCHES_KEY = "rentora_saved_searches_v1";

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

interface SavedSearchItem {
  id: string;
  label: string;
  query: string;
}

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

export function EquipmentCatalogView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { equipment, isAuthenticated } = useAppStore();
  const resultsTopRef = React.useRef<HTMLDivElement>(null);

  // Initialize from URL query params (preserves homepage category links & reload state)
  const [searchQuery, setSearchQuery] = React.useState(
    () => searchParams.get("search") ?? ""
  );
  const [locationSearch, setLocationSearch] = React.useState("");
  const [selectedLocations, setSelectedLocations] = React.useState<string[]>(() => {
    const loc = searchParams.get("location");
    return loc ? loc.split(",").filter(Boolean) : [];
  });
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(
    () => {
      const cat = searchParams.get("category");
      return cat ? cat.split(",").filter(Boolean) : [];
    }
  );
  const [selectedRentalTypes, setSelectedRentalTypes] = React.useState<string[]>(
    () => {
      const rt = searchParams.get("rentalType");
      return rt ? rt.split(",").filter(Boolean) : [];
    }
  );
  const [selectedAvailabilities, setSelectedAvailabilities] = React.useState<
    string[]
  >(() => {
    const av = searchParams.get("availability");
    return av ? av.split(",").filter(Boolean) : [];
  });
  const [selectedConditions, setSelectedConditions] = React.useState<string[]>(
    () => {
      const cond = searchParams.get("condition");
      return cond ? cond.split(",").filter(Boolean) : [];
    }
  );
  const [maxPriceSlider, setMaxPriceSlider] = React.useState<number>(() => {
    const parsed = Number(searchParams.get("maxPrice") ?? MAX_CATALOG_PRICE);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.min(parsed, MAX_CATALOG_PRICE)
      : MAX_CATALOG_PRICE;
  });
  const [minPriceInput, setMinPriceInput] = React.useState<string>(
    () => searchParams.get("minPrice") ?? ""
  );
  const [sortBy, setSortBy] = React.useState<SortOption>(() => {
    const param = searchParams.get("sort");
    if (
      param === "price_asc" ||
      param === "price_desc" ||
      param === "rating_desc" ||
      param === "recent"
    ) {
      return param;
    }
    return "recent";
  });
  const [currentPage, setCurrentPage] = React.useState<number>(() => {
    const parsed = Number(searchParams.get("page") ?? "1");
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  });
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [compareIds, setCompareIds] = React.useState<string[]>([]);
  const [compareDialogOpen, setCompareDialogOpen] = React.useState(false);
  const [savedSearches, setSavedSearches] = React.useState<SavedSearchItem[]>(
    []
  );

  // Active top tab reflects single rental type or All
  const activeHeroTab: "All" | RentalType =
    selectedRentalTypes.length === 1
      ? (selectedRentalTypes[0] as RentalType)
      : "All";

  // Sync URL query params for reload-safe shareable filter URLs
  React.useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedCategories.length > 0)
      params.set("category", selectedCategories.join(","));
    if (selectedLocations.length > 0)
      params.set("location", selectedLocations.join(","));
    if (selectedRentalTypes.length > 0)
      params.set("rentalType", selectedRentalTypes.join(","));
    if (selectedAvailabilities.length > 0)
      params.set("availability", selectedAvailabilities.join(","));
    if (selectedConditions.length > 0)
      params.set("condition", selectedConditions.join(","));
    if (minPriceInput.trim()) params.set("minPrice", minPriceInput.trim());
    if (maxPriceSlider < MAX_CATALOG_PRICE)
      params.set("maxPrice", String(maxPriceSlider));
    if (sortBy !== "recent") params.set("sort", sortBy);
    if (currentPage > 1) params.set("page", String(currentPage));

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [
    searchQuery,
    selectedCategories,
    selectedLocations,
    selectedRentalTypes,
    selectedAvailabilities,
    selectedConditions,
    minPriceInput,
    maxPriceSlider,
    sortBy,
    currentPage,
    pathname,
    router,
  ]);

  // Only Approved listings appear in the public marketplace
  const approvedEquipment = React.useMemo(
    () => equipment.filter((item) => item.status === "Approved"),
    [equipment]
  );

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
    setCurrentPage(1);
  };

  // Filtered + Sorted results (mirrors server-side query contract)
  const filteredEquipment = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minPriceInput.trim() ? Number(minPriceInput) : 0;

    const list = approvedEquipment.filter((item) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(item.category)
      ) {
        return false;
      }
      if (
        selectedRentalTypes.length > 0 &&
        !selectedRentalTypes.includes(item.rentalType)
      ) {
        return false;
      }
      if (
        selectedAvailabilities.length > 0 &&
        !selectedAvailabilities.includes(item.availability)
      ) {
        return false;
      }
      if (
        selectedConditions.length > 0 &&
        !selectedConditions.includes(item.condition)
      ) {
        return false;
      }
      if (selectedLocations.length > 0) {
        const lowerLoc = item.location.toLowerCase();
        const matchesAny = selectedLocations.some((hub) =>
          lowerLoc.includes(hub.toLowerCase())
        );
        if (!matchesAny) return false;
      }
      if (!Number.isNaN(min) && item.rentalPrice < min) {
        return false;
      }
      if (
        maxPriceSlider < MAX_CATALOG_PRICE &&
        item.rentalPrice > maxPriceSlider
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.name} ${item.location} ${item.category} ${item.brand} ${item.model} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => a.rentalPrice - b.rentalPrice);
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => b.rentalPrice - a.rentalPrice);
    } else if (sortBy === "rating_desc") {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return sorted;
  }, [
    approvedEquipment,
    searchQuery,
    selectedCategories,
    selectedRentalTypes,
    selectedAvailabilities,
    selectedConditions,
    selectedLocations,
    minPriceInput,
    maxPriceSlider,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEquipment.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredEquipment.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const activeFilterCount =
    selectedCategories.length +
    selectedLocations.length +
    selectedRentalTypes.length +
    selectedAvailabilities.length +
    selectedConditions.length +
    (searchQuery.trim() ? 1 : 0) +
    (minPriceInput.trim() ? 1 : 0) +
    (maxPriceSlider < MAX_CATALOG_PRICE ? 1 : 0);

  const resetAllFilters = () => {
    setSearchQuery("");
    setLocationSearch("");
    setSelectedLocations([]);
    setSelectedCategories([]);
    setSelectedRentalTypes([]);
    setSelectedAvailabilities([]);
    setSelectedConditions([]);
    setMinPriceInput("");
    setMaxPriceSlider(MAX_CATALOG_PRICE);
    setSortBy("recent");
    setCurrentPage(1);
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleApplySidebarFilters = () => {
    setMobileFiltersOpen(false);
    setCurrentPage(1);
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast.success(`Updated results: ${filteredEquipment.length} equipment match`);
  };

  const handleSaveSearch = () => {
    const labelParts: string[] = [];
    if (selectedCategories.length === 1) labelParts.push(selectedCategories[0]);
    if (selectedLocations.length > 0)
      labelParts.push(selectedLocations.slice(0, 2).join(", "));
    if (searchQuery.trim()) labelParts.push(`"${searchQuery.trim()}"`);
    if (maxPriceSlider < MAX_CATALOG_PRICE)
      labelParts.push(`≤ ${formatBDT(maxPriceSlider)}`);

    const label =
      labelParts.length > 0 ? labelParts.join(" • ") : "All Verified Fleet";
    const entry: SavedSearchItem = {
      id: `sv-${Date.now()}`,
      label,
      query: window.location.search,
    };
    setSavedSearches((prev) => {
      const next = [entry, ...prev].slice(0, 3);
      try {
        window.localStorage.setItem(SAVED_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    toast.success(`Saved search: ${label}`);
  };

  const handleToggleCompare = (equipmentId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(equipmentId)) {
        return prev.filter((id) => id !== equipmentId);
      }
      if (prev.length >= 3) {
        toast.info("You can compare up to 3 equipment listings at a time.");
        return prev;
      }
      return [...prev, equipmentId];
    });
  };

  const comparedItems = React.useMemo(
    () => approvedEquipment.filter((e) => compareIds.includes(e.id)),
    [approvedEquipment, compareIds]
  );

  const handleCompareNavigate = (id: string) => {
    setCompareDialogOpen(false);
    if (!isAuthenticated) {
      toast.info("Sign in to inspect full specifications and reserve.");
      router.push(`/login?redirect=${encodeURIComponent(`/equipment/${id}`)}`);
      return;
    }
    router.push(`/equipment/${id}`);
  };

  const visibleLocations = LOCATION_HUBS.filter((hub) =>
    hub.toLowerCase().includes(locationSearch.trim().toLowerCase())
  );

  // Reusable Sidebar Filter Content (Desktop Sticky + Mobile Sheet Drawer)
  const sidebarFiltersContent = (
    <div className="space-y-5">
      {/* Main Filters Card */}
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
            {visibleLocations.map((hub) => {
              const count = approvedEquipment.filter((e) =>
                e.location.toLowerCase().includes(hub.toLowerCase())
              ).length;
              return (
                <RentoraCheckbox
                  key={hub}
                  label={hub}
                  count={count}
                  checked={selectedLocations.includes(hub)}
                  onChange={() => toggleItem(setSelectedLocations, hub)}
                />
              );
            })}
          </div>
        </div>

        {/* 2. Equipment Category Filter */}
        <div className="border-b border-border py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <Layers className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Equipment Category</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {EQUIPMENT_CATEGORIES.map((category: EquipmentCategory) => {
              const count = approvedEquipment.filter(
                (e) => e.category === category
              ).length;
              return (
                <RentoraCheckbox
                  key={category}
                  label={category}
                  count={count}
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggleItem(setSelectedCategories, category)}
                />
              );
            })}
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
              {maxPriceSlider >= MAX_CATALOG_PRICE
                ? "Any"
                : `≤ ${formatBDT(maxPriceSlider)}`}
            </span>
          </div>

          <div className="mt-3">
            <input
              type="range"
              min={1000}
              max={MAX_CATALOG_PRICE}
              step={1000}
              value={maxPriceSlider}
              aria-label="Maximum rental price in BDT"
              onChange={(e) => {
                setMaxPriceSlider(Number(e.target.value));
                setCurrentPage(1);
              }}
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
              value={minPriceInput}
              onChange={(e) => {
                setMinPriceInput(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Min ৳"
              aria-label="Minimum rental price in BDT"
              className="h-8.5 w-full rounded-lg border border-border bg-background px-2.5 text-xs outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
            />
            <input
              type="number"
              min={1000}
              max={MAX_CATALOG_PRICE}
              value={maxPriceSlider < MAX_CATALOG_PRICE ? maxPriceSlider : ""}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMaxPriceSlider(
                  e.target.value && v > 0
                    ? Math.min(v, MAX_CATALOG_PRICE)
                    : MAX_CATALOG_PRICE
                );
                setCurrentPage(1);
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
            {(["Daily", "Weekly", "Monthly"] as RentalType[]).map((rt) => {
              const count = approvedEquipment.filter(
                (e) => e.rentalType === rt
              ).length;
              return (
                <RentoraCheckbox
                  key={rt}
                  label={`${rt} Hire`}
                  count={count}
                  checked={selectedRentalTypes.includes(rt)}
                  onChange={() => toggleItem(setSelectedRentalTypes, rt)}
                />
              );
            })}
          </div>
        </div>

        {/* 5. Availability Filter */}
        <div className="border-b border-border py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <CheckCircle2 className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Availability</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {AVAILABILITY_OPTIONS.map((status) => {
              const count = approvedEquipment.filter(
                (e) => e.availability === status
              ).length;
              return (
                <RentoraCheckbox
                  key={status}
                  label={status === "Available" ? "Available Now" : "Limited Stock"}
                  count={count}
                  checked={selectedAvailabilities.includes(status)}
                  onChange={() => toggleItem(setSelectedAvailabilities, status)}
                />
              );
            })}
          </div>
        </div>

        {/* 6. Equipment Condition Filter */}
        <div className="py-4">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <ShieldCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
            <span>Condition</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            {CONDITION_OPTIONS.map((condition) => {
              const count = approvedEquipment.filter(
                (e) => e.condition === condition
              ).length;
              return (
                <RentoraCheckbox
                  key={condition}
                  label={condition}
                  count={count}
                  checked={selectedConditions.includes(condition)}
                  onChange={() => toggleItem(setSelectedConditions, condition)}
                />
              );
            })}
          </div>
        </div>

        {/* Apply Filters CTA */}
        <Button
          type="button"
          variant="purple"
          size="default"
          onClick={handleApplySidebarFilters}
          className="mt-2 w-full rounded-xl dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
        >
          <SlidersHorizontal className="size-4" />
          Apply Filters ({filteredEquipment.length})
        </Button>
      </div>

      {/* Save Your Search Card (Reference Bottom Sidebar Block in Rentora Palette) */}
      <div className="rounded-2xl border border-[#301078]/15 bg-[#301078]/[0.04] p-5 dark:border-[#A7F000]/20 dark:bg-[#191338]">
        <div className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
          <Bookmark className="size-4 text-[#301078] dark:text-[#A7F000]" />
          <span>Save Your Search</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          Keep your favorite equipment filters handy so you can jump back to
          matching fleet inventory anytime.
        </p>
        <Button
          type="button"
          variant="outline-purple"
          size="sm"
          onClick={handleSaveSearch}
          className="mt-3.5 w-full rounded-xl"
        >
          <Bell className="size-3.5" />
          Save Search
        </Button>

        {savedSearches.length > 0 && (
          <div className="mt-3 space-y-1.5 border-t border-border/70 pt-3">
            <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
              Saved Presets
            </p>
            {savedSearches.map((sv) => (
              <div
                key={sv.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-1.5 text-[11px]"
              >
                <span className="truncate font-medium text-foreground">
                  {sv.label}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSavedSearches((prev) =>
                      prev.filter((item) => item.id !== sv.id)
                    )
                  }
                  aria-label="Remove saved search"
                  className="cursor-pointer text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F8] pb-20 dark:bg-[#0E0A21]">
      {/* RED BOX 1: Hero Banner with Floating Tabbed Search Bar */}
      <section className="relative overflow-hidden bg-[#17113B] pt-10 pb-10 text-white sm:pt-12 sm:pb-12">
        {/* Background Equipment Image + Deep Rentora Purple Wash */}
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
          {/* Breadcrumb & Intro */}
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
              Use live filters, transparent rental rates, and verified fleet
              availability to reserve equipment anywhere in minutes.
            </p>
          </div>

          {/* Floating Tabbed Search Widget (Matching Red Box 1 Architecture) */}
          <form onSubmit={handleHeroSearchSubmit} className="mt-7">
            {/* Attached Top Rental Period Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-t-2xl bg-white/95 px-2.5 pt-2.5 pb-2 shadow-xs dark:bg-[#17113B]">
              {RENTAL_TABS.map((tab) => {
                const isActive = activeHeroTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedRentalTypes(tab.id === "All" ? [] : [tab.id]);
                      setCurrentPage(1);
                    }}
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

            {/* Main Horizontal Search Bar Card */}
            <div className="grid grid-cols-1 gap-2.5 rounded-b-2xl rounded-tr-2xl border border-white/15 bg-white p-3 text-[#17113B] shadow-2xl md:grid-cols-12 md:items-center dark:bg-[#17113B] dark:text-white">
              {/* Keyword / City / Equipment Search Input */}
              <div className="relative md:col-span-4">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#301078] dark:text-[#A7F000]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by equipment name, city, or brand..."
                  aria-label="Search equipment by name, location, or brand"
                  className="h-11 w-full rounded-xl border border-border bg-[#F5F5F8] pr-8 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#301078] focus:bg-card dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {/* Equipment Category Select */}
              <div className="md:col-span-3">
                <select
                  aria-label="Filter by equipment category"
                  value={
                    selectedCategories.length === 1
                      ? selectedCategories[0]
                      : "All"
                  }
                  onChange={(e) => {
                    setSelectedCategories(
                      e.target.value === "All" ? [] : [e.target.value]
                    );
                    setCurrentPage(1);
                  }}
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

              {/* Price Range Quick Select */}
              <div className="md:col-span-2">
                <select
                  aria-label="Filter by price range"
                  value={
                    maxPriceSlider <= 200
                      ? "10000"
                      : maxPriceSlider <= 25000
                      ? "25000"
                      : maxPriceSlider <= 75000
                      ? "75000"
                      : "any"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setMinPriceInput("");
                    setMaxPriceSlider(
                      val === "any" ? MAX_CATALOG_PRICE : Number(val)
                    );
                    setCurrentPage(1);
                  }}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-[#F5F5F8] px-3 text-sm font-medium text-foreground outline-none focus:border-[#301078] dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                >
                  <option value="any">Price Range</option>
                  <option value="10000">Up to ৳10,000</option>
                  <option value="25000">Up to ৳25,000</option>
                  <option value="75000">Up to ৳75,000</option>
                </select>
              </div>

              {/* Availability Quick Select */}
              <div className="md:col-span-1 lg:col-span-1">
                <select
                  aria-label="Filter by availability"
                  value={
                    selectedAvailabilities.length === 1
                      ? selectedAvailabilities[0]
                      : "All"
                  }
                  onChange={(e) => {
                    setSelectedAvailabilities(
                      e.target.value === "All" ? [] : [e.target.value]
                    );
                    setCurrentPage(1);
                  }}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-[#F5F5F8] px-2.5 text-sm font-medium text-foreground outline-none focus:border-[#301078] dark:bg-[#110C2B] dark:focus:border-[#A7F000]"
                >
                  <option value="All">Status</option>
                  <option value="Available">Available</option>
                  <option value="Limited">Limited</option>
                </select>
              </div>

              {/* Search Submit CTA */}
              <div className="md:col-span-2">
                <Button
                  type="submit"
                  variant="lime"
                  size="lg"
                  className="h-11 w-full rounded-xl text-sm font-bold"
                >
                  <Search className="size-4" />
                  Search
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Main Catalog Workspace: RED BOX 2 Left Sticky Filters + Right 3-Column Equipment Grid */}
      <section ref={resultsTopRef} className="rentora-container mt-8">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[276px_1fr]">
          {/* Desktop Sticky Left Filter Sidebar */}
          <aside
            aria-label="Equipment catalog filters"
            className="hidden lg:sticky lg:top-21 lg:block"
          >
            {sidebarFiltersContent}
          </aside>

          {/* Right Results Column */}
          <div className="min-w-0">
            {/* Top Results Summary, Mobile Filter Trigger, Sort & Grid/List Switch */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-xs sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                {/* Mobile / Tablet Filter Drawer Trigger */}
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
                    {filteredEquipment.length === 0
                      ? 0
                      : (safePage - 1) * ITEMS_PER_PAGE + 1}
                    –
                    {Math.min(
                      safePage * ITEMS_PER_PAGE,
                      filteredEquipment.length
                    )}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-bold text-foreground">
                    {filteredEquipment.length}
                  </strong>{" "}
                  equipment listings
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
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as SortOption);
                      setCurrentPage(1);
                    }}
                    className="cursor-pointer bg-transparent font-bold text-foreground outline-none"
                  >
                    <option value="recent">Recently Added</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating_desc">Highest Rated</option>
                  </select>
                </div>

                {/* Grid / List View Switcher */}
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
                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    &ldquo;{searchQuery.trim()}&rdquo;
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                )}
                {selectedCategories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {cat}
                    <button
                      type="button"
                      onClick={() => toggleItem(setSelectedCategories, cat)}
                      aria-label={`Remove ${cat}`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {selectedLocations.map((loc) => (
                  <span
                    key={loc}
                    className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                  >
                    {loc}
                    <button
                      type="button"
                      onClick={() => toggleItem(setSelectedLocations, loc)}
                      aria-label={`Remove ${loc}`}
                      className="cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
                {maxPriceSlider < MAX_CATALOG_PRICE && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    Max {formatBDT(maxPriceSlider)}
                    <button
                      type="button"
                      onClick={() => setMaxPriceSlider(MAX_CATALOG_PRICE)}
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
            {paginatedItems.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  <Search className="size-7" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold text-foreground">
                  No matching equipment found
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                  Try widening your price slider, clearing a location filter, or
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
                {paginatedItems.map((item, idx) => (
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
                      isCompared={compareIds.includes(item.id)}
                      onToggleCompare={handleToggleCompare}
                    />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Numbered Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Equipment catalog pagination"
                className="mt-10 flex items-center justify-center gap-2"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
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
                        aria-current={pageNum === safePage ? "page" : undefined}
                        onClick={() => {
                          setCurrentPage(pageNum);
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
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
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
      {compareIds.length > 0 && (
        <div className="fixed right-4 bottom-4 z-40">
          <div className="flex items-center gap-3 rounded-2xl border border-[#A7F000]/40 bg-[#17113B] px-4 py-3 text-white shadow-2xl">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#A7F000] text-[#17113B]">
                <Scale className="size-4" />
              </span>
              <div>
                <p className="font-heading text-xs font-bold">
                  Compare Equipment ({compareIds.length}/3)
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
              onClick={() => setCompareIds([])}
              aria-label="Clear compare list"
              className="cursor-pointer rounded-md p-1 text-white/65 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      <Dialog open={compareDialogOpen} onOpenChange={setCompareDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold uppercase">
              Rentora Equipment Comparison
            </DialogTitle>
            <DialogDescription>
              Compare pricing tiers, stock availability, condition, and owner
              ratings side by side.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-3">
            {comparedItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(item.id)}
                    aria-label={`Remove ${item.name} from comparison`}
                    className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full bg-[#17113B]/85 text-white hover:bg-red-600"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-4 text-xs">
                  <p className="font-heading text-sm font-bold text-foreground">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">{item.category}</p>

                  <dl className="mt-3 space-y-2 border-t border-border pt-3 tabular-nums">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Base Rate</dt>
                      <dd className="font-bold text-[#301078] dark:text-[#A7F000]">
                        {formatBDT(item.rentalPrice)} / {item.rentalType}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Weekly Plan</dt>
                      <dd className="font-semibold">
                        {formatBDT(item.weeklyPrice)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Monthly Plan</dt>
                      <dd className="font-semibold">
                        {formatBDT(item.monthlyPrice)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Stock Ready</dt>
                      <dd className="font-semibold">
                        {item.availableQuantity} unit(s)
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Condition</dt>
                      <dd className="font-semibold">{item.condition}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Location</dt>
                      <dd className="truncate font-semibold">{item.location}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Rating</dt>
                      <dd className="inline-flex items-center gap-1 font-semibold">
                        <Star className="size-3 fill-amber-400 text-amber-400" />
                        {item.rating.toFixed(1)}
                      </dd>
                    </div>
                  </dl>

                  <Button
                    type="button"
                    variant="lime"
                    size="sm"
                    onClick={() => handleCompareNavigate(item.id)}
                    className="mt-4 w-full rounded-xl"
                  >
                    View Details
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
