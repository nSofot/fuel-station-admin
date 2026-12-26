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
  Building2,
  Plus,
  RefreshCw,
  Pen,
  Phone,
  Mail,
  UserRound,
  MapPin,
  Fuel,
  Truck,
  Wallet,
  Star,
  Search,
  X,
  Trash2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";

// ----------------------------------------------------
// Supplier Type
// ----------------------------------------------------

type Supplier = {
  id: string;
  supplierCode: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  _count: {
    purchaseOrders: number;
    deliveries: number;
    payments: number;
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

// ----------------------------------------------------
// Supplier Page
// ----------------------------------------------------

function SupplierPage() {
  const router = useRouter();
  const parameters = useSearchParams();

  // --------------------------------------------------
  // URL Parameters
  // --------------------------------------------------

  const currentPage = Math.max(1, Number(parameters.get("pageNumber") || 1));

  const pageSize = Math.max(1, Number(parameters.get("pageSize") || 10));

  const search = parameters.get("search") || "";

  const active = parameters.get("isActive") || "all";

  // --------------------------------------------------
  // States
  // --------------------------------------------------

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    pageNumber: currentPage,
    pageSize,
    totalCount: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(search);

  // Delete states

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null,
  );

  const [deleteConfirmationName, setDeleteConfirmationName] = useState("");

  const [deletingSupplierId, setDeletingSupplierId] = useState<string | null>(
    null,
  );

  // --------------------------------------------------
  // Name Verification
  // --------------------------------------------------

  const isSupplierNameMatched =
    selectedSupplier !== null &&
    deleteConfirmationName.trim().toLowerCase() ===
      selectedSupplier.name.trim().toLowerCase();

  // --------------------------------------------------
  // Synchronize Search Input with URL
  // --------------------------------------------------

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // --------------------------------------------------
  // Fetch Suppliers
  // --------------------------------------------------

  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/supplier", {
        params: {
          pageNumber: currentPage,
          pageSize,

          ...(search && { search }),

          ...(active !== "all" && {
            isActive: active,
          }),
        },
      });

      setSuppliers(response.data.suppliers || []);

      setPagination(
        response.data.pagination || {
          pageNumber: currentPage,
          pageSize,
          totalCount: 0,
          totalPages: 0,
        },
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load suppliers.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, search, active]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // --------------------------------------------------
  // Delete Supplier
  // --------------------------------------------------

  const handleDeleteSupplier = async () => {
    if (!selectedSupplier) return;

    const supplier = selectedSupplier;

    // Verify supplier name

    if (
      deleteConfirmationName.trim().toLowerCase() !==
      supplier.name.trim().toLowerCase()
    ) {
      toast.error("Supplier name does not match.");
      return;
    }

    try {
      setDeletingSupplierId(supplier.id);

      const response = await api.delete(
        `/api/supplier?id=${encodeURIComponent(supplier.id)}`,
      );

      toast.success(
        response.data.message || "Supplier moved to deleted records.",
      );

      setSelectedSupplier(null);
      setDeleteConfirmationName("");

      await fetchSuppliers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to delete supplier.",
      );
    } finally {
      setDeletingSupplierId(null);
    }
  };

  // --------------------------------------------------
  // Open Delete Dialog
  // --------------------------------------------------

  const openDeleteDialog = (supplier: Supplier) => {
    setDeleteConfirmationName("");
    setSelectedSupplier(supplier);
  };

  // --------------------------------------------------
  // Close Delete Dialog
  // --------------------------------------------------

  const closeDeleteDialog = () => {
    if (deletingSupplierId !== null) return;

    setSelectedSupplier(null);
    setDeleteConfirmationName("");
  };

  // --------------------------------------------------
  // Search Suppliers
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

    router.push(`/dashboard/suppliers?${params.toString()}`);
  };

  // --------------------------------------------------
  // Filter Suppliers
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

    router.push(`/dashboard/suppliers?${params.toString()}`);
  };

  // --------------------------------------------------
  // Clear Search and Filters
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchInput("");

    router.push(`/dashboard/suppliers?pageNumber=1&pageSize=${pageSize}`);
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

    return `/dashboard/suppliers?${params.toString()}`;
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
              <Building2 className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Supplier Management
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage fuel suppliers, contact information and supplier
                activities.
              </p>
            </div>
          </div>

          {/* Header Actions */}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Total Suppliers */}

            <div className="rounded-lg border bg-muted/30 px-4 py-2">
              <p className="text-xs font-medium text-muted-foreground">
                Total Suppliers
              </p>

              <p className="text-xl font-bold">{pagination.totalCount}</p>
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
              onClick={fetchSuppliers}
              disabled={loading}
              title="Refresh suppliers"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
            </Button>

            {/* Add Supplier */}

            <Link href="/dashboard/suppliers/add-supplier">
              <Button className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Supplier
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
              placeholder="Search supplier code, name, contact, phone or email..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="h-10 w-full rounded-md border bg-background pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Status Filter */}

          <select
            value={active}
            onChange={(event) => handleStatusFilter(event.target.value)}
            className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary sm:w-44"
          >
            <option value="all">All Suppliers</option>
            <option value="true">Active Suppliers</option>
            <option value="false">Inactive Suppliers</option>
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
      {/* Supplier Table */}
      {/* ============================================ */}

      <div className="w-full overflow-x-auto rounded-lg border bg-background">
        <Table className="min-w-[1200px]">
          <TableCaption className="py-4">
            A list of registered fuel suppliers.
          </TableCaption>

          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-muted/50">
              <TableHead className="w-14">#</TableHead>

              <TableHead className="font-semibold">Supplier Code</TableHead>

              <TableHead className="font-semibold">Supplier Name</TableHead>

              <TableHead className="font-semibold">Contact Person</TableHead>

              <TableHead className="font-semibold">
                Contact Information
              </TableHead>

              <TableHead className="text-center font-semibold">
                Purchase Orders
              </TableHead>

              <TableHead className="text-center font-semibold">
                Deliveries
              </TableHead>

              <TableHead className="text-center font-semibold">
                Payments
              </TableHead>

              <TableHead className="font-semibold">Status</TableHead>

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
                  colSpan={10}
                  className="h-32 text-center text-muted-foreground"
                >
                  Loading suppliers...
                </TableCell>
              </TableRow>
            ) : suppliers.length === 0 ? (
              /* Empty State */

              <TableRow>
                <TableCell
                  colSpan={10}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Building2 className="h-8 w-8 opacity-40" />

                    <p>No suppliers found.</p>

                    <p className="text-xs">
                      Try changing your search or filter criteria.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              /* Supplier Records */

              suppliers.map((item, index) => (
                <TableRow
                  key={item.id}
                  className="transition-colors hover:bg-muted/40"
                >
                  {/* Row Number */}

                  <TableCell className="text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>

                  {/* Supplier Code */}

                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-sm font-medium">
                      {item.supplierCode}
                    </span>
                  </TableCell>

                  {/* Supplier Name */}

                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold">{item.name}</span>

                      {item.isPrimary && (
                        <div>
                          <Badge className="gap-1 text-xs">
                            <Star className="h-3 w-3" />
                            Primary Supplier
                          </Badge>
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Contact Person */}

                  <TableCell>
                    {item.contactPerson ? (
                      <div className="flex items-center gap-2 text-sm">
                        <UserRound className="h-4 w-4 text-muted-foreground" />

                        {item.contactPerson}
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  {/* Contact Information */}

                  <TableCell>
                    <div className="flex flex-col gap-2">
                      {/* Phone */}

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

                      {/* Email */}

                      {item.email && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="h-3.5 w-3.5" />
                          {item.email}
                        </div>
                      )}

                      {/* Address */}

                      {item.address && (
                        <div className="flex items-start gap-2 text-xs text-muted-foreground">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />

                          <span className="max-w-[220px] truncate">
                            {item.address}
                          </span>
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Purchase Orders */}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Wallet className="h-4 w-4 text-muted-foreground" />

                      <span className="font-semibold">
                        {item._count.purchaseOrders}
                      </span>
                    </div>
                  </TableCell>

                  {/* Fuel Deliveries */}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Truck className="h-4 w-4 text-muted-foreground" />

                      <span className="font-semibold">
                        {item._count.deliveries}
                      </span>
                    </div>
                  </TableCell>

                  {/* Supplier Payments */}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Fuel className="h-4 w-4 text-muted-foreground" />

                      <span className="font-semibold">
                        {item._count.payments}
                      </span>
                    </div>
                  </TableCell>

                  {/* Supplier Status */}

                  <TableCell>
                    <Badge variant={item.isActive ? "default" : "secondary"}>
                      {item.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </TableCell>

                  {/* Actions */}

                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      {/* Edit Supplier */}

                      <Link
                        href={`/dashboard/suppliers/edit-supplier?supplierId=${item.id}`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit supplier"
                        >
                          <Pen className="h-4 w-4" />
                        </Button>
                      </Link>

                      {/* Delete Supplier */}

                      <Button
                        variant="ghost"
                        size="icon"
                        title="Soft delete supplier"
                        aria-label={`Soft delete ${item.name}`}
                        disabled={deletingSupplierId !== null}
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
              {Math.min(currentPage * pageSize, pagination.totalCount)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.totalCount}
            </span>{" "}
            suppliers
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
                  {index > 0 && page - visiblePages[index - 1] > 1 && (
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
                    Math.min(pagination.totalPages, currentPage + 1),
                  )}
                  aria-disabled={currentPage >= pagination.totalPages}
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
        <span>Supplier Management</span>

        <span>Last updated: {new Date().toLocaleDateString("en-LK")}</span>
      </div>

      {/* ============================================ */}
      {/* Delete Supplier Confirmation Dialog */}
      {/* ============================================ */}

      {selectedSupplier && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingSupplierId === null
            ) {
              closeDeleteDialog();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-supplier-title"
            aria-describedby="delete-supplier-description"
            className="w-full max-w-md overflow-hidden rounded-xl border bg-background shadow-2xl"
          >
            {/* Dialog Header */}

            <div className="flex items-center justify-between border-b p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>

                <div>
                  <h2 id="delete-supplier-title" className="text-lg font-bold">
                    Delete Supplier
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Supplier deletion confirmation
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                disabled={deletingSupplierId !== null}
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
                id="delete-supplier-description"
                className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                  <div>
                    <p className="text-sm font-semibold text-destructive">
                      Warning: Supplier Deletion
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      You are about to remove this supplier from active supplier
                      lists. Existing purchase orders, deliveries and payment
                      history will be retained. Please review the supplier
                      details and verify the supplier name before continuing.
                    </p>
                  </div>
                </div>
              </div>

              {/* Supplier Details */}

              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm font-semibold">
                    Supplier Details
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Supplier Name */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Supplier Name</span>

                    <span className="text-right font-semibold">
                      {selectedSupplier.name}
                    </span>
                  </div>

                  {/* Supplier Code */}

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Supplier Code</span>

                    <span className="font-mono font-semibold">
                      {selectedSupplier.supplierCode}
                    </span>
                  </div>

                </div>
              </div>

              {/* Supplier Name Verification */}

              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="deleteSupplierName"
                    className="text-sm font-semibold"
                  >
                    Confirm Supplier Name
                    <span className="ml-1 text-destructive">*</span>
                  </label>

                  <p className="text-xs text-muted-foreground">
                    To confirm deletion, type the exact supplier name in the box
                    below.
                  </p>
                </div>

                {/* Input Field */}

                <input
                  id="deleteSupplierName"
                  type="text"
                  autoComplete="off"
                  autoFocus
                  spellCheck={false}
                  placeholder="Enter supplier name"
                  value={deleteConfirmationName}
                  disabled={deletingSupplierId !== null}
                  onChange={(event) =>
                    setDeleteConfirmationName(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      isSupplierNameMatched &&
                      deletingSupplierId === null
                    ) {
                      handleDeleteSupplier();
                    }
                  }}
                  className={`h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-all focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                    deleteConfirmationName.length > 0 && !isSupplierNameMatched
                      ? "border-destructive focus:ring-destructive"
                      : isSupplierNameMatched
                        ? "border-green-600 focus:ring-green-600"
                        : ""
                  }`}
                />

                {/* Verification Status */}

                {deleteConfirmationName.length > 0 &&
                  (isSupplierNameMatched ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Supplier name verified successfully.
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-medium text-destructive">
                      <AlertTriangle className="h-4 w-4" />
                      Supplier name does not match.
                    </div>
                  ))}

                {/* Verification Instruction */}

                {!isSupplierNameMatched && (
                  <p className="text-xs text-muted-foreground">
                    The Delete Supplier button will be enabled after the
                    supplier name is verified.
                  </p>
                )}
              </div>
            </div>

            {/* Dialog Footer */}

            <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 p-5 sm:flex-row sm:justify-end">
              {/* Cancel */}

              <Button
                variant="outline"
                disabled={deletingSupplierId !== null}
                onClick={closeDeleteDialog}
              >
                Cancel
              </Button>

              {/* Confirm Delete */}

              <Button
                variant="destructive"
                disabled={deletingSupplierId !== null || !isSupplierNameMatched}
                onClick={handleDeleteSupplier}
                className="gap-2"
              >
                {deletingSupplierId === selectedSupplier.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Supplier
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

export default function SupplierPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading suppliers...
        </div>
      }
    >
      <SupplierPage />
    </Suspense>
  );
}
