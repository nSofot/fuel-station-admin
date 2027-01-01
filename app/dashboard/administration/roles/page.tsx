
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import toast from "react-hot-toast";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Search,
  RefreshCw,
  Save,
  Check,
  X,
  Users,
  KeyRound,
  Lock,
  Unlock,
  ChevronDown,
  Settings2,
  Loader2,
  RotateCcw,
} from "lucide-react";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

interface Privilege {
  id: string;
  name: string;
  module: string;
  description: string | null;
}

interface Role {
  id: string;
  name: string;
  description: string | null;
  privileges: Privilege[];
  privilegeCount?: number;
  userCount?: number;
  isDeleted?: boolean;
}

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
  roles?: T;
  privileges?: T;
  count?: number;
  totalCount?: number;
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getArray<T>(
  response: ApiResponse<T[]> | T[]
): T[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (Array.isArray(response.roles)) {
    return response.roles;
  }

  if (Array.isArray(response.privileges)) {
    return response.privileges;
  }

  return [];
}

function formatModuleName(module: string) {
  return module
    .replace(/[-_:]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPrivilegeName(name: string) {
  return name
    .split(":")
    .map((part) =>
      part
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    )
    .join(" - ");
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function RolesPermissionsPage() {
  // Data
  const [roles, setRoles] = useState<Role[]>([]);
  const [privileges, setPrivileges] = useState<Privilege[]>([]);

  // Selection
  const [selectedRoleId, setSelectedRoleId] = useState("");

  // Privilege assignment
  const [selectedPrivilegeIds, setSelectedPrivilegeIds] =
    useState<string[]>([]);

  const [originalPrivilegeIds, setOriginalPrivilegeIds] =
    useState<string[]>([]);

  // Search
  const [searchTerm, setSearchTerm] = useState("");

  // Loading
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // --------------------------------------------------
  // SELECTED ROLE
  // --------------------------------------------------

  const selectedRole = useMemo(
    () =>
      roles.find((role) => role.id === selectedRoleId) ||
      null,
    [roles, selectedRoleId]
  );

  // --------------------------------------------------
  // CHECK UNSAVED CHANGES
  // --------------------------------------------------

  const hasChanges = useMemo(() => {
    if (selectedPrivilegeIds.length !== originalPrivilegeIds.length) {
      return true;
    }

    return !selectedPrivilegeIds.every((id) =>
      originalPrivilegeIds.includes(id)
    );
  }, [selectedPrivilegeIds, originalPrivilegeIds]);

  // --------------------------------------------------
  // PRIVILEGE GROUPING
  // --------------------------------------------------

  const groupedPrivileges = useMemo(() => {
    const filtered = privileges.filter((privilege) => {
      const search = searchTerm.toLowerCase();

      return (
        privilege.name.toLowerCase().includes(search) ||
        privilege.module.toLowerCase().includes(search) ||
        (privilege.description || "")
          .toLowerCase()
          .includes(search)
      );
    });

    const groups: Record<string, Privilege[]> = {};

    filtered.forEach((privilege) => {
      const module = privilege.module || "General";

      if (!groups[module]) {
        groups[module] = [];
      }

      groups[module].push(privilege);
    });

    return Object.entries(groups).sort(([a], [b]) =>
      a.localeCompare(b)
    );
  }, [privileges, searchTerm]);

  // --------------------------------------------------
  // PRIVILEGE COUNTS
  // --------------------------------------------------

  const totalPrivileges = privileges.length;

  const assignedPrivileges = selectedPrivilegeIds.length;

  const availablePrivileges =
    totalPrivileges - assignedPrivileges;

  // --------------------------------------------------
  // FETCH ROLES AND PRIVILEGES
  // --------------------------------------------------

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [rolesResponse, privilegesResponse] =
        await Promise.all([
          api.get("/api/user-role"),
          api.get("/api/user-privilege"),
        ]);

      const roleData = getArray<Role>(
        rolesResponse.data
      );

      const privilegeData = getArray<Privilege>(
        privilegesResponse.data
      );

      const activeRoles = roleData.filter(
        (role) => !role.isDeleted
      );

      const activePrivileges = privilegeData.filter(
        (privilege) => Boolean(privilege.id)
      );

      setRoles(activeRoles);
      setPrivileges(activePrivileges);

      // Preserve the selected role after refreshing.
      const currentRoleExists = activeRoles.some(
        (role) => role.id === selectedRoleId
      );

      if (!currentRoleExists && activeRoles.length > 0) {
        const firstRole = activeRoles[0];

        setSelectedRoleId(firstRole.id);

        const ids = (firstRole.privileges || []).map(
          (privilege) => privilege.id
        );

        setSelectedPrivilegeIds(ids);
        setOriginalPrivilegeIds(ids);
      } else if (currentRoleExists) {
        const currentRole = activeRoles.find(
          (role) => role.id === selectedRoleId
        );

        const ids = (currentRole?.privileges || []).map(
          (privilege) => privilege.id
        );

        setSelectedPrivilegeIds(ids);
        setOriginalPrivilegeIds(ids);
      } else {
        setSelectedRoleId("");
        setSelectedPrivilegeIds([]);
        setOriginalPrivilegeIds([]);
      }
    } catch (error: any) {
      console.error("Failed to fetch role permissions:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load roles and privileges."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --------------------------------------------------
  // CHANGE SELECTED ROLE
  // --------------------------------------------------

  const handleRoleChange = (roleId: string) => {
    if (hasChanges) {
      const confirmed = window.confirm(
        "You have unsaved changes. Discard them and switch roles?"
      );

      if (!confirmed) return;
    }

    const role = roles.find(
      (item) => item.id === roleId
    );

    if (!role) return;

    const ids = (role.privileges || []).map(
      (privilege) => privilege.id
    );

    setSelectedRoleId(roleId);
    setSelectedPrivilegeIds(ids);
    setOriginalPrivilegeIds(ids);
    setSearchTerm("");
  };

  // --------------------------------------------------
  // CHECK IF PRIVILEGE IS ASSIGNED
  // --------------------------------------------------

  const isPrivilegeAssigned = (privilegeId: string) => {
    return selectedPrivilegeIds.includes(privilegeId);
  };

  // --------------------------------------------------
  // CHECK / UNCHECK PRIVILEGE
  // --------------------------------------------------

  const handlePrivilegeChange = (
    privilegeId: string,
    checked: boolean
  ) => {
    setSelectedPrivilegeIds((previous) => {
      if (checked) {
        if (previous.includes(privilegeId)) {
          return previous;
        }

        return [...previous, privilegeId];
      }

      return previous.filter((id) => id !== privilegeId);
    });
  };

  // --------------------------------------------------
  // SELECT ALL PRIVILEGES IN A MODULE
  // --------------------------------------------------

  const handleModuleSelectAll = (
    modulePrivileges: Privilege[],
    checked: boolean
  ) => {
    const ids = modulePrivileges
      // Do not allow ordinary roles to receive superadmin access.
      .filter(
        (privilege) =>
          privilege.name !== "superadmin:access" ||
          selectedRole?.name.toUpperCase() === "SUPER ADMIN"
      )
      .map((privilege) => privilege.id);

    setSelectedPrivilegeIds((previous) => {
      if (checked) {
        return Array.from(new Set([...previous, ...ids]));
      }

      return previous.filter((id) => !ids.includes(id));
    });
  };

  // --------------------------------------------------
  // SELECT ALL AVAILABLE PRIVILEGES
  // --------------------------------------------------

  const handleSelectAll = () => {
    const ids = privileges
      .filter(
        (privilege) =>
          privilege.name !== "superadmin:access" ||
          selectedRole?.name.toUpperCase() === "SUPER ADMIN"
      )
      .map((privilege) => privilege.id);

    setSelectedPrivilegeIds(ids);
  };

  // --------------------------------------------------
  // CLEAR ALL PRIVILEGES
  // --------------------------------------------------

  const handleClearAll = () => {
    if (selectedPrivilegeIds.length === 0) return;

    const confirmed = window.confirm(
      `Remove all ${selectedPrivilegeIds.length} privileges from ${selectedRole?.name}?`
    );

    if (!confirmed) return;

    setSelectedPrivilegeIds([]);
  };

  // --------------------------------------------------
  // RESET CHANGES
  // --------------------------------------------------

  const handleReset = () => {
    if (!hasChanges) return;

    setSelectedPrivilegeIds([...originalPrivilegeIds]);

    toast.success("Changes have been reset.");
  };

  // --------------------------------------------------
  // SAVE ROLE PRIVILEGES
  // --------------------------------------------------

  const handleSave = async () => {
    if (!selectedRole) {
      toast.error("Please select a role.");
      return;
    }

    if (!hasChanges) {
      toast("No changes to save.");
      return;
    }

    // Protect superadmin privilege assignment in the UI.
    if (
      selectedRole.name.toUpperCase() !== "SUPER ADMIN"
    ) {
      const superAdminPrivilege = privileges.find(
        (privilege) =>
          privilege.name === "superadmin:access"
      );

      if (
        superAdminPrivilege &&
        selectedPrivilegeIds.includes(superAdminPrivilege.id)
      ) {
        toast.error(
          "Only the SUPER ADMIN role can receive superadmin:access."
        );
        return;
      }
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/api/user-role?id=${selectedRole.id}`,
        {
          privileges: selectedPrivilegeIds,
        }
      );

      toast.success(
        response.data?.message ||
          "Role privileges updated successfully."
      );

      // Update original values.
      setOriginalPrivilegeIds([
        ...selectedPrivilegeIds,
      ]);

      // Refresh roles and their assigned privileges.
      await fetchData();
    } catch (error: any) {
      console.error(
        "Failed to update role privileges:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update role privileges."
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // MODULE CHECK STATUS
  // --------------------------------------------------

  const getModuleStatus = (
    modulePrivileges: Privilege[]
  ) => {
    const assignable = modulePrivileges.filter(
      (privilege) =>
        privilege.name !== "superadmin:access" ||
        selectedRole?.name.toUpperCase() === "SUPER ADMIN"
    );

    const selectedCount = assignable.filter(
      (privilege) =>
        selectedPrivilegeIds.includes(privilege.id)
    ).length;

    return {
      total: assignable.length,
      selected: selectedCount,
      allSelected:
        assignable.length > 0 &&
        selectedCount === assignable.length,
      partiallySelected:
        selectedCount > 0 &&
        selectedCount < assignable.length,
    };
  };

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />

          <p className="text-sm text-muted-foreground">
            Loading roles and privileges...
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* ------------------------------------------ */}
      {/* PAGE HEADER */}
      {/* ------------------------------------------ */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight">
              Roles & Permissions
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage role-based access control and assign
            permissions to system roles.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={fetchData}
          disabled={saving || loading}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>

      </div>

      {/* ------------------------------------------ */}
      {/* STATISTICS */}
      {/* ------------------------------------------ */}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <Card>
          <CardContent className="flex items-center justify-between p-5">

            <div>
              <p className="text-sm text-muted-foreground">
                Total Roles
              </p>

              <p className="mt-1 text-2xl font-bold">
                {roles.length}
              </p>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-950">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>

          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">

            <div>
              <p className="text-sm text-muted-foreground">
                Total Privileges
              </p>

              <p className="mt-1 text-2xl font-bold">
                {totalPrivileges}
              </p>
            </div>

            <div className="rounded-lg bg-purple-100 p-3 dark:bg-purple-950">
              <KeyRound className="h-6 w-6 text-purple-600" />
            </div>

          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">

            <div>
              <p className="text-sm text-muted-foreground">
                Assigned Privileges
              </p>

              <p className="mt-1 text-2xl font-bold text-green-600">
                {assignedPrivileges}
              </p>
            </div>

            <div className="rounded-lg bg-green-100 p-3 dark:bg-green-950">
              <ShieldCheck className="h-6 w-6 text-green-600" />
            </div>

          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">

            <div>
              <p className="text-sm text-muted-foreground">
                Available Privileges
              </p>

              <p className="mt-1 text-2xl font-bold">
                {availablePrivileges}
              </p>
            </div>

            <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-950">
              <Lock className="h-6 w-6 text-orange-600" />
            </div>

          </CardContent>
        </Card>

      </div>

      {/* ------------------------------------------ */}
      {/* ROLE SELECTION */}
      {/* ------------------------------------------ */}

      <Card>

        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Settings2 className="h-5 w-5" />
            Select Role
          </CardTitle>

          <CardDescription>
            Select a role to view and manage its assigned privileges.
          </CardDescription>
        </CardHeader>

        <CardContent>

          {roles.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">

              <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

              <p className="font-medium">
                No roles available
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Create a role before assigning privileges.
              </p>

            </div>
          ) : (

            <div className="grid gap-4 md:grid-cols-2">

              <div className="space-y-2">

                <label className="text-sm font-medium">
                  Role
                </label>

                <div className="relative">

                  <select
                    value={selectedRoleId}
                    onChange={(event) =>
                      handleRoleChange(event.target.value)
                    }
                    disabled={saving}
                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-10 text-sm outline-none focus:ring-2 focus:ring-ring"
                  >
                    {roles.map((role) => (
                      <option
                        key={role.id}
                        value={role.id}
                      >
                        {role.name}
                      </option>
                    ))}
                  </select>

                  <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted-foreground" />

                </div>

              </div>

              <div className="space-y-2">

                <label className="text-sm font-medium">
                  Role Description
                </label>

                <Input
                  value={selectedRole?.description || ""}
                  readOnly
                  placeholder="No description available"
                  className="bg-muted/40"
                />

              </div>

            </div>

          )}

          {selectedRole && (
            <div className="mt-5 flex flex-wrap items-center gap-2">

              <Badge variant="secondary">
                <Shield className="mr-1 h-3 w-3" />
                {selectedRole.name}
              </Badge>

              <Badge variant="outline">
                <KeyRound className="mr-1 h-3 w-3" />
                {selectedPrivilegeIds.length} Assigned
              </Badge>

              <Badge variant="outline">
                <Users className="mr-1 h-3 w-3" />
                {selectedRole.userCount ?? 0} Users
              </Badge>

              {hasChanges && (
                <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 dark:bg-orange-950 dark:text-orange-300">
                  Unsaved Changes
                </Badge>
              )}

            </div>
          )}

        </CardContent>

      </Card>

      {/* ------------------------------------------ */}
      {/* PRIVILEGE MANAGEMENT */}
      {/* ------------------------------------------ */}

      {selectedRole && (

        <Card>

          <CardHeader className="space-y-4">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <CardTitle className="flex items-center gap-2 text-lg">
                  <KeyRound className="h-5 w-5" />
                  Manage Privileges
                </CardTitle>

                <CardDescription className="mt-1">
                  Assign or remove privileges for{" "}
                  <span className="font-semibold text-foreground">
                    {selectedRole.name}
                  </span>.
                </CardDescription>

              </div>

              <div className="flex flex-wrap gap-2">

                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSelectAll}
                  disabled={
                    privileges.length === 0 || saving
                  }
                >
                  <Check className="mr-2 h-4 w-4" />
                  Select All
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleClearAll}
                  disabled={
                    selectedPrivilegeIds.length === 0 ||
                    saving
                  }
                >
                  <X className="mr-2 h-4 w-4" />
                  Clear All
                </Button>

              </div>

            </div>

            {/* SEARCH */}

            <div className="relative">

              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

              <Input
                placeholder="Search privileges by name, module or description..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                className="pl-9"
              />

            </div>

          </CardHeader>

          <CardContent className="space-y-5">

            {/* ------------------------------------ */}
            {/* PRIVILEGE GROUPS */}
            {/* ------------------------------------ */}

            {groupedPrivileges.length === 0 ? (

              <div className="rounded-lg border border-dashed p-10 text-center">

                <Search className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

                <p className="font-medium">
                  No privileges found
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Try changing your search keyword.
                </p>

              </div>

            ) : (

              <div className="space-y-5">

                {groupedPrivileges.map(
                  ([module, modulePrivileges]) => {

                    const status =
                      getModuleStatus(modulePrivileges);

                    return (

                      <div
                        key={module}
                        className="overflow-hidden rounded-lg border"
                      >

                        {/* MODULE HEADER */}

                        <div className="flex flex-col gap-3 border-b bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">

                          <div className="flex items-center gap-3">

                            <div className="rounded-md bg-primary/10 p-2">
                              <Lock className="h-4 w-4 text-primary" />
                            </div>

                            <div>

                              <h3 className="font-semibold">
                                {formatModuleName(module)}
                              </h3>

                              <p className="text-xs text-muted-foreground">
                                {status.selected} of{" "}
                                {status.total} privileges assigned
                              </p>

                            </div>

                          </div>

                          <div className="flex items-center gap-3">

                            <Badge variant="secondary">
                              {status.selected}/{status.total}
                            </Badge>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                handleModuleSelectAll(
                                  modulePrivileges,
                                  !status.allSelected
                                )
                              }
                              disabled={
                                status.total === 0 || saving
                              }
                            >
                              {status.allSelected
                                ? "Deselect All"
                                : "Select All"}
                            </Button>

                          </div>

                        </div>

                        {/* PRIVILEGE ITEMS */}

                        <div className="grid gap-0 divide-y md:grid-cols-2 md:divide-y-0">

                          {modulePrivileges.map(
                            (privilege, index) => {

                              const assigned =
                                isPrivilegeAssigned(privilege.id);

                              const isSuperAdminPrivilege =
                                privilege.name ===
                                "superadmin:access";

                              const isRestricted =
                                isSuperAdminPrivilege &&
                                selectedRole.name.toUpperCase() !==
                                  "SUPER ADMIN";

                              return (

                                <div
                                  key={privilege.id}
                                  className={`flex items-start gap-3 border-b p-4 transition-colors hover:bg-muted/30 ${
                                    assigned
                                      ? "bg-primary/[0.03]"
                                      : ""
                                  } ${
                                    index % 2 === 0
                                      ? "md:border-r"
                                      : ""
                                  }`}
                                >

                                  <Checkbox
                                    id={`privilege-${privilege.id}`}
                                    checked={assigned}
                                    disabled={
                                      saving || isRestricted
                                    }
                                    onCheckedChange={(checked) =>
                                      handlePrivilegeChange(
                                        privilege.id,
                                        checked === true
                                      )
                                    }
                                    className="mt-1"
                                  />

                                  <div className="min-w-0 flex-1">

                                    <div className="flex flex-wrap items-center gap-2">

                                      <label
                                        htmlFor={`privilege-${privilege.id}`}
                                        className={`cursor-pointer text-sm font-medium ${
                                          isRestricted
                                            ? "text-muted-foreground"
                                            : ""
                                        }`}
                                      >
                                        {formatPrivilegeName(
                                          privilege.name
                                        )}
                                      </label>

                                      {assigned && (
                                        <Badge
                                          variant="outline"
                                          className="border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400"
                                        >
                                          Assigned
                                        </Badge>
                                      )}

                                      {isRestricted && (
                                        <Badge variant="secondary">
                                          Restricted
                                        </Badge>
                                      )}

                                    </div>

                                    <p className="mt-1 break-all text-xs text-muted-foreground">
                                      {privilege.name}
                                    </p>

                                    {privilege.description && (
                                      <p className="mt-1 text-xs text-muted-foreground">
                                        {privilege.description}
                                      </p>
                                    )}

                                  </div>

                                </div>

                              );
                            }
                          )}

                        </div>

                      </div>

                    );
                  }
                )}

              </div>

            )}

            {/* ------------------------------------ */}
            {/* SAVE ACTIONS */}
            {/* ------------------------------------ */}

            <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-center gap-2 text-sm text-muted-foreground">

                {hasChanges ? (
                  <>
                    <ShieldAlert className="h-4 w-4 text-orange-500" />

                    <span>
                      You have unsaved permission changes.
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 text-green-600" />

                    <span>
                      All changes are saved.
                    </span>
                  </>
                )}

              </div>

              <div className="flex flex-wrap gap-2">

                <Button
                  variant="outline"
                  onClick={handleReset}
                  disabled={!hasChanges || saving}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset
                </Button>

                <Button
                  onClick={handleSave}
                  disabled={!hasChanges || saving}
                >

                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Permissions
                    </>
                  )}

                </Button>

              </div>

            </div>

          </CardContent>

        </Card>

      )}

      {/* ------------------------------------------ */}
      {/* INFORMATION */}
      {/* ------------------------------------------ */}

      <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">

        <CardContent className="flex items-start gap-3 p-4">

          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

          <div className="space-y-1">

            <p className="text-sm font-semibold">
              Role-Based Access Control
            </p>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Privileges assigned to a role are inherited by
              users who have that role. Removing a privilege
              from a role removes that role-based permission
              from its users. However, users may still have
              the same permission through their direct user
              privileges or another assigned role.
            </p>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}
