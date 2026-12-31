
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { UserDetailsDialog } from "./user-details-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Users,
  Eye,
  UserRound,
  Plus,
  RefreshCw,
  Pen,
  Trash2,
  Loader2,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Mail,
  Phone,
  CalendarDays,
  KeyRound,
  CheckCircle2,
  XCircle,
  Search,
  LockKeyhole,
  AlertTriangle,
  X,
} from "lucide-react";

// ======================================================
// TYPES
// ======================================================

type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

type UserRole = {
  id: string;
  name: string;
  description: string | null;
  isDeleted?: boolean;
};

type UserPrivilege = {
  id: string;
  name: string;
  module: string;
  description: string | null;
  isDeleted?: boolean;
};

type User = {
  id: string;
  name: string;
  username: string;
  email: string | null;
  phone: string | null;
  profileImage: string | null;
  status: UserStatus;
  lastLogin: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  roles: UserRole[];
  privileges: UserPrivilege[];
  directPrivileges?: UserPrivilege[];
};

type PaginationInfo = {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

type UserForm = {
  password: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  status: UserStatus;
  roles: string[];
  privileges: string[];
};

type UserFormErrors = {
  password?: string;
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
};

// ======================================================
// CONSTANTS
// ======================================================

const INITIAL_FORM: UserForm = {
  password: "",
  name: "",
  username: "",
  email: "",
  phone: "",
  status: "ACTIVE",
  roles: [],
  privileges: [],
};

const USER_STATUSES: UserStatus[] = [
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
];

// ======================================================
// API RESPONSE HELPER
// ======================================================

function extractArray<T>(
  response: any,
  possibleKeys: string[],
): T[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  for (const key of possibleKeys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }

    if (Array.isArray(response?.data?.[key])) {
      return response.data[key];
    }
  }

  return [];
}

// ======================================================
// MAIN PAGE
// ======================================================

