"use client";

import * as React from "react";
import { Shield, User, Wrench, Eye, ChevronUp, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";
import type { UserRole } from "@/types";
import { cn } from "cn";

const ROLES: {
  id: UserRole | "guest";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "guest", label: "Guest", icon: Eye },
  { id: "customer", label: "Customer", icon: User },
  { id: "owner", label: "Owner", icon: Wrench },
  { id: "admin", label: "Admin", icon: Shield },
];

export function RolePreviewBar() {
  const { user, isHydrated, switchPreviewRole } = useAppStore();
  const [expanded, setExpanded] = React.useState(false);
  const router = useRouter();

  if (!isHydrated) return null;

  const activeRole = user?.role ?? "guest";

  const handleSwitch = (role: UserRole | "guest") => {
    switchPreviewRole(role);
    if (role === "guest") {
      toast.info("Switched to Guest view");
    } else {
      toast.success(`Previewing as ${role.charAt(0).toUpperCase() + role.slice(1)}`, {
        action: {
          label: "Open Dashboard",
          onClick: () => router.push(getDashboardPathForRole(role)),
        },
      });
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <div className="overflow-hidden rounded-xl border border-[#301078]/25 bg-[#17113B]/95 text-white shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3 py-2 text-xs font-semibold hover:bg-white/5"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#A7F000]" />
            <span className="text-white/75">Role Preview:</span>
            <span className="capitalize text-[#A7F000]">{activeRole}</span>
          </span>
          {expanded ? (
            <ChevronDown className="size-3.5 text-white/70" />
          ) : (
            <ChevronUp className="size-3.5 text-white/70" />
          )}
        </button>

        {expanded && (
          <div className="border-t border-white/10 p-2">
            <p className="mb-1.5 px-1 text-[10px] text-white/60">
              Switch role to test public &amp; private dashboards
            </p>
            <div className="grid grid-cols-2 gap-1">
              {ROLES.map((item) => {
                const Icon = item.icon;
                const isActive = activeRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwitch(item.id)}
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-[#A7F000] text-[#17113B] font-semibold"
                        : "bg-white/5 text-white/85 hover:bg-white/15"
                    )}
                  >
                    <Icon className="size-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
