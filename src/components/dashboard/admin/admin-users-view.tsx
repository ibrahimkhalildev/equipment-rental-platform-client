"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Shield,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  deleteUserAction,
  updateUserRoleAction,
} from "@/actions/dashboard-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UserProfile, UserRole } from "@/types";

const PAGE_SIZE = 6;
const ROLE_OPTIONS: UserRole[] = ["customer", "owner", "admin"];

function roleBadge(role: UserRole) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#301078] px-2.5 py-0.5 text-[11px] font-bold text-[#A7F000]">
        <Shield className="size-3" />
        Admin
      </span>
    );
  }
  if (role === "owner") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-[#A7F000]">
        <Wrench className="size-3" />
        Owner
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground">
      <User className="size-3" />
      Customer
    </span>
  );
}

interface AdminUsersViewProps {
  currentAdminId: string;
  initialUsers: UserProfile[];
  apiError?: string;
}

export function AdminUsersView({
  currentAdminId,
  initialUsers,
  apiError,
}: AdminUsersViewProps) {
  const router = useRouter();
  const [roleOverrides, setRoleOverrides] = React.useState<
    Record<string, UserRole>
  >({});
  const [removedIds, setRemovedIds] = React.useState<string[]>([]);
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"All" | UserRole>("All");
  const [page, setPage] = React.useState(1);
  const [busyUserId, setBusyUserId] = React.useState<string | null>(null);
  const [deletingUser, setDeletingUser] = React.useState<UserProfile | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  const users = React.useMemo(
    () =>
      initialUsers
        .filter((u) => !removedIds.includes(u.id))
        .map((u) => (roleOverrides[u.id] ? { ...u, role: roleOverrides[u.id] } : u)),
    [initialUsers, removedIds, roleOverrides]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "All" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleRoleChange = async (target: UserProfile, nextRole: UserRole) => {
    if (target.id === currentAdminId && nextRole !== "admin") {
      toast.error("You cannot demote your own active Admin session.");
      return;
    }

    setBusyUserId(target.id);
    const res = await updateUserRoleAction(target.id, nextRole);
    setBusyUserId(null);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to update user role.");
      return;
    }

    setRoleOverrides((prev) => ({ ...prev, [target.id]: nextRole }));
    toast.success(`Updated ${target.name}'s role to ${nextRole}.`);
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser || deleting) return;
    if (deletingUser.id === currentAdminId) {
      toast.error("Cannot delete the currently signed-in admin account.");
      setDeletingUser(null);
      return;
    }

    setDeleting(true);
    const res = await deleteUserAction(deletingUser.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to remove user.");
      return;
    }

    setRemovedIds((prev) =>
      prev.includes(deletingUser.id) ? prev : [...prev, deletingUser.id]
    );
    toast.success(`Removed ${deletingUser.name} from the directory.`);
    setDeletingUser(null);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
          All Users
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage registered customers, approve equipment owner roles, and
          oversee platform access across {users.length} accounts.
        </p>
      </div>

      {apiError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
              className="h-9.5 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-xs text-foreground outline-none focus:border-[#301078] sm:w-64 dark:focus:border-[#A7F000]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", ...ROLE_OPTIONS] as const).map((tab) => {
              const active = roleFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setRoleFilter(tab);
                    setPage(1);
                  }}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors",
                    active
                      ? "bg-[#301078] text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-heading text-lg font-bold text-foreground">
              No matching users found
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try clearing your search or switching role filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <th className="px-6 py-3.5">User</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Current Role</th>
                    <th className="px-4 py-3.5">Registered</th>
                    <th className="px-6 py-3.5 text-right">
                      Manage Role &amp; Access
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  {paginated.map((u) => {
                    const isSelf = u.id === currentAdminId;
                    const hasPhoto = Boolean(
                      u.photo && /^https?:\/\//i.test(u.photo)
                    );
                    return (
                      <tr
                        key={u.id}
                        className="transition-colors hover:bg-muted/35"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {hasPhoto ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={u.photo}
                                alt={u.name}
                                referrerPolicy="no-referrer"
                                className="size-10 shrink-0 rounded-full object-cover ring-1 ring-[#301078]/25 dark:ring-[#A7F000]/40"
                              />
                            ) : (
                              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#301078] font-heading text-xs font-extrabold text-[#A7F000]">
                                {u.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            <div>
                              <p className="flex items-center gap-1.5 font-heading text-sm font-bold text-foreground">
                                {u.name}
                                {u.verified && (
                                  <BadgeCheck className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                                )}
                                {isSelf && (
                                  <span className="rounded bg-[#A7F000]/25 px-1.5 py-0.5 text-[10px] font-bold text-[#17113B] dark:text-[#A7F000]">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {u.phone || "No phone added"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-foreground">
                          {u.email}
                        </td>
                        <td className="px-4 py-4">{roleBadge(u.role)}</td>
                        <td className="px-4 py-4 text-xs text-muted-foreground tabular-nums">
                          {u.createdAt}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <select
                              aria-label={`Change role for ${u.name}`}
                              disabled={isSelf || busyUserId === u.id}
                              value={u.role}
                              onChange={(e) =>
                                void handleRoleChange(
                                  u,
                                  e.target.value as UserRole
                                )
                              }
                              className="h-8.5 cursor-pointer rounded-lg border border-border bg-background px-2.5 text-xs font-bold capitalize text-foreground outline-none focus:border-[#301078] disabled:cursor-not-allowed disabled:opacity-50 dark:focus:border-[#A7F000]"
                            >
                              {ROLE_OPTIONS.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>

                            <Button
                              type="button"
                              variant="destructive"
                              size="icon-sm"
                              disabled={isSelf || busyUserId === u.id}
                              onClick={() => setDeletingUser(u)}
                              aria-label={`Delete ${u.name}`}
                              className="rounded-lg"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {paginated.map((u) => {
                const isSelf = u.id === currentAdminId;
                const hasPhoto = Boolean(
                  u.photo && /^https?:\/\//i.test(u.photo)
                );
                return (
                  <div key={u.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {hasPhoto ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={u.photo}
                            alt={u.name}
                            referrerPolicy="no-referrer"
                            className="size-9 shrink-0 rounded-full object-cover ring-1 ring-[#301078]/25 dark:ring-[#A7F000]/40"
                          />
                        ) : (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#301078] font-heading text-xs font-extrabold text-[#A7F000]">
                            {u.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <p className="font-heading text-sm font-bold text-foreground">
                            {u.name} {isSelf && "(You)"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {u.email}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                            Joined {u.createdAt}
                          </p>
                        </div>
                      </div>
                      {roleBadge(u.role)}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <select
                        aria-label={`Change role for ${u.name}`}
                        disabled={isSelf || busyUserId === u.id}
                        value={u.role}
                        onChange={(e) =>
                          void handleRoleChange(u, e.target.value as UserRole)
                        }
                        className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-xs font-bold capitalize text-foreground disabled:opacity-50"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isSelf || busyUserId === u.id}
                        onClick={() => setDeletingUser(u)}
                        className="rounded-lg"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
                <p className="text-xs text-muted-foreground tabular-nums">
                  Page {safePage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg"
                  >
                    <ChevronLeft className="size-4" />
                    Prev
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg"
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Dialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => !open && setDeletingUser(null)}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold">
              Remove User Account?
            </DialogTitle>
            <DialogDescription>
              Remove{" "}
              <strong className="text-foreground">{deletingUser?.name}</strong> (
              {deletingUser?.email}) from the Rentora user directory?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeletingUser(null)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="rounded-xl font-bold"
            >
              {deleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove User"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
