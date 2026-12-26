
"use client";

import toast from "react-hot-toast";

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
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";

import api from "@/lib/api";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import Link from "next/link";

import {
  Pen,
  Users,
  Plus,
  RefreshCw,
  UserRound,
  Phone,
  Mail,
  CalendarDays,
  Wallet,
  Trash2,
  AlertTriangle,
  Loader2,
  X,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

// --------------------------------------------------
// Employee Type
// --------------------------------------------------

type Employee = {
  id: string;
  employeeNumber: string;
  fullName: string;
  nicNumber: string | null;
  phone: string | null;
  address: string | null;
  email: string | null;
  jobPosition: string;
  joiningDate: string;
  status: string;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  basicSalary: string | number;
  bankName: string | null;
  bankBranch: string | null;
  bankAccount: string | null;
  userId: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
};

type PaginationInfo = {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

// --------------------------------------------------
// Employee Page
// --------------------------------------------------

function EmployeePage() {
  const parameters = useSearchParams();

  const currentPage = Math.max(
    1,
    Number(parameters.get("pageNumber") || 1)
  );

  const pageSize = Math.max(
    1,
    Number(parameters.get("pageSize") || 10)
  );

  // Employee Data

  const [employees, setEmployees] = useState<Employee[]>([]);

  const [pagination, setPagination] =
    useState<PaginationInfo>({
      pageNumber: currentPage,
      pageSize,
      totalCount: 0,
      totalPages: 0,
    });

  const [loading, setLoading] = useState(true);

  // Delete Confirmation State

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [confirmEmployeeName, setConfirmEmployeeName] =
    useState("");

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  // --------------------------------------------------
  // Employee Name Verification
  // --------------------------------------------------

  const isEmployeeNameMatched =
    selectedEmployee !== null &&
    confirmEmployeeName.trim().toLowerCase() ===
      selectedEmployee.fullName.trim().toLowerCase();

  // --------------------------------------------------
  // Fetch Employees
  // --------------------------------------------------

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/employee", {
        params: {
          pageNumber: currentPage,
          pageSize,
        },
      });

      setEmployees(response.data.employees);
      setPagination(response.data.pagination);

    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load employees."
      );

    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // --------------------------------------------------
  // Open Delete Confirmation
  // --------------------------------------------------

  const openDeleteDialog = (employee: Employee) => {
    setConfirmEmployeeName("");
    setSelectedEmployee(employee);
  };

  // --------------------------------------------------
  // Close Delete Confirmation
  // --------------------------------------------------

  const closeDeleteDialog = () => {
    if (deletingId !== null) return;

    setSelectedEmployee(null);
    setConfirmEmployeeName("");
  };

  // --------------------------------------------------
  // Delete Employee
  // --------------------------------------------------

  const handleDeleteEmployee = async () => {
    if (!selectedEmployee || !isEmployeeNameMatched) {
      toast.error("Please enter the correct employee name.");
      return;
    }

    const employeeId = selectedEmployee.id;

    try {
      setDeletingId(employeeId);

      const response = await api.delete("/api/employee", {
        params: {
          id: employeeId,
        },
      });

      toast.success(
        response.data.message ||
          "Employee deleted successfully."
      );

      // Close Dialog

      setSelectedEmployee(null);
      setConfirmEmployeeName("");

      // Refresh Employee List

      await fetchEmployees();

    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete employee."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // --------------------------------------------------
  // Pagination URL
  // --------------------------------------------------

  const pageHref = (pageNumber: number) =>
    `/dashboard/employee?pageSize=${pageSize}&pageNumber=${pageNumber}`;

  const visiblePages = Array.from(
    { length: pagination.totalPages },
    (_, index) => index + 1
  ).filter(
    (page) =>
      page === 1 ||
      page === pagination.totalPages ||
      Math.abs(page - currentPage) <= 1
  );

  // --------------------------------------------------
  // Format Salary
  // --------------------------------------------------

  const formatSalary = (salary: string | number) => {
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(salary));
  };

  // --------------------------------------------------
  // Format Date
  // --------------------------------------------------

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-LK", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  // --------------------------------------------------
  // Page UI
  // --------------------------------------------------

  return (
    <div className="flex min-h-full w-full flex-col gap-5 p-2 sm:p-4">

      {/* ============================================ */}
      {/* Page Header */}
      {/* ============================================ */}

      <div className="rounded-xl border bg-background p-4 sm:p-6">

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-primary/10 p-3">
              <Users className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Employee Management
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage employee information, job positions and salaries.
              </p>

            </div>

          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* Total Employees */}

            <div className="rounded-lg border bg-muted/30 px-4 py-2">

              <p className="text-xs font-medium text-muted-foreground">
                Total Employees
              </p>

              <p className="text-xl font-bold">
                {pagination.totalCount}
              </p>

            </div>

            {/* Current Page */}

            <div className="rounded-lg border bg-muted/30 px-4 py-2">

              <p className="text-xs font-medium text-muted-foreground">
                Current Page
              </p>

              <p className="text-xl font-bold">
                {pagination.totalPages === 0
                  ? "0 / 0"
                  : `${currentPage} / ${pagination.totalPages}`}
              </p>

            </div>

            {/* Refresh */}

            <Button
              variant="outline"
              size="icon"
              onClick={fetchEmployees}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />
            </Button>

            {/* Add Employee */}

            <Link href="/dashboard/employee/add-employee">
              <Button className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Employee
              </Button>
            </Link>

          </div>

        </div>

      </div>

      {/* ============================================ */}
      {/* Employee Table */}
      {/* ============================================ */}

      <div className="w-full overflow-x-auto rounded-lg border bg-background">

        <Table className="min-w-[1250px]">

          <TableCaption className="py-4">
            A list of registered employees.
          </TableCaption>

          <TableHeader className="bg-muted/50">

            <TableRow className="hover:bg-muted/50">

              <TableHead className="w-14">
                #
              </TableHead>

              <TableHead className="font-semibold">
                Employee No.
              </TableHead>

              <TableHead className="font-semibold">
                Employee Name
              </TableHead>

              <TableHead className="font-semibold">
                NIC Number
              </TableHead>

              <TableHead className="font-semibold">
                Contact Information
              </TableHead>

              <TableHead className="font-semibold">
                Job Position
              </TableHead>

              <TableHead className="font-semibold">
                Joining Date
              </TableHead>

              <TableHead className="font-semibold">
                Basic Salary
              </TableHead>

              <TableHead className="font-semibold">
                Status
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
                  colSpan={10}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading employees...
                  </div>
                </TableCell>
              </TableRow>

            ) : employees.length === 0 ? (

              <TableRow>
                <TableCell
                  colSpan={10}
                  className="h-32 text-center text-muted-foreground"
                >

                  <div className="flex flex-col items-center gap-2">

                    <UserRound className="h-8 w-8 opacity-40" />

                    <p>No employees found.</p>

                  </div>

                </TableCell>
              </TableRow>

            ) : (

              employees.map((item, index) => (

                <TableRow
                  key={item.id}
                  className="transition-colors hover:bg-muted/40"
                >

                  {/* Row Number */}

                  <TableCell className="text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>

                  {/* Employee Number */}

                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-sm font-medium">
                      {item.employeeNumber}
                    </span>
                  </TableCell>

                  {/* Employee Name */}

                  <TableCell>
                    <div className="flex flex-col gap-1">

                      <span className="font-semibold">
                        {item.fullName}
                      </span>

                      {item.email && (
                        <span className="text-xs text-muted-foreground">
                          {item.email}
                        </span>
                      )}

                    </div>
                  </TableCell>

                  {/* NIC */}

                  <TableCell className="text-sm">
                    {item.nicNumber || "—"}
                  </TableCell>

                  {/* Contact Information */}

                  <TableCell>

                    <div className="flex flex-col gap-1">

                      {item.phone ? (

                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                          {item.phone}
                        </div>

                      ) : (

                        <span className="text-sm text-muted-foreground">
                          No phone
                        </span>

                      )}

                      {item.email && (

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="h-3.5 w-3.5" />
                          {item.email}
                        </div>

                      )}

                    </div>

                  </TableCell>

                  {/* Job Position */}

                  <TableCell>
                    <Badge variant="outline">
                      {item.jobPosition}
                    </Badge>
                  </TableCell>

                  {/* Joining Date */}

                  <TableCell className="whitespace-nowrap">

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">

                      <CalendarDays className="h-4 w-4" />

                      {formatDate(item.joiningDate)}

                    </div>

                  </TableCell>

                  {/* Basic Salary */}

                  <TableCell>

                    <div className="flex items-center gap-2 font-semibold text-green-600">

                      <Wallet className="h-4 w-4" />

                      {formatSalary(item.basicSalary)}

                    </div>

                  </TableCell>

                  {/* Status */}

                  <TableCell>

                    <Badge
                      variant={
                        item.status === "ACTIVE"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {item.status}
                    </Badge>

                  </TableCell>

                  {/* Actions */}

                  <TableCell>

                    <div className="flex items-center justify-center gap-2">

                      {/* Edit Employee */}

                      <Link
                        href={`/dashboard/employee/edit-employee?employeeId=${item.id}`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit employee"
                        >
                          <Pen className="h-4 w-4" />
                        </Button>
                      </Link>

                      {/* Delete Employee */}

                      <Button
                        variant="ghost"
                        size="icon"
                        title="Delete employee"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => openDeleteDialog(item)}
                        disabled={deletingId !== null}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>

                    </div>

                  </TableCell>

                </TableRow>

              ))

            )}

          </TableBody>

        </Table>

      </div>

      {/* ============================================ */}
      {/* Pagination */}
      {/* ============================================ */}

      {pagination.totalPages > 0 && (

        <Pagination>

          <PaginationContent>

            {/* Previous */}

            <PaginationItem>

              <PaginationPrevious
                href={pageHref(Math.max(1, currentPage - 1))}
                aria-disabled={currentPage <= 1}
                className={
                  currentPage <= 1
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
              />

            </PaginationItem>

            {/* Page Numbers */}

            {visiblePages.map((page, index) => (

              <div key={page} className="flex items-center">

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

            {/* Next */}

            <PaginationItem>

              <PaginationNext
                href={pageHref(
                  Math.min(
                    pagination.totalPages,
                    currentPage + 1
                  )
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

      {/* ============================================ */}
      {/* Delete Employee Confirmation Dialog */}
      {/* ============================================ */}

      {selectedEmployee && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingId === null
            ) {
              closeDeleteDialog();
            }
          }}
        >

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            className="w-full max-w-md overflow-hidden rounded-xl border bg-background shadow-2xl"
          >

            {/* Dialog Header */}

            <div className="flex items-center justify-between border-b p-5">

              <div className="flex items-center gap-3">

                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>

                <div>

                  <h2
                    id="delete-dialog-title"
                    className="text-lg font-bold"
                  >
                    Delete Employee
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Permanent deletion confirmation
                  </p>

                </div>

              </div>

              <Button
                variant="ghost"
                size="icon"
                disabled={deletingId !== null}
                onClick={closeDeleteDialog}
                title="Close dialog"
              >
                <X className="h-4 w-4" />
              </Button>

            </div>

            {/* Dialog Content */}

            <div className="space-y-5 p-5">

              {/* Warning Message */}

              <div
                id="delete-dialog-description"
                className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
              >

                <div className="flex items-start gap-2">

                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                  <div>

                    <p className="text-sm font-semibold text-destructive">
                      Warning: Employee Deletion
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      You are about to delete this employee.
                      Please review the employee details and
                      verify the employee name before continuing.
                    </p>

                  </div>

                </div>

              </div>

              {/* Employee Details */}

              <div className="rounded-lg border bg-muted/30 p-4">

                <div className="mb-3 flex items-center gap-2">

                  <UserRound className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm font-semibold">
                    Employee Details
                  </span>

                </div>

                <div className="space-y-3">

                  {/* Employee Name */}

                  <div className="flex justify-between gap-3 text-sm">

                    <span className="text-muted-foreground">
                      Employee Name
                    </span>

                    <span className="text-right font-semibold">
                      {selectedEmployee.fullName}
                    </span>

                  </div>

                  {/* Employee Number */}

                  <div className="flex justify-between gap-3 text-sm">

                    <span className="text-muted-foreground">
                      Employee Number
                    </span>

                    <span className="font-mono font-semibold">
                      {selectedEmployee.employeeNumber}
                    </span>

                  </div>

                  {/* Job Position */}

                  <div className="flex justify-between gap-3 text-sm">

                    <span className="text-muted-foreground">
                      Job Position
                    </span>

                    <span className="text-right font-medium">
                      {selectedEmployee.jobPosition}
                    </span>

                  </div>

                </div>

              </div>

              {/* Employee Name Verification */}

              <div className="space-y-3">

                <div className="space-y-1">

                  <label
                    htmlFor="confirm-employee-name"
                    className="text-sm font-semibold"
                  >
                    Confirm Employee Name
                    <span className="ml-1 text-destructive">
                      *
                    </span>
                  </label>

                  <p className="text-xs text-muted-foreground">
                    To confirm deletion, type the following
                    employee name in the box below.
                  </p>

                </div>

                <input
                  id="confirm-employee-name"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter employee full name"
                  value={confirmEmployeeName}
                  disabled={deletingId !== null}
                  onChange={(event) =>
                    setConfirmEmployeeName(event.target.value)
                  }
                  className={`h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-all focus:ring-2 focus:ring-ring ${
                    confirmEmployeeName.length > 0 &&
                    !isEmployeeNameMatched
                      ? "border-destructive focus:ring-destructive"
                      : isEmployeeNameMatched
                        ? "border-green-600 focus:ring-green-600"
                        : ""
                  }`}
                />

                {/* Verification Status */}

                {confirmEmployeeName.length > 0 && (

                  isEmployeeNameMatched ? (

                    <div className="flex items-center gap-2 text-xs font-medium text-green-600">

                      <CheckCircle2 className="h-4 w-4" />

                      Employee name verified successfully.

                    </div>

                  ) : (

                    <div className="flex items-center gap-2 text-xs font-medium text-destructive">

                      <AlertTriangle className="h-4 w-4" />

                      Employee name does not match.

                    </div>

                  )

                )}

                {/* Verification Instruction */}

                {!isEmployeeNameMatched && (
                  <p className="text-xs text-muted-foreground">
                    The Delete Employee button will be enabled
                    after the employee name is verified.
                  </p>
                )}

              </div>

            </div>

            {/* Dialog Footer */}

            <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 p-5 sm:flex-row sm:justify-end">

              {/* Cancel */}

              <Button
                variant="outline"
                disabled={deletingId !== null}
                onClick={closeDeleteDialog}
              >
                Cancel
              </Button>

              {/* Confirm Delete */}

              <Button
                variant="destructive"
                disabled={
                  deletingId !== null ||
                  !isEmployeeNameMatched
                }
                onClick={handleDeleteEmployee}
                className="gap-2"
              >

                {deletingId === selectedEmployee.id ? (

                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>

                ) : (

                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Employee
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

// --------------------------------------------------
// Page Wrapper
// --------------------------------------------------

export default function EmployeePageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading employees...
        </div>
      }
    >
      <EmployeePage />
    </Suspense>
  );
}