function UserRolesPage() {
  const searchParams = useSearchParams();

  const currentPage = Math.max(
    1,
    Number(searchParams.get("pageNumber") || 1),
  );

  const pageSize = Math.max(
    1,
    Number(searchParams.get("pageSize") || 10),
  );

  // ==================================================
  // DATA STATES
  // ==================================================

  const [users, setUsers] = useState<User[]>([]);

  const [roles, setRoles] = useState<UserRole[]>([]);

  const [privileges, setPrivileges] = useState<UserPrivilege[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    pageNumber: currentPage,
    pageSize,
    totalCount: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");

  // ==================================================
  // FORM DIALOG STATES
  // ==================================================

  const [formOpen, setFormOpen] = useState(false);

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewUserId, setViewUserId] = useState<string | null>(null);

  // ==================================================
  // DELETE DIALOG STATES
  // ==================================================

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  const [deleting, setDeleting] = useState(false);

  // ==================================================
  // FORM STATES
  // ==================================================

  const [form, setForm] = useState<UserForm>(INITIAL_FORM);

  const [formErrors, setFormErrors] = useState<UserFormErrors>({});

  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "details" | "roles" | "privileges"
  >("details");

  // ==================================================
  // DELETE NAME VERIFICATION
  // ==================================================

  const isUserNameMatched =
    selectedUser !== null &&
    deleteConfirmName.trim().toLowerCase() ===
      selectedUser.name.trim().toLowerCase();

  // ==================================================
  // FETCH USERS
  // ==================================================

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/user", {
        params: {
          pageNumber: currentPage,
          pageSize,
        },
      });

      const data = response.data;

      const userList = extractArray<User>(data, ["users"]);

      setUsers(
        userList
          .filter((user) => !user.isDeleted)
          .map((user) => ({
            ...user,
            roles: user.roles || [],
            privileges:
              user.directPrivileges ?? user.privileges ?? [],
          })),
      );

      const paginationData =
        data.pagination || data.data?.pagination;

      if (paginationData) {
        setPagination(paginationData);
      } else {
        setPagination({
          pageNumber: currentPage,
          pageSize,
          totalCount: userList.length,
          totalPages:
            userList.length > 0
              ? Math.ceil(userList.length / pageSize)
              : 0,
        });
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load users.",
      );

      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize]);

  // ==================================================
  // FETCH ACTIVE ROLES
  // ==================================================

  const fetchRoles = useCallback(async () => {
    try {
      const response = await api.get("/api/user-role", {
        params: {
          pageNumber: 1,
          pageSize: 500,
        },
      });

      const activeRoles = extractArray<UserRole>(
        response.data,
        ["roles"],
      ).filter((role) => !role.isDeleted);

      setRoles(
        activeRoles.sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      );
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load roles.",
      );
    }
  }, []);

  // ==================================================
  // FETCH ACTIVE PRIVILEGES
  // ==================================================

  const fetchPrivileges = useCallback(async () => {
    try {
      const response = await api.get("/api/user-privilege", {
        params: {
          pageNumber: 1,
          pageSize: 1000,
        },
      });

      const activePrivileges = extractArray<UserPrivilege>(
        response.data,
        ["privileges"],
      ).filter((privilege) => !privilege.isDeleted);

      setPrivileges(
        activePrivileges.sort((a, b) => {
          const moduleComparison = a.module.localeCompare(
            b.module,
          );

          if (moduleComparison !== 0) {
            return moduleComparison;
          }

          return a.name.localeCompare(b.name);
        }),
      );
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load privileges.",
      );
    }
  }, []);

  // ==================================================
  // INITIAL FETCH
  // ==================================================

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchRoles();
    fetchPrivileges();
  }, [fetchRoles, fetchPrivileges]);

  // ==================================================
  // SEARCH
  // ==================================================

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return users;

    return users.filter((user) =>
      [
        user.name,
        user.username,
        user.email,
        user.phone,
      ].some((value) =>
        value?.toLowerCase().includes(search),
      ),
    );
  }, [users, searchTerm]);

  // ==================================================
  // GROUP PRIVILEGES BY MODULE
  // ==================================================

  const groupedPrivileges = useMemo(() => {
    const groups: Record<string, UserPrivilege[]> = {};

    for (const privilege of privileges) {
      const moduleName = privilege.module || "Other";

      if (!groups[moduleName]) {
        groups[moduleName] = [];
      }

      groups[moduleName].push(privilege);
    }

    return groups;
  }, [privileges]);

  // ==================================================
  // OPEN ADD DIALOG
  // ==================================================

  const openAddDialog = () => {
    setEditingUser(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setActiveTab("details");
    setFormOpen(true);
  };

  // ==================================================
  // OPEN EDIT DIALOG
  // ==================================================

  const openEditDialog = (user: User) => {
    setEditingUser(user);

    const assignedRoles =
      user.roles?.map((role) => role.id) || [];

    const directPrivileges =
      user.directPrivileges ?? user.privileges ?? [];

    setForm({
      password: "",
      name: user.name,
      username: user.username,
      email: user.email || "",
      phone: user.phone || "",
      status: user.status,
      roles: assignedRoles,
      privileges: directPrivileges.map(
        (privilege) => privilege.id,
      ),
    });

    setFormErrors({});
    setActiveTab("details");
    setFormOpen(true);
  };

  // ==================================================
  // CLOSE FORM
  // ==================================================

  const closeFormDialog = () => {
    if (saving) return;

    setFormOpen(false);
    setEditingUser(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  // ==================================================
  // UPDATE FORM FIELD
  // ==================================================

  const updateField = <K extends keyof UserForm>(
    field: K,
    value: UserForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  // ==================================================
  // TOGGLE ROLE
  // ==================================================

  const toggleRole = (roleId: string) => {
    setForm((previous) => ({
      ...previous,
      roles: previous.roles.includes(roleId)
        ? previous.roles.filter((id) => id !== roleId)
        : [...previous.roles, roleId],
    }));
  };

  // ==================================================
  // TOGGLE PRIVILEGE
  // ==================================================

  const togglePrivilege = (privilegeId: string) => {
    setForm((previous) => ({
      ...previous,
      privileges: previous.privileges.includes(privilegeId)
        ? previous.privileges.filter(
            (id) => id !== privilegeId,
          )
        : [...previous.privileges, privilegeId],
    }));
  };

  // ==================================================
  // TOGGLE ALL MODULE PRIVILEGES
  // ==================================================

  const toggleModulePrivileges = (
    modulePrivileges: UserPrivilege[],
  ) => {
    const moduleIds = modulePrivileges.map(
      (privilege) => privilege.id,
    );

    const allSelected = moduleIds.every((id) =>
      form.privileges.includes(id),
    );

    setForm((previous) => ({
      ...previous,
      privileges: allSelected
        ? previous.privileges.filter(
            (id) => !moduleIds.includes(id),
          )
        : [
            ...new Set([
              ...previous.privileges,
              ...moduleIds,
            ]),
          ],
    }));
  };

  // ==================================================
  // FORM VALIDATION
  // ==================================================

  const validateForm = (): boolean => {
    const errors: UserFormErrors = {};

    if (!editingUser && form.password.length < 8) {
      errors.password = "Password must contain at least 8 characters.";
    }

    if (form.name.trim().length < 3) {
      errors.name =
        "Name must contain at least 3 characters.";
    }

    if (
      !/^[a-zA-Z0-9_]{3,30}$/.test(
        form.username.trim(),
      )
    ) {
      errors.username =
        "Username must contain 3–30 letters, numbers or underscores.";
    }

    if (
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim(),
      )
    ) {
      errors.email = "Enter a valid email address.";
    }

    if (
      form.phone &&
      !/^(\+94|0)?7[0-9]{8}$/.test(
        form.phone.trim(),
      )
    ) {
      errors.phone = "Enter a valid Sri Lankan mobile number.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // ==================================================
  // SAVE USER
  // ==================================================

  const handleSaveUser = async () => {
    if (!validateForm()) {
      toast.error("Please correct the form errors.");
      return;
    }

    if (editingUser && !editingUser.id) {
      toast.error("User ID is missing."); 
console.error("Invalid editing user:", editingUser);
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        status: form.status,
      };

      const sameIds = (selected: string[], original: string[]) =>
        selected.length === original.length &&
        selected.every((id) => original.includes(id));

      const originalRoles = editingUser?.roles.map((role) => role.id) ?? [];
      const originalPrivileges = (
        editingUser?.directPrivileges ?? editingUser?.privileges ?? []
      ).map((privilege) => privilege.id);

      const relationshipChanges = {
        ...(!editingUser || !sameIds(form.roles, originalRoles)
          ? { roles: form.roles }
          : {}),
        ...(!editingUser || !sameIds(form.privileges, originalPrivileges)
          ? { privileges: form.privileges }
          : {}),
      };
      if (editingUser) {
        const response = await api.put(
          "/api/user",
          { ...payload, ...relationshipChanges },
          {
            params: {
              id: editingUser.id,
            },
          },
        );

        toast.success(
          response.data.message ||
            "User updated successfully.",
        );
      } else {
        const response = await api.post(
          "/api/user",
          { ...payload, ...relationshipChanges, password: form.password },
        );

        toast.success(
          response.data.message ||
            "User created successfully.",
        );
      }

      setFormOpen(false);
      setEditingUser(null);
      setForm(INITIAL_FORM);
      setFormErrors({});

      await fetchUsers();
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to save user.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // DELETE USER - OPEN DIALOG
  // ==================================================

  const openDeleteDialog = (user: User) => {
    setSelectedUser(user);
    setDeleteConfirmName("");
  };

  // ==================================================
  // DELETE USER - CLOSE DIALOG
  // ==================================================

  const closeDeleteDialog = () => {
    if (deleting) return;

    setSelectedUser(null);
    setDeleteConfirmName("");
  };

  // ==================================================
  // DELETE USER
  // ==================================================

  const handleDeleteUser = async () => {
    if (!selectedUser || !isUserNameMatched) {
      toast.error("Please enter the correct user name.");
      return;
    }

    try {
      setDeleting(true);

      const response = await api.delete("/api/user", {
        params: {
          id: selectedUser.id,
        },
      });

      toast.success(
        response.data.message ||
          "User deleted successfully.",
      );

      setSelectedUser(null);
      setDeleteConfirmName("");

      await fetchUsers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete user.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // ==================================================
  // PAGINATION
  // ==================================================

  const pageHref = (pageNumber: number) =>
    `/dashboard/administration/users?pageSize=${pageSize}&pageNumber=${pageNumber}`;

  const visiblePages = Array.from(
    { length: pagination.totalPages },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      page === 1 ||
      page === pagination.totalPages ||
      Math.abs(page - currentPage) <= 1,
  );

  // ==================================================
  // FORMAT DATE
  // ==================================================

  const formatDate = (date: string | null) => {
    if (!date) return "Never";

    return new Date(date).toLocaleString("en-LK", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==================================================
  // STATUS BADGE
  // ==================================================

  const getStatusBadge = (status: UserStatus) => {
    switch (status) {
      case "ACTIVE":
        return (
          <Badge className="bg-green-600 hover:bg-green-700">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Active
          </Badge>
        );

      case "INACTIVE":
        return (
          <Badge variant="secondary">
            <XCircle className="mr-1 h-3 w-3" />
            Inactive
          </Badge>
        );

      case "SUSPENDED":
        return (
          <Badge variant="destructive">
            <ShieldAlert className="mr-1 h-3 w-3" />
            Suspended
          </Badge>
        );

      default:
        return null;
    }
  };

  // ==================================================
  // PAGE UI
  // ==================================================

  return (
    <div className="flex min-h-full w-full flex-col gap-5 p-2 sm:p-4">

      {/* PAGE HEADER */}

      <div className="rounded-xl border bg-background p-4 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-3">
              <Users className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                User Management
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage system users, assign roles and control
                user privileges.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            <div className="rounded-lg border bg-muted/30 px-4 py-2">
              <p className="text-xs text-muted-foreground">
                Total Users
              </p>
              <p className="text-xl font-bold">
                {pagination.totalCount}
              </p>
            </div>

            <div className="rounded-lg border bg-muted/30 px-4 py-2">
              <p className="text-xs text-muted-foreground">
                Active Roles
              </p>
              <p className="text-xl font-bold">
                {roles.length}
              </p>
            </div>

            <div className="rounded-lg border bg-muted/30 px-4 py-2">
              <p className="text-xs text-muted-foreground">
                Active Privileges
              </p>
              <p className="text-xl font-bold">
                {privileges.length}
              </p>
            </div>

            <Button
              variant="outline"
              size="icon"
              title="Refresh data"
              onClick={() => {
                fetchUsers();
                fetchRoles();
                fetchPrivileges();
              }}
              disabled={loading}
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />
            </Button>

            <Button
              className="gap-2"
              onClick={openAddDialog}
            >
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </div>
        </div>
      </div>

      {/* SEARCH */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search name, username, email or phone..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4" />
          Role-Based Access Control
        </div>
      </div>

      {/* USERS TABLE */}

      <div className="w-full overflow-x-auto rounded-lg border bg-background">
        <Table className="min-w-[1250px]">
          <TableCaption className="py-4">
            Registered system users and their access permissions.
          </TableCaption>

          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-muted/50">
              <TableHead className="w-14">#</TableHead>
              <TableHead className="font-semibold">
                User Information
              </TableHead>
              <TableHead className="font-semibold">
                Contact
              </TableHead>
              <TableHead className="font-semibold">
                Assigned Roles
              </TableHead>
              <TableHead className="font-semibold">
                Direct Privileges
              </TableHead>
              <TableHead className="font-semibold">
                Status
              </TableHead>
              <TableHead className="font-semibold">
                Last Login
              </TableHead>
              <TableHead className="text-center font-semibold">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-32 text-center"
                >
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading users...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-32 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <UserRound className="h-8 w-8 opacity-40" />

                    <p>
                      {searchTerm
                        ? "No matching users found."
                        : "No users found."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user, index) => {
                const directPrivileges =
                  user.directPrivileges ??
                  user.privileges ??
                  [];

                return (
                  <TableRow
                    key={user.id}
                    className="transition-colors hover:bg-muted/40"
                  >
                    <TableCell className="text-muted-foreground">
                      {(currentPage - 1) * pageSize + index + 1}
                    </TableCell>

                    {/* USER INFORMATION */}

                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10">
                          {user.profileImage ? (
                            <img
                              src={user.profileImage}
                              alt={user.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound className="h-5 w-5 text-primary" />
                          )}
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="font-semibold">
                            {user.name}
                          </span>

                          <span className="text-xs text-muted-foreground">
                            @{user.username}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* CONTACT */}

                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {user.email && (
                          <div className="flex items-center gap-2 text-xs">
                            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                            {user.email}
                          </div>
                        )}

                        {user.phone && (
                          <div className="flex items-center gap-2 text-xs">
                            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                            {user.phone}
                          </div>
                        )}

                        {!user.email && !user.phone && (
                          <span className="text-xs text-muted-foreground">
                            No contact information
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* ROLES */}

                    <TableCell>
                      <div className="flex max-w-[200px] flex-wrap gap-1">
                        {user.roles?.length > 0 ? (
                          user.roles.map((role) => (
                            <Badge
                              key={role.id}
                              variant="outline"
                              className="gap-1"
                            >
                              <Shield className="h-3 w-3" />
                              {role.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No roles assigned
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* DIRECT PRIVILEGES */}

                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant="secondary"
                          className="w-fit"
                        >
                          {directPrivileges.length} direct
                        </Badge>

                        <span className="text-xs text-muted-foreground">
                          Independently assigned
                        </span>
                      </div>
                    </TableCell>

                    {/* STATUS */}

                    <TableCell>
                      {getStatusBadge(user.status)}
                    </TableCell>

                    {/* LAST LOGIN */}

                    <TableCell>
                      <div className="flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
                        <CalendarDays className="h-4 w-4" />
                        {formatDate(user.lastLogin)}
                      </div>
                    </TableCell>

                    {/* ACTIONS */}

                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="View user details"
                          aria-label={`View details for ${user.name}`}
                          onClick={() => setViewUserId(user.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit user and permissions"
                          onClick={() => openEditDialog(user)}
                        >
                          <Pen className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete user"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => openDeleteDialog(user)}
                          disabled={deleting}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}

      {!searchTerm && pagination.totalPages > 0 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={pageHref(
                  Math.max(1, currentPage - 1),
                )}
                aria-disabled={currentPage <= 1}
                className={
                  currentPage <= 1
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
              />
            </PaginationItem>

            {visiblePages.map((page, index) => (
              <div
                key={page}
                className="flex items-center"
              >
                {index > 0 &&
                  page - visiblePages[index - 1] > 1 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                <PaginationItem>
                  <PaginationLink
                    href={pageHref(page)}
                    isActive={page === currentPage}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              </div>
            ))}

            <PaginationItem>
              <PaginationNext
                href={pageHref(
                  Math.min(
                    pagination.totalPages,
                    currentPage + 1,
                  ),
                )}
                aria-disabled={
                  currentPage >= pagination.totalPages
                }
                className={
                  currentPage >= pagination.totalPages
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {viewUserId && (
        <UserDetailsDialog
          key={viewUserId}
          userId={viewUserId}
          roles={roles}
          onClose={() => setViewUserId(null)}
        />
      )}

      {/* ADD / EDIT USER DIALOG */}

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open) closeFormDialog();
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingUser ? (
                <Pen className="h-5 w-5" />
              ) : (
                <Plus className="h-5 w-5" />
              )}

              {editingUser ? "Edit User" : "Add New User"}
            </DialogTitle>

            <DialogDescription>
              Manage user information, roles and system privileges.
            </DialogDescription>
          </DialogHeader>

          {/* FORM TABS */}

          <div className="grid grid-cols-3 gap-2 border-b pb-3">
            <Button
              type="button"
              size="sm"
              variant={
                activeTab === "details"
                  ? "default"
                  : "outline"
              }
              onClick={() => setActiveTab("details")}
              className="gap-1"
            >
              <UserRound className="h-4 w-4" />
              Details
            </Button>

            <Button
              type="button"
              size="sm"
              variant={
                activeTab === "roles"
                  ? "default"
                  : "outline"
              }
              onClick={() => setActiveTab("roles")}
              className="gap-1"
            >
              <Shield className="h-4 w-4" />
              Roles ({form.roles.length})
            </Button>

            <Button
              type="button"
              size="sm"
              variant={
                activeTab === "privileges"
                  ? "default"
                  : "outline"
              }
              onClick={() => setActiveTab("privileges")}
              className="gap-1"
            >
              <KeyRound className="h-4 w-4" />
              Privileges ({form.privileges.length})
            </Button>
          </div>

          {/* DETAILS TAB */}

          {activeTab === "details" && (
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="user-name">
                  Full Name *
                </Label>

                <Input
                  id="user-name"
                  placeholder="Enter full name"
                  value={form.name}
                  disabled={saving}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                />

                {formErrors.name && (
                  <p className="text-xs text-destructive">
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">
                  Username *
                </Label>

                <Input
                  id="username"
                  placeholder="Enter username"
                  value={form.username}
                  disabled={saving}
                  onChange={(event) =>
                    updateField(
                      "username",
                      event.target.value,
                    )
                  }
                />

                {formErrors.username && (
                  <p className="text-xs text-destructive">
                    {formErrors.username}
                  </p>
                )}
              </div>

              {!editingUser && (
                <div className="space-y-2">
                  <Label htmlFor="user-password">Password *</Label>
                  <Input
                    id="user-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Enter at least 8 characters"
                    value={form.password}
                    disabled={saving}
                    aria-invalid={!!formErrors.password}
                    onChange={(event) =>
                      updateField("password", event.target.value)
                    }
                  />
                  {formErrors.password && (
                    <p className="text-xs text-destructive">
                      {formErrors.password}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="user-email">
                  Email Address
                </Label>

                <Input
                  id="user-email"
                  type="email"
                  placeholder="example@email.com"
                  value={form.email}
                  disabled={saving}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                />

                {formErrors.email && (
                  <p className="text-xs text-destructive">
                    {formErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-phone">
                  Phone Number
                </Label>

                <Input
                  id="user-phone"
                  placeholder="+94 77 123 4567"
                  value={form.phone}
                  disabled={saving}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                />

                {formErrors.phone && (
                  <p className="text-xs text-destructive">
                    {formErrors.phone}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Account Status</Label>

                <Select
                  value={form.status}
                  disabled={saving}
                  onValueChange={(value) =>
                    updateField(
                      "status",
                      value as UserStatus,
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>

                  <SelectContent>
                    {USER_STATUSES.filter((status) => editingUser || status !== "SUSPENDED").map((status) => (
                      <SelectItem
                        key={status}
                        value={status}
                      >
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* ROLES TAB */}

          {activeTab === "roles" && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />

                  <p className="text-sm font-semibold">
                    Assign User Roles
                  </p>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Select one or more active roles. Users inherit
                  privileges assigned to these roles.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Available Roles ({roles.length})
                </span>

                <Badge variant="secondary">
                  {form.roles.length} selected
                </Badge>
              </div>

              <div className="max-h-[350px] space-y-2 overflow-y-auto pr-2">
                {roles.length === 0 ? (
                  <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
                    No active roles available.
                  </div>
                ) : (
                  roles.map((role) => {
                    const isSuperAdmin =
                      role.name === "SUPER ADMIN";

                    return (
                      <label
                        key={role.id}
                        className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40"
                      >
                        <Checkbox
                          checked={form.roles.includes(role.id)}
                          disabled={saving}
                          onCheckedChange={() =>
                            toggleRole(role.id)
                          }
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {isSuperAdmin ? (
                              <LockKeyhole className="h-4 w-4 text-amber-600" />
                            ) : (
                              <ShieldCheck className="h-4 w-4 text-primary" />
                            )}

                            <span className="text-sm font-semibold">
                              {role.name}
                            </span>

                            {isSuperAdmin && (
                              <Badge variant="destructive">
                                Full Access
                              </Badge>
                            )}
                          </div>

                          {role.description && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {role.description}
                            </p>
                          )}

                          {isSuperAdmin && (
                            <p className="mt-2 text-xs text-amber-600">
                              Grants unrestricted system access.
                              Assign only to trusted administrators.
                            </p>
                          )}
                        </div>

                        {form.roles.includes(role.id) && (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        )}
                      </label>
                    );
                  })
                )}
              </div>

              <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                <strong>Note:</strong> Role privileges are inherited
                automatically. Removing a role does not remove
                separately assigned direct privileges.
              </div>
            </div>
          )}

          {/* PRIVILEGES TAB */}

          {activeTab === "privileges" && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-primary" />

                  <p className="text-sm font-semibold">
                    Assign Direct Privileges
                  </p>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Select individual privileges to grant directly
                  to this user, independently of roles.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Available Privileges ({privileges.length})
                </span>

                <Badge variant="secondary">
                  {form.privileges.length} selected
                </Badge>
              </div>

              <div className="max-h-[400px] space-y-4 overflow-y-auto pr-2">
                {Object.keys(groupedPrivileges).length === 0 ? (
                  <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
                    No active privileges available.
                  </div>
                ) : (
                  Object.entries(groupedPrivileges).map(
                    ([moduleName, modulePrivileges]) => {
                      const allSelected =
                        modulePrivileges.every((privilege) =>
                          form.privileges.includes(privilege.id),
                        );

                      const selectedCount =
                        modulePrivileges.filter((privilege) =>
                          form.privileges.includes(privilege.id),
                        ).length;

                      return (
                        <div
                          key={moduleName}
                          className="overflow-hidden rounded-lg border"
                        >
                          <div className="flex items-center justify-between bg-muted/40 p-3">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-primary" />

                              <span className="text-sm font-semibold">
                                {moduleName}
                              </span>

                              <Badge variant="outline">
                                {selectedCount}/
                                {modulePrivileges.length}
                              </Badge>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={saving}
                              onClick={() =>
                                toggleModulePrivileges(
                                  modulePrivileges,
                                )
                              }
                            >
                              {allSelected
                                ? "Deselect All"
                                : "Select All"}
                            </Button>
                          </div>

                          <div className="space-y-3 p-3">
                            {modulePrivileges.map(
                              (privilege) => {
                                const isSuperAdminPrivilege =
                                  privilege.name ===
                                  "superadmin:access";

                                return (
                                  <label
                                    key={privilege.id}
                                    className="flex cursor-pointer items-start gap-3"
                                  >
                                    <Checkbox
                                      checked={form.privileges.includes(
                                        privilege.id,
                                      )}
                                      disabled={saving}
                                      onCheckedChange={() =>
                                        togglePrivilege(
                                          privilege.id,
                                        )
                                      }
                                    />

                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-sm font-medium">
                                          {privilege.name}
                                        </p>

                                        {isSuperAdminPrivilege && (
                                          <Badge variant="destructive">
                                            Full Access
                                          </Badge>
                                        )}
                                      </div>

                                      {privilege.description && (
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                          {privilege.description}
                                        </p>
                                      )}
                                    </div>
                                  </label>
                                );
                              },
                            )}
                          </div>
                        </div>
                      );
                    },
                  )
                )}
              </div>

              <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                <strong>Important:</strong> Only directly assigned
                privileges are selected here. Privileges inherited
                through assigned roles are managed through the
                Roles tab.
              </div>
            </div>
          )}

          {/* FORM FOOTER */}

          <DialogFooter className="gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={closeFormDialog}
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={saving}
              onClick={handleSaveUser}
              className="gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  {editingUser ? (
                    <Pen className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}

                  {editingUser
                    ? "Update User"
                    : "Create User"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================ */}
      {/* DELETE USER CONFIRMATION DIALOG */}
      {/* ============================================ */}

      {selectedUser && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleting
            ) {
              closeDeleteDialog();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-user-dialog-title"
            aria-describedby="delete-user-dialog-description"
            className="w-full max-w-md overflow-hidden rounded-xl border bg-background shadow-2xl"
          >
            {/* DIALOG HEADER */}

            <div className="flex items-center justify-between border-b p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>

                <div>
                  <h2
                    id="delete-user-dialog-title"
                    className="text-lg font-bold"
                  >
                    Delete User
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    User deletion confirmation
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                disabled={deleting}
                onClick={closeDeleteDialog}
                title="Close dialog"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* DIALOG CONTENT */}

            <div className="space-y-5 p-5">
              {/* WARNING MESSAGE */}

              <div
                id="delete-user-dialog-description"
                className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                  <div>
                    <p className="text-sm font-semibold text-destructive">
                      Warning: User Deletion
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      You are about to delete this user.
                      Please review the user details and verify
                      the full name before continuing.
                    </p>
                  </div>
                </div>
              </div>

              {/* USER DETAILS */}

              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm font-semibold">
                    User Details
                  </span>
                </div>

                <div className="space-y-3">
                  {/* FULL NAME */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Full Name
                    </span>

                    <span className="text-right font-semibold">
                      {selectedUser.name}
                    </span>
                  </div>

                  {/* USERNAME */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Username
                    </span>

                    <span className="font-mono font-semibold">
                      @{selectedUser.username}
                    </span>
                  </div>

                  {/* EMAIL */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Email
                    </span>

                    <span className="max-w-[220px] break-all text-right">
                      {selectedUser.email || "—"}
                    </span>
                  </div>

                  {/* STATUS */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Status
                    </span>

                    {getStatusBadge(selectedUser.status)}
                  </div>

                  {/* ASSIGNED ROLES */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Assigned Roles
                    </span>

                    <span className="font-semibold">
                      {selectedUser.roles?.length || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* NAME VERIFICATION */}

              <div className="space-y-3">
                <div className="space-y-1">
                  <Label
                    htmlFor="delete-confirm-name"
                    className="text-sm font-semibold"
                  >
                    Confirm User Name

                    <span className="ml-1 text-destructive">
                      *
                    </span>
                  </Label>

                  <p className="text-xs text-muted-foreground">
                    To confirm deletion, type the exact full
                    name of the user below.
                  </p>
                </div>

                {/* INPUT FIELD */}

                <Input
                  id="delete-confirm-name"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter user's full name"
                  value={deleteConfirmName}
                  disabled={deleting}
                  onChange={(event) =>
                    setDeleteConfirmName(event.target.value)
                  }
                  className={
                    deleteConfirmName.length > 0 &&
                    !isUserNameMatched
                      ? "border-destructive focus-visible:ring-destructive"
                      : isUserNameMatched
                        ? "border-green-600 focus-visible:ring-green-600"
                        : ""
                  }
                />

                {/* VERIFICATION STATUS */}

                {deleteConfirmName.length > 0 && (
                  isUserNameMatched ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-green-600">
                      <CheckCircle2 className="h-4 w-4" />

                      User name verified successfully.
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-medium text-destructive">
                      <AlertTriangle className="h-4 w-4" />

                      User name does not match.
                    </div>
                  )
                )}

                {/* VERIFICATION INSTRUCTION */}

                {!isUserNameMatched && (
                  <p className="text-xs text-muted-foreground">
                    The Delete User button will be enabled
                    after the user name is verified.
                  </p>
                )}
              </div>
            </div>

            {/* DIALOG FOOTER */}

            <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 p-5 sm:flex-row sm:justify-end">
              {/* CANCEL */}

              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={closeDeleteDialog}
              >
                Cancel
              </Button>

              {/* CONFIRM DELETE */}

              <Button
                type="button"
                variant="destructive"
                disabled={
                  deleting || !isUserNameMatched
                }
                onClick={handleDeleteUser}
                className="gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete User
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ======================================================
// PAGE WRAPPER
// ======================================================

export default function UserRolesPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading user management...
        </div>
      }
    >
      <UserRolesPage />
    </Suspense>
  );
}
