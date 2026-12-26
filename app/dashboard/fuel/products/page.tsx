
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
  Fuel,
  Plus,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  History,
  Trash2,
  AlertTriangle,
  Loader2,
  X,
  CheckCircle2,
  ShieldAlert,
  Fuel as FuelIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

// --------------------------------------------------
// Types
// --------------------------------------------------

type FuelProduct = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE";
  currentSellingPrice: string | number;
  currentPurchasePrice: string | number | null;
  updatedAt: string;
};

type PaginationInfo = {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

// --------------------------------------------------
// Fuel Products Page
// --------------------------------------------------

function FuelProductsPage() {
  const parameters = useSearchParams();

  const currentPage = Math.max(
    1,
    Number(parameters.get("pageNumber") || 1)
  );

  const pageSize = Math.max(
    1,
    Number(parameters.get("pageSize") || 10)
  );

  // --------------------------------------------------
  // States
  // --------------------------------------------------

  const [fuelProducts, setFuelProducts] = useState<FuelProduct[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    pageNumber: currentPage,
    pageSize,
    totalCount: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);

  // Delete Confirmation States

  const [selectedFuel, setSelectedFuel] =
    useState<FuelProduct | null>(null);

  const [confirmFuelName, setConfirmFuelName] =
    useState("");

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  // --------------------------------------------------
  // Fuel Name Verification
  // --------------------------------------------------

  const isFuelNameMatched =
    selectedFuel !== null &&
    confirmFuelName.trim().toLowerCase() ===
      selectedFuel.name.trim().toLowerCase();

  // --------------------------------------------------
  // Fetch Fuel Products
  // --------------------------------------------------

  const fetchFuelProducts = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/fuel-product", {
        params: {
          pageNumber: currentPage,
          pageSize,
        },
      });

      setFuelProducts(response.data.fuelProducts);
      setPagination(response.data.pagination);

    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load fuel products."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize]);

  useEffect(() => {
    fetchFuelProducts();
  }, [fetchFuelProducts]);

  // --------------------------------------------------
  // Open Delete Dialog
  // --------------------------------------------------

  const openDeleteDialog = (fuel: FuelProduct) => {
    setConfirmFuelName("");
    setSelectedFuel(fuel);
  };

  // --------------------------------------------------
  // Close Delete Dialog
  // --------------------------------------------------

  const closeDeleteDialog = () => {
    if (deletingId !== null) return;

    setSelectedFuel(null);
    setConfirmFuelName("");
  };

  // --------------------------------------------------
  // Delete Fuel Product
  // --------------------------------------------------

  const handleDeleteFuel = async () => {
    if (!selectedFuel || !isFuelNameMatched) {
      toast.error("Please enter the correct fuel name.");
      return;
    }

    const fuelId = selectedFuel.id;

    try {
      setDeletingId(fuelId);

      const response = await api.delete("/api/fuel-product", {
        params: {
          id: fuelId,
        },
      });

      toast.success(
        response.data.message ||
          "Fuel product deleted successfully."
      );

      // Close Confirmation Dialog

      setSelectedFuel(null);
      setConfirmFuelName("");

      // Refresh Fuel Products

      await fetchFuelProducts();

    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete fuel product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // --------------------------------------------------
  // Pagination URL
  // --------------------------------------------------

  const pageHref = (pageNumber: number) =>
    `/dashboard/fuel/products?pageSize=${pageSize}&pageNumber=${pageNumber}`;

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
  // Format Price
  // --------------------------------------------------

  const formatPrice = (
    price: string | number | null
  ) => {
    if (price === null || price === undefined) {
      return "Not set";
    }

    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    }).format(Number(price));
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
              <Fuel className="h-7 w-7 text-primary" />
            </div>

            <div className="space-y-1">

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Fuel Products
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage fuel types, selling prices and purchase prices.
              </p>

            </div>

          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* Total Fuel Types */}

            <div className="rounded-lg border bg-muted/30 px-4 py-2">

              <p className="text-xs font-medium text-muted-foreground">
                Total Fuel Types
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
              onClick={fetchFuelProducts}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />
            </Button>

            {/* Add Fuel Type */}

            <Link href="/dashboard/fuel/products/add-fuel">
              <Button className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Fuel Type
              </Button>
            </Link>

          </div>

        </div>

      </div>

      {/* ============================================ */}
      {/* Fuel Product Table */}
      {/* ============================================ */}

      <div className="w-full overflow-x-auto rounded-lg border bg-background">

        <Table className="min-w-[1150px]">

          <TableCaption className="py-4">
            A list of registered fuel products.
          </TableCaption>

          <TableHeader className="bg-muted/50">

            <TableRow className="hover:bg-muted/50">

              <TableHead className="w-14">#</TableHead>

              <TableHead className="font-semibold">
                Fuel Code
              </TableHead>

              <TableHead className="font-semibold">
                Fuel Name
              </TableHead>

              <TableHead className="font-semibold">
                Description
              </TableHead>

              <TableHead className="font-semibold">
                Selling Price
              </TableHead>

              <TableHead className="font-semibold">
                Purchase Price
              </TableHead>

              <TableHead className="font-semibold">
                Status
              </TableHead>

              <TableHead className="font-semibold">
                Last Updated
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
                  colSpan={9}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading fuel products...
                  </div>
                </TableCell>
              </TableRow>

            ) : fuelProducts.length === 0 ? (

              <TableRow>
                <TableCell
                  colSpan={9}
                  className="h-32 text-center text-muted-foreground"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Fuel className="h-8 w-8 opacity-40" />
                    <p>No fuel products found.</p>
                  </div>
                </TableCell>
              </TableRow>

            ) : (

              fuelProducts.map((item, index) => (

                <TableRow
                  key={item.id}
                  className="transition-colors hover:bg-muted/40"
                >

                  {/* Row Number */}

                  <TableCell className="text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>

                  {/* Fuel Code */}

                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-sm font-medium">
                      {item.code}
                    </span>
                  </TableCell>

                  {/* Fuel Name */}

                  <TableCell className="font-semibold">
                    {item.name}
                  </TableCell>

                  {/* Description */}

                  <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">
                    {item.description || "—"}
                  </TableCell>

                  {/* Selling Price */}

                  <TableCell>
                    <div className="flex items-center gap-2 font-semibold text-green-600">
                      <TrendingUp className="h-4 w-4" />
                      {formatPrice(item.currentSellingPrice)}
                    </div>
                  </TableCell>

                  {/* Purchase Price */}

                  <TableCell>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <TrendingDown className="h-4 w-4" />
                      {formatPrice(item.currentPurchasePrice)}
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

                  {/* Last Updated */}

                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDate(item.updatedAt)}
                  </TableCell>

                  {/* Actions */}

                  <TableCell>
                    <div className="flex items-center justify-center gap-1">

                      {/* Edit Fuel */}

                      <Link
                        href={`/dashboard/fuel/products/edit-fuel?fuelProductId=${item.id}`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit fuel product"
                        >
                          <Pen className="h-4 w-4" />
                        </Button>
                      </Link>

                      {/* Price History */}

                      <Link
                        href={`/dashboard/fuel/products/price-history?fuelProductId=${item.id}`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          title="View price history"
                        >
                          <History className="h-4 w-4" />
                        </Button>
                      </Link>

                      {/* Delete Fuel */}

                      <Button
                        variant="ghost"
                        size="icon"
                        title="Delete fuel product"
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
      {/* Delete Fuel Confirmation Dialog */}
      {/* ============================================ */}

      {selectedFuel && (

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
                    Delete Fuel Product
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
                      Warning: Fuel Product Deletion
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      You are about to delete this fuel product.
                      Please review the fuel details and verify
                      the fuel name before continuing.
                    </p>

                  </div>

                </div>

              </div>

              {/* Fuel Details */}

              <div className="rounded-lg border bg-muted/30 p-4">

                <div className="mb-3 flex items-center gap-2">

                  <FuelIcon className="h-4 w-4 text-muted-foreground" />

                  <span className="text-sm font-semibold">
                    Fuel Product Details
                  </span>

                </div>

                <div className="space-y-3">

                  {/* Fuel Name */}

                  <div className="flex justify-between gap-3 text-sm">

                    <span className="text-muted-foreground">
                      Fuel Name
                    </span>

                    <span className="text-right font-semibold">
                      {selectedFuel.name}
                    </span>

                  </div>

                  {/* Fuel Code */}

                  <div className="flex justify-between gap-3 text-sm">

                    <span className="text-muted-foreground">
                      Fuel Code
                    </span>

                    <span className="font-mono font-semibold">
                      {selectedFuel.code}
                    </span>

                  </div>

                  {/* Selling Price */}

                  <div className="flex justify-between gap-3 text-sm">

                    <span className="text-muted-foreground">
                      Selling Price
                    </span>

                    <span className="text-right font-semibold text-green-600">
                      {formatPrice(selectedFuel.currentSellingPrice)}
                    </span>

                  </div>

                </div>

              </div>

              {/* Fuel Name Verification */}

              <div className="space-y-3">

                <div className="space-y-1">

                  <label
                    htmlFor="confirm-fuel-name"
                    className="text-sm font-semibold"
                  >
                    Confirm Fuel Name

                    <span className="ml-1 text-destructive">
                      *
                    </span>

                  </label>

                  <p className="text-xs text-muted-foreground">
                    To confirm deletion, type the exact fuel name
                    in the box below.
                  </p>

                </div>

                {/* Input Field */}

                <input
                  id="confirm-fuel-name"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter fuel name"
                  value={confirmFuelName}
                  disabled={deletingId !== null}
                  onChange={(event) =>
                    setConfirmFuelName(event.target.value)
                  }
                  className={`h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-all focus:ring-2 focus:ring-ring ${
                    confirmFuelName.length > 0 &&
                    !isFuelNameMatched
                      ? "border-destructive focus:ring-destructive"
                      : isFuelNameMatched
                        ? "border-green-600 focus:ring-green-600"
                        : ""
                  }`}
                />

                {/* Verification Status */}

                {confirmFuelName.length > 0 && (

                  isFuelNameMatched ? (

                    <div className="flex items-center gap-2 text-xs font-medium text-green-600">

                      <CheckCircle2 className="h-4 w-4" />

                      Fuel name verified successfully.

                    </div>

                  ) : (

                    <div className="flex items-center gap-2 text-xs font-medium text-destructive">

                      <AlertTriangle className="h-4 w-4" />

                      Fuel name does not match.

                    </div>
                  )
                )}

                {/* Verification Instruction */}

                {!isFuelNameMatched && (

                  <p className="text-xs text-muted-foreground">
                    The Delete Fuel button will be enabled after
                    the fuel name is verified.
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
                  !isFuelNameMatched
                }
                onClick={handleDeleteFuel}
                className="gap-2"
              >

                {deletingId === selectedFuel.id ? (

                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>

                ) : (

                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Fuel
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

export default function FuelProductsPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading fuel products...
        </div>
      }
    >
      <FuelProductsPage />
    </Suspense>
  );
}
