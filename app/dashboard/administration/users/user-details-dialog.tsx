"use client";

import { useEffect, useState } from "react";
import { Eye, Loader2, Shield, UserRound } from "lucide-react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

type Privilege = { id: string; name: string; module?: string; description?: string | null };
type Role = { id: string; name: string; description?: string | null; privileges?: Privilege[] };
type UserDetails = {
  id: string;
  name: string;
  username: string;
  email: string | null;
  phone: string | null;
  profileImage: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  lastLogin: string | null;
  roles: Role[];
  privileges: Privilege[];
};

function displayDate(value: string | null | undefined) {
  if (!value) return "Never";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unavailable" : date.toLocaleString();
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm">{value}</dd>
    </div>
  );
}

export function UserDetailsDialog({
  userId, roles, onClose,
}: { userId: string; roles: Role[]; onClose: () => void }) {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setUser(null);
    setError("");
    api.get<{ data: UserDetails }>("/api/user/byId", { params: { id: userId } })
      .then((response) => { if (active) setUser(response.data.data); })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Failed to load user details.");
      });
    return () => { active = false; };
  }, [userId, attempt]);

  const assignedRoles = (user?.roles ?? []).map((role) => ({
    ...role,
    privileges: role.privileges ?? roles.find((item) => item.id === role.id)?.privileges,
  }));
  const direct = user?.privileges ?? [];
  const effective = new Map<string, Privilege>();
  for (const privilege of [...direct, ...assignedRoles.flatMap((role) => role.privileges ?? [])]) {
    effective.set(privilege.id, privilege);
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="size-4" /> User details
          </DialogTitle>
          <DialogDescription>Profile, assigned roles and privileges.</DialogDescription>
        </DialogHeader>
        {error ? (
          <div role="alert" className="space-y-3 rounded-lg border p-4">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={() => { setError(""); setAttempt((n) => n + 1); }}>Retry</Button>
          </div>
        ) : !user ? (
          <div role="status" className="flex items-center gap-2 py-8 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading user details...
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4">
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10">
                {user.profileImage
                  ? <img src={user.profileImage} alt="" className="size-full object-cover" />
                  : <UserRound className="size-6 text-primary" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">{user.name}</p>
                <p className="text-muted-foreground">@{user.username}</p>
              </div>
              <Badge variant={user.status === "ACTIVE" ? "default" : "secondary"}>{user.status}</Badge>
            </div>
            <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
              <Detail label="Email" value={user.email || "Not provided"} />
              <Detail label="Phone" value={user.phone || "Not provided"} />
              <Detail label="Created" value={displayDate(user.createdAt)} />
              <Detail label="Updated" value={displayDate(user.updatedAt)} />
              <Detail label="Last login" value={displayDate(user.lastLogin)} />
            </dl>
            <section className="space-y-2">
              <h3 className="flex items-center gap-2 font-semibold"><Shield className="size-4" /> Assigned roles ({assignedRoles.length})</h3>
              {assignedRoles.length === 0 && <p className="text-muted-foreground">No roles assigned.</p>}
              {assignedRoles.map((role) => (
                <div key={role.id} className="space-y-2 rounded-lg border p-3">
                  <Badge variant="secondary" className="gap-1"><Shield className="size-3" />{role.name}</Badge>
                  {role.description && <p className="text-muted-foreground">{role.description}</p>}
                  {role.privileges ? (
                    <div className="flex flex-wrap gap-1">
                      {role.privileges.length ? role.privileges.map((p) => <Badge key={p.id} variant="outline">{p.name}</Badge>)
                        : <span className="text-xs text-muted-foreground">No role privileges.</span>}
                    </div>
                  ) : <p className="text-xs text-muted-foreground">Role privileges unavailable.</p>}
                </div>
              ))}
            </section>
            <section className="space-y-2">
              <h3 className="font-semibold">Direct privileges ({direct.length})</h3>
              <div className="flex flex-wrap gap-1">
                {direct.length ? direct.map((p) => <Badge key={p.id} variant="secondary">{p.name}</Badge>)
                  : <span className="text-muted-foreground">No direct privileges.</span>}
              </div>
            </section>
            {assignedRoles.every((role) => role.privileges !== undefined) && (
              <section className="space-y-2">
                <h3 className="font-semibold">Effective privileges ({effective.size})</h3>
                <div className="flex flex-wrap gap-1">
                  {[...effective.values()].map((p) => <Badge key={p.id} variant="outline">{p.name}</Badge>)}
                </div>
                {effective.size === 0 && <p className="text-muted-foreground">No effective privileges.</p>}
              </section>
            )}
          </div>
        )}
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
