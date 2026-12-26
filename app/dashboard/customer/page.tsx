
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import api from "@/lib/api";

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

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Users,
  Plus,
  RefreshCw,
  Pen,
  Phone,
  Mail,
  UserRound,
  MapPin,
  Wallet,
  Fuel,
  Receipt,
  Search,
  X,
  Trash2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  CreditCard,
  Building2,
  IdCard,
  ShieldCheck,
} from "lucide-react";

// ----------------------------------------------------
// Customer Type
// ----------------------------------------------------

type Customer = {
  id: string;
  customerNumber: string;
  name: string;
  businessName: string | null;
  nicNumber: string | null;
  tinNumber: string | null;
  phone: string;
  email: string | null;
  address: string | null;

  creditLimit: string | number;
  openingBalance: string | number;

  isActive: boolean;
  isDeleted: boolean;
  allowCredit: boolean;

  createdAt: string;
  updatedAt: string;

  _count: {
    sales: number;
    payments: number;
    receipts: number;
  };
};

// ----------------------------------------------------
// Pagination Type
// ----------------------------------------------------

type PaginationInfo = {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

function positiveInteger(value: string | null, fallback: number) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : fallback;
}

// ----------------------------------------------------
// Customer Page
// ----------------------------------------------------

function CustomerPage() {
  const router = useRouter();
  const parameters = useSearchParams();

  // --------------------------------------------------
  // URL Parameters
  // --------------------------------------------------

  const currentPage = positiveInteger(parameters.get("pageNumber"), 1);
  const pageSize = positiveInteger(parameters.get("pageSize"), 10);

  const search = parameters.get("search") || "";

  const active = parameters.get("isActive") || "all";

  // --------------------------------------------------
  // States
  // --------------------------------------------------

  const [customers, setCustomers] = useState<Customer[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    pageNumber: currentPage,
    pageSize,
    totalCount: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(search);

  // Delete states

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  const [deleteConfirmationName, setDeleteConfirmationName] =
    useState("");

  const [deletingCustomerId, setDeletingCustomerId] =
    useState<string | null>(null);

  // --------------------------------------------------
  // Customer Name Verification
  // --------------------------------------------------

  const isCustomerNameMatched =
    selectedCustomer !== null &&
    deleteConfirmationName.trim().toLowerCase() ===
      selectedCustomer.name.trim().toLowerCase();

  // --------------------------------------------------
  // Synchronize Search Input with URL
  // --------------------------------------------------

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // --------------------------------------------------
  // Fetch Customers
  // --------------------------------------------------

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/customer", {
        params: {
          pageNumber: currentPage,
          pageSize,

          ...(search && { search }),

          ...(active !== "all" && {
            isActive: active,
          }),
        },
      });

      setCustomers(response.data.data ?? response.data.customers ?? []);

      const metadata = response.data.pagination;
      setPagination({
        pageNumber: metadata?.currentPage ?? metadata?.pageNumber ?? currentPage,
        pageSize: metadata?.pageSize ?? pageSize,
        totalCount: metadata?.totalItems ?? metadata?.totalCount ?? 0,
        totalPages: metadata?.totalPages ?? 0,
      });
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load customers.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, search, active]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // --------------------------------------------------
  // Delete Customer
  // --------------------------------------------------

  const handleDeleteCustomer = async () => {
    if (!selectedCustomer) return;

    const customer = selectedCustomer;

    // Verify customer name

    if (
      deleteConfirmationName.trim().toLowerCase() !==
      customer.name.trim().toLowerCase()
    ) {
      toast.error("Customer name does not match.");
      return;
    }

    try {
      setDeletingCustomerId(customer.id);

      const response = await api.delete(
        `/api/customer?id=${encodeURIComponent(customer.id)}`,
      );

      toast.success(
        response.data.message ||
          "Customer moved to deleted records.",
      );

      setSelectedCustomer(null);
      setDeleteConfirmationName("");

      await fetchCustomers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete customer.",
      );
    } finally {
      setDeletingCustomerId(null);
    }
  };

  // --------------------------------------------------
  // Open Delete Dialog
  // --------------------------------------------------

  const openDeleteDialog = (customer: Customer) => {
    setDeleteConfirmationName("");
    setSelectedCustomer(customer);
  };

  // --------------------------------------------------
  // Close Delete Dialog
  // --------------------------------------------------

  const closeDeleteDialog = () => {
    if (deletingCustomerId !== null) return;

    setSelectedCustomer(null);
    setDeleteConfirmationName("");
  };

  // --------------------------------------------------
  // Search Customers
  // --------------------------------------------------

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();

    params.set("pageNumber", "1");
    params.set("pageSize", String(pageSize));

    if (searchInput.trim()) {
      params.set("search", searchInput.trim());
    }

    if (active !== "all") {
      params.set("isActive", active);
    }

    router.push(`/dashboard/customer?${params.toString()}`);
  };

  // --------------------------------------------------
  // Filter Customers
  // --------------------------------------------------

  const handleStatusFilter = (value: string) => {
    const params = new URLSearchParams();

    params.set("pageNumber", "1");
    params.set("pageSize", String(pageSize));

    if (search) {
      params.set("search", search);
    }

    if (value !== "all") {
      params.set("isActive", value);
    }

    router.push(`/dashboard/customer?${params.toString()}`);
  };

  // --------------------------------------------------
  // Clear Search and Filters
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchInput("");

    router.push(
      `/dashboard/customer?pageNumber=1&pageSize=${pageSize}`,
    );
  };

  // --------------------------------------------------
  // Pagination URL
  // --------------------------------------------------

  const pageHref = (pageNumber: number) => {
    const params = new URLSearchParams();

    params.set("pageNumber", String(pageNumber));
    params.set("pageSize", String(pageSize));

    if (search) {
      params.set("search", search);
    }

    if (active !== "all") {
      params.set("isActive", active);
    }

    return `/dashboard/customer?${params.toString()}`;
  };

  // --------------------------------------------------
  // Visible Pagination Pages
  // --------------------------------------------------

  const visiblePages = Array.from(
    { length: pagination.totalPages },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      page === 1 ||
      page === pagination.totalPages ||
      Math.abs(page - currentPage) <= 1,
  );

  // --------------------------------------------------
  // Format Currency
  // --------------------------------------------------

  const formatCurrency = (amount: string | number) => {
    const value = Number(amount);

    return `LKR ${Number.isFinite(value)
      ? value.toLocaleString("en-LK", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "0.00"}`;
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

          {/* Page Title */}

          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-3">
              <Users className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Customer Management
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage customers, credit limits, account balances
                and customer activities.
              </p>
            </div>
          </div>

          {/* Header Actions */}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* Total Customers */}

            <div className="rounded-lg border bg-muted/30 px-4 py-2">
              <p className="text-xs font-medium text-muted-foreground">
                Total Customers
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
              onClick={fetchCustomers}
              disabled={loading}
              title="Refresh customers"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />
            </Button>

            {/* Add Customer */}

            <Link href="/dashboard/customer/add-customer">
              <Button className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ============================================ */}
      {/* Search and Filters */}
      {/* ============================================ */}

      <div className="rounded-xl border bg-background p-4">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >

          {/* Search Input */}

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              placeholder="Search customer number, name, business, NIC, TIN, phone or email..."
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Status Filter */}

          <select
            value={active}
            onChange={(event) =>
              handleStatusFilter(event.target.value)
            }
            className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary sm:w-44"
          >
            <option value="all">All Customers</option>
            <option value="true">Active Customers</option>
            <option value="false">Inactive Customers</option>
          </select>

          {/* Search Button */}

          <Button type="submit" className="gap-2">
            <Search className="h-4 w-4" />
            Search
          </Button>

          {/* Clear Filters */}

          {(search || active !== "all" || searchInput) && (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </form>
      </div>

      {/* ============================================ */}
      {/* Customer Table */}
      {/* ============================================ */}

      <div className="w-full overflow-x-auto rounded-lg border bg-background">
        <Table className="min-w-[1600px]">

          <TableCaption className="py-4">
            A list of registered fuel station customers.
          </TableCaption>

          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-muted/50">

              <TableHead className="w-14">#</TableHead>

              <TableHead className="font-semibold">
                Customer Number
              </TableHead>

              <TableHead className="font-semibold">
                Customer Details
              </TableHead>

              <TableHead className="font-semibold">
                Contact Information
              </TableHead>

              <TableHead className="font-semibold">
                NIC Number
              </TableHead>

              <TableHead className="font-semibold">
                TIN Number
              </TableHead>

              <TableHead className="text-right font-semibold">
                Credit Limit
              </TableHead>

              <TableHead className="text-right font-semibold">
                Opening Balance
              </TableHead>

              <TableHead className="text-center font-semibold">
                Sales
              </TableHead>

              <TableHead className="text-center font-semibold">
                Payments
              </TableHead>

              <TableHead className="text-center font-semibold">
                Receipts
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

            {/* Loading */}

            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={13}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading customers...
                  </div>
                </TableCell>
              </TableRow>
            ) : customers.length === 0 ? (

              /* Empty State */

              <TableRow>
                <TableCell
                  colSpan={13}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Users className="h-8 w-8 opacity-40" />

                    <p>No customers found.</p>

                    <p className="text-xs">
                      Try changing your search or filter criteria.
                    </p>
                  </div>
                </TableCell>
              </TableRow>

            ) : (

              /* Customer Records */

              customers.map((item, index) => (
                <TableRow
                  key={item.id}
                  className="transition-colors hover:bg-muted/40"
                >

                  {/* Row Number */}

                  <TableCell className="text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>

                  {/* Customer Number */}

                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-sm font-medium">
                      {item.customerNumber}
                    </span>
                  </TableCell>

                  {/* Customer Details */}

                  <TableCell>
                    <div className="flex flex-col gap-1">

                      <span className="font-semibold">
                        {item.name}
                      </span>

                      {item.businessName && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Building2 className="h-3 w-3" />
                          {item.businessName}
                        </div>
                      )}

                      {item.allowCredit ? (
                        <div>
                          <Badge
                            variant="outline"
                            className="gap-1 text-xs text-green-600"
                          >
                            <CreditCard className="h-3 w-3" />
                            Credit Allowed
                          </Badge>
                        </div>
                      ) : (
                        <div>
                          <Badge
                            variant="secondary"
                            className="text-xs"
                          >
                            Cash Only
                          </Badge>
                        </div>
                      )}

                    </div>
                  </TableCell>

                  {/* Contact Information */}

                  <TableCell>
                    <div className="flex flex-col gap-2">

                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                        {item.phone}
                      </div>

                      {item.email && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="h-3.5 w-3.5" />
                          {item.email}
                        </div>
                      )}

                      {item.address && (
                        <div className="flex items-start gap-2 text-xs text-muted-foreground">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />

                          <span className="max-w-[200px] truncate">
                            {item.address}
                          </span>
                        </div>
                      )}

                    </div>
                  </TableCell>

                  {/* NIC Number */}

                  <TableCell>
                    {item.nicNumber ? (
                      <div className="flex items-center gap-2 text-sm">
                        <IdCard className="h-4 w-4 text-muted-foreground" />
                        {item.nicNumber}
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        —
                      </span>
                    )}
                  </TableCell>

                  {/* TIN Number */}

                  <TableCell>
                    {item.tinNumber ? (
                      <div className="flex items-center gap-2 text-sm">
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono font-medium">
                          {item.tinNumber}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        Not registered
                      </span>
                    )}
                  </TableCell>

                  {/* Credit Limit */}

                  <TableCell className="text-right">
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(item.creditLimit)}
                    </span>
                  </TableCell>

                  {/* Opening Balance */}

                  <TableCell className="text-right">
                    <span
                      className={`font-semibold tabular-nums ${
                        Number(item.openingBalance) > 0
                          ? "text-orange-600"
                          : Number(item.openingBalance) < 0
                            ? "text-green-600"
                            : ""
                      }`}
                    >
                      {formatCurrency(item.openingBalance)}
                    </span>
                  </TableCell>

                  {/* Sales */}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Fuel className="h-4 w-4 text-muted-foreground" />

                      <span className="font-semibold">
                        {item._count?.sales ?? 0}
                      </span>
                    </div>
                  </TableCell>

                  {/* Payments */}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Wallet className="h-4 w-4 text-muted-foreground" />

                      <span className="font-semibold">
                        {item._count?.payments ?? 0}
                      </span>
                    </div>
                  </TableCell>

                  {/* Receipts */}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Receipt className="h-4 w-4 text-muted-foreground" />

                      <span className="font-semibold">
                        {item._count?.receipts ?? 0}
                      </span>
                    </div>
                  </TableCell>

                  {/* Customer Status */}

                  <TableCell>
                    <Badge
                      variant={item.isActive ? "default" : "secondary"}
                    >
                      {item.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </TableCell>

                  {/* Actions */}

                  <TableCell>
                    <div className="flex items-center justify-center gap-2">

                      {/* Edit Customer */}

                      <Link
                        href={`/dashboard/customer/edit-customer?customerId=${item.id}`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit customer"
                        >
                          <Pen className="h-4 w-4" />
                        </Button>
                      </Link>

                      {/* Delete Customer */}

                      <Button
                        variant="ghost"
                        size="icon"
                        title="Soft delete customer"
                        aria-label={`Soft delete ${item.name}`}
                        disabled={deletingCustomerId !== null}
                        onClick={() => openDeleteDialog(item)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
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
        <div className="flex flex-col items-center justify-between gap-3 rounded-lg border bg-background p-3 sm:flex-row">

          {/* Pagination Information */}

          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {(currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-foreground">
              {Math.min(
                currentPage * pageSize,
                pagination.totalCount,
              )}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.totalCount}
            </span>{" "}
            customers
          </p>

          {/* Pagination Controls */}

          <Pagination className="mx-0 w-auto">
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
        </div>
      )}

      {/* ============================================ */}
      {/* Footer Information */}
      {/* ============================================ */}

      <div className="flex flex-col gap-1 px-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>Customer Management</span>

        <span>
          Last updated: {new Date().toLocaleDateString("en-LK")}
        </span>
      </div>

      {/* ============================================ */}
      {/* Delete Customer Confirmation Dialog */}
      {/* ============================================ */}

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingCustomerId === null
            ) {
              closeDeleteDialog();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-customer-title"
            aria-describedby="delete-customer-description"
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
                    id="delete-customer-title"
                    className="text-lg font-bold"
                  >
                    Delete Customer
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Customer deletion confirmation
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                disabled={deletingCustomerId !== null}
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
                id="delete-customer-description"
                className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
              >
                <div className="flex items-start gap-2">

                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                  <div>
                    <p className="text-sm font-semibold text-destructive">
                      Warning: Customer Deletion
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      You are about to remove this customer from
                      active customer lists. Existing sales, payments
                      and receipt history should be retained. Please
                      review the customer details and verify the
                      customer name before continuing.
                    </p>
                  </div>

                </div>
              </div>

              {/* Customer Details */}

              <div className="rounded-lg border bg-muted/30 p-4">

                <div className="mb-3 flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm font-semibold">
                    Customer Details
                  </span>
                </div>

                <div className="space-y-3">

                  {/* Customer Name */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Customer Name
                    </span>

                    <span className="text-right font-semibold">
                      {selectedCustomer.name}
                    </span>
                  </div>

                  {/* Customer Number */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Customer Number
                    </span>

                    <span className="font-mono font-semibold">
                      {selectedCustomer.customerNumber}
                    </span>
                  </div>

                  {/* TIN Number */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      TIN Number
                    </span>

                    <span className="font-mono font-semibold">
                      {selectedCustomer.tinNumber || "Not registered"}
                    </span>
                  </div>

                  {/* Phone */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Phone
                    </span>

                    <span className="font-semibold">
                      {selectedCustomer.phone}
                    </span>
                  </div>

                  {/* Credit Limit */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Credit Limit
                    </span>

                    <span className="font-semibold">
                      {formatCurrency(selectedCustomer.creditLimit)}
                    </span>
                  </div>

                </div>
              </div>

              {/* Customer Name Verification */}

              <div className="space-y-3">

                <div className="space-y-1">
                  <label
                    htmlFor="deleteCustomerName"
                    className="text-sm font-semibold"
                  >
                    Confirm Customer Name
                    <span className="ml-1 text-destructive">*</span>
                  </label>

                  <p className="text-xs text-muted-foreground">
                    To confirm deletion, type the exact customer
                    name in the box below.
                  </p>
                </div>

                {/* Input Field */}

                <input
                  id="deleteCustomerName"
                  type="text"
                  autoComplete="off"
                  autoFocus
                  spellCheck={false}
                  placeholder="Enter customer name"
                  value={deleteConfirmationName}
                  disabled={deletingCustomerId !== null}
                  onChange={(event) =>
                    setDeleteConfirmationName(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      isCustomerNameMatched &&
                      deletingCustomerId === null
                    ) {
                      handleDeleteCustomer();
                    }
                  }}
                  className={`h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-all focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                    deleteConfirmationName.length > 0 &&
                    !isCustomerNameMatched
                      ? "border-destructive focus:ring-destructive"
                      : isCustomerNameMatched
                        ? "border-green-600 focus:ring-green-600"
                        : ""
                  }`}
                />

                {/* Verification Status */}

                {deleteConfirmationName.length > 0 &&
                  (isCustomerNameMatched ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Customer name verified successfully.
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-medium text-destructive">
                      <AlertTriangle className="h-4 w-4" />
                      Customer name does not match.
                    </div>
                  ))}

                {/* Verification Instruction */}

                {!isCustomerNameMatched && (
                  <p className="text-xs text-muted-foreground">
                    The Delete Customer button will be enabled
                    after the customer name is verified.
                  </p>
                )}

              </div>
            </div>

            {/* Dialog Footer */}

            <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 p-5 sm:flex-row sm:justify-end">

              {/* Cancel */}

              <Button
                variant="outline"
                disabled={deletingCustomerId !== null}
                onClick={closeDeleteDialog}
              >
                Cancel
              </Button>

              {/* Confirm Delete */}

              <Button
                variant="destructive"
                disabled={
                  deletingCustomerId !== null ||
                  !isCustomerNameMatched
                }
                onClick={handleDeleteCustomer}
                className="gap-2"
              >
                {deletingCustomerId === selectedCustomer.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Customer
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

// ----------------------------------------------------
// Page Wrapper
// ----------------------------------------------------

export default function CustomerPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading customers...
        </div>
      }
    >
      <CustomerPage />
    </Suspense>
  );
}
