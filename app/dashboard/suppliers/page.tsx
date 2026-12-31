"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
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
  Trash2,
  AlertTriangle,
  Loader2,
  X,
  CheckCircle2,
  ShieldAlert,
  Truck,
  CreditCard,
  ShoppingCart,
  Star,
} from "lucide-react";

// --------------------------------------------------
// Types
// --------------------------------------------------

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

type PaginationInfo = {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

// --------------------------------------------------
// Supplier Management Page
// --------------------------------------------------

function SupplierPage() {
  const parameters = useSearchParams();
  const router = useRouter();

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

  // Delete confirmation states

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null,
  );

  const [confirmSupplierName, setConfirmSupplierName] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(null);

  // --------------------------------------------------
  // Supplier Name Verification
  // --------------------------------------------------

  const isSupplierNameMatched =
    selectedSupplier !== null &&
    confirmSupplierName.trim().toLowerCase() ===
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
          ...(search ? { search } : {}),
          ...(active !== "all" ? { isActive: active } : {}),
        },
      });

      const supplierData = response.data?.suppliers;
      const paginationData = response.data?.pagination;

      if (!Array.isArray(supplierData)) {
        throw new Error("Invalid supplier response from server.");
      }

      // console.log("Fetched suppliers:", supplierData.length);

      setSuppliers(supplierData);

      setPagination({
        pageNumber: Number(paginationData?.pageNumber ?? currentPage),
        pageSize: Number(paginationData?.pageSize ?? pageSize),
        totalCount: Number(paginationData?.totalCount ?? 0),
        totalPages: Number(paginationData?.totalPages ?? 0),
      });
    } catch (error: any) {
      // console.error("Supplier Fetch Error:", error);

      setSuppliers([]);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to load suppliers.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, search, active]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // --------------------------------------------------
  // Search Suppliers
  // --------------------------------------------------

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = new URLSearchParams();

    query.set("pageNumber", "1");
    query.set("pageSize", String(pageSize));

    if (searchInput.trim()) {
      query.set("search", searchInput.trim());
    }

    if (active !== "all") {
      query.set("isActive", active);
    }

    router.push(`/dashboard/suppliers?${query.toString()}`);
  };

  // --------------------------------------------------
  // Filter Suppliers by Status
  // --------------------------------------------------

  const handleStatusFilter = (value: string) => {
    const query = new URLSearchParams();

    query.set("pageNumber", "1");
    query.set("pageSize", String(pageSize));

    if (search) {
      query.set("search", search);
    }

    if (value !== "all") {
      query.set("isActive", value);
    }

    router.push(`/dashboard/suppliers?${query.toString()}`);
  };

  // --------------------------------------------------
  // Clear Filters
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchInput("");

    router.push(`/dashboard/suppliers?pageNumber=1&pageSize=${pageSize}`);
  };

  // --------------------------------------------------
  // Open Delete Dialog
  // --------------------------------------------------

  const openDeleteDialog = (supplier: Supplier) => {
    setConfirmSupplierName("");
    setSelectedSupplier(supplier);
  };

  // --------------------------------------------------
  // Close Delete Dialog
  // --------------------------------------------------

  const closeDeleteDialog = () => {
    if (deletingId !== null) return;

    setSelectedSupplier(null);
    setConfirmSupplierName("");
  };

  // --------------------------------------------------
  // Delete Supplier
  // --------------------------------------------------

  const handleDeleteSupplier = async () => {
    if (!selectedSupplier || !isSupplierNameMatched) {
      toast.error("Please enter the correct supplier name.");
      return;
    }

    const supplierId = selectedSupplier.id;

    try {
      setDeletingId(supplierId);

      const response = await api.delete("/api/supplier", {
        params: {
          id: supplierId,
        },
      });

      toast.success(response.data.message || "Supplier deleted successfully.");

      setSelectedSupplier(null);
      setConfirmSupplierName("");

      await fetchSuppliers();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to delete supplier.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // --------------------------------------------------
  // Pagination URL
  // --------------------------------------------------

  const pageHref = (pageNumber: number) => {
    const query = new URLSearchParams();

    query.set("pageSize", String(pageSize));
    query.set("pageNumber", String(pageNumber));

    if (search) {
      query.set("search", search);
    }

    if (active !== "all") {
      query.set("isActive", active);
    }

    return `/dashboard/suppliers?${query.toString()}`;
  };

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
      {/* Page Header */}

      <div className="rounded-xl border bg-background p-4 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-3">
              <Building2 className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Supplier Management
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage suppliers, contact information and supplier records.
              </p>
            </div>
          </div>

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
              title="Refresh"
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

      {/* Search and Filters */}

      <div className="rounded-lg border bg-background p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          {/* Search */}

          <form
            onSubmit={handleSearch}
            className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl"
          >
            <div className="flex-1">
              <label
                htmlFor="supplier-search"
                className="mb-2 block text-sm font-medium"
              >
                Search Suppliers
              </label>

              <input
                id="supplier-search"
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by supplier code or name..."
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <Button type="submit" className="sm:mt-7">
              Search
            </Button>
          </form>

          {/* Status Filter */}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div>
              <label
                htmlFor="supplier-status"
                className="mb-2 block text-sm font-medium"
              >
                Supplier Status
              </label>

              <select
                id="supplier-status"
                value={active}
                onChange={(event) => handleStatusFilter(event.target.value)}
                className="h-10 w-full min-w-[150px] rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">All Suppliers</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <Button variant="outline" onClick={clearFilters} className="h-10">
              Clear Filters
            </Button>
          </div>
        </div>

        {(search || active !== "all") && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Active filters:</span>

            {search && <Badge variant="secondary">Search: {search}</Badge>}

            {active !== "all" && (
              <Badge variant="secondary">
                Status: {active === "true" ? "Active" : "Inactive"}
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Supplier Table */}

      <div className="w-full overflow-x-auto rounded-lg border bg-background">
        <Table className="min-w-[1250px]">
          <TableCaption className="py-4">
            A list of registered suppliers.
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

              <TableHead className="font-semibold">Last Updated</TableHead>

              <TableHead className="text-center font-semibold">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading suppliers...
                  </div>
                </TableCell>
              </TableRow>
            ) : suppliers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Building2 className="h-8 w-8 opacity-40" />

                    <p className="font-medium">No suppliers found.</p>

                    <p className="text-xs">
                      Try changing your search or status filters.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              suppliers.map((item, index) => (
                <TableRow key={item.id} className="hover:bg-muted/40">
                  <TableCell className="text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>

                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-sm font-medium">
                      {item.supplierCode}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{item.name}</span>

                      {item.isPrimary && (
                        <Badge variant="secondary" className="gap-1">
                          <Star className="h-3 w-3 fill-current" />
                          Primary
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>{item.contactPerson || "—"}</TableCell>

                  <TableCell>
                    <div className="space-y-1 text-sm">
                      <p>{item.phone || "No phone"}</p>

                      <p className="text-muted-foreground">
                        {item.email || "No email"}
                      </p>

                      {item.address && (
                        <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                          {item.address}
                        </p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                      {item._count?.purchaseOrders ?? 0}
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      {item._count?.deliveries ?? 0}
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      {item._count?.payments ?? 0}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant={item.isActive ? "default" : "secondary"}>
                      {item.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDate(item.updatedAt)}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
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

                      <Button
                        variant="ghost"
                        size="icon"
                        title="Delete supplier"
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

      {/* Pagination */}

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
      )}

      {/* Delete Supplier Confirmation Dialog */}

      {selectedSupplier && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && deletingId === null) {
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
                  <h2 id="delete-dialog-title" className="text-lg font-bold">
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
                disabled={deletingId !== null}
                onClick={closeDeleteDialog}
                title="Close dialog"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Dialog Content */}

            <div className="space-y-5 p-5">
              {/* Warning */}

              <div
                id="delete-dialog-description"
                className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                  <div>
                    <p className="text-sm font-semibold text-destructive">
                      Warning: Supplier Deletion
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      You are about to delete this supplier. Please verify the
                      supplier name before continuing. Existing transaction
                      records should be retained according to your supplier
                      deletion policy.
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
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Supplier Name</span>

                    <span className="text-right font-semibold">
                      {selectedSupplier.name}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Supplier Code</span>

                    <span className="font-mono font-semibold">
                      {selectedSupplier.supplierCode}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Contact Person
                    </span>

                    <span className="text-right font-semibold">
                      {selectedSupplier.contactPerson || "—"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Status</span>

                    <Badge
                      variant={
                        selectedSupplier.isActive ? "default" : "secondary"
                      }
                    >
                      {selectedSupplier.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Supplier Name Verification */}

              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="confirm-supplier-name"
                    className="text-sm font-semibold"
                  >
                    Confirm Supplier Name
                    <span className="ml-1 text-destructive">*</span>
                  </label>

                  <p className="text-xs text-muted-foreground">
                    Type the exact supplier name to confirm deletion.
                  </p>
                </div>

                <input
                  id="confirm-supplier-name"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter supplier name"
                  value={confirmSupplierName}
                  disabled={deletingId !== null}
                  onChange={(event) =>
                    setConfirmSupplierName(event.target.value)
                  }
                  className={`h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-all focus:ring-2 focus:ring-ring ${
                    confirmSupplierName.length > 0 && !isSupplierNameMatched
                      ? "border-destructive focus:ring-destructive"
                      : isSupplierNameMatched
                        ? "border-green-600 focus:ring-green-600"
                        : ""
                  }`}
                />

                {/* Verification Status */}

                {confirmSupplierName.length > 0 &&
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
              </div>
            </div>

            {/* Dialog Footer */}

            <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 p-5 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                disabled={deletingId !== null}
                onClick={closeDeleteDialog}
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                disabled={deletingId !== null || !isSupplierNameMatched}
                onClick={handleDeleteSupplier}
                className="gap-2"
              >
                {deletingId === selectedSupplier.id ? (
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

// --------------------------------------------------
// Page Wrapper
// --------------------------------------------------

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
