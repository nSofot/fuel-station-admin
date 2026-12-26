
"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Fuel,
  Save,
  Loader2,
} from "lucide-react";

import Link from "next/link";

type FuelProductForm = {
  code: string;
  name: string;
  description: string;
  currentSellingPrice: string;
  currentPurchasePrice: string;
  status: "ACTIVE" | "INACTIVE";
};

function EditFuelProductForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const fuelProductId = searchParams.get("fuelProductId");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [formData, setFormData] = useState<FuelProductForm>({
    code: "",
    name: "",
    description: "",
    currentSellingPrice: "",
    currentPurchasePrice: "",
    status: "ACTIVE",
  });

  // Fetch existing fuel product
  useEffect(() => {
    const fetchFuelProduct = async () => {
      if (!fuelProductId) {
        toast.error("Fuel product ID is missing.");
        router.push("/dashboard/fuel/products");
        return;
      }

      try {
        setFetching(true);

        const response = await api.get(
          `/api/fuel-product/byId?id=${fuelProductId}`
        );

        const product =
          response.data.fuelProduct ?? response.data;

        setFormData({
          code: product.code ?? "",
          name: product.name ?? "",
          description: product.description ?? "",
          currentSellingPrice:
            product.currentSellingPrice?.toString() ?? "",
          currentPurchasePrice:
            product.currentPurchasePrice?.toString() ?? "",
          status: product.status ?? "ACTIVE",
        });

      } catch (error: any) {
        toast.error(
          error.response?.data?.message ||
          "Failed to load fuel product."
        );

        router.push("/dashboard/fuel/products");

      } finally {
        setFetching(false);
      }
    };

    fetchFuelProduct();
  }, [fuelProductId, router]);

  // Handle form changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "code" ? value.toUpperCase() : value,
    }));
  };

  // Submit updated fuel product
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!fuelProductId) {
      toast.error("Fuel product ID is missing.");
      return;
    }

    if (!formData.code.trim()) {
      toast.error("Fuel code is required.");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Fuel name is required.");
      return;
    }

    if (
      !formData.currentSellingPrice ||
      Number(formData.currentSellingPrice) <= 0
    ) {
      toast.error("Enter a valid selling price.");
      return;
    }

    if (
      formData.currentPurchasePrice !== "" &&
      Number(formData.currentPurchasePrice) < 0
    ) {
      toast.error("Purchase price cannot be negative.");
      return;
    }

    const decimalRegex = /^\d{1,9}(\.\d{1,3})?$/;

    if (!decimalRegex.test(formData.currentSellingPrice)) {
      toast.error(
        "Selling price supports up to 3 decimal places."
      );
      return;
    }

    if (
      formData.currentPurchasePrice !== "" &&
      !decimalRegex.test(formData.currentPurchasePrice)
    ) {
      toast.error(
        "Invalid purchase price. Maximum 3 decimal places."
      );
      return;
    }

    try {
      setLoading(true);

      const payload = {
        code: formData.code.trim(),
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        currentSellingPrice: Number(formData.currentSellingPrice),
        currentPurchasePrice:
          formData.currentPurchasePrice === ""
            ? null
            : Number(formData.currentPurchasePrice),
        status: formData.status,
      };

      const response = await api.put(
        `/api/fuel-product?id=${fuelProductId}`,
        payload
      );

      toast.success(
        response.data.message ||
        "Fuel product updated successfully."
      );

      router.push("/dashboard/fuel/products");
      router.refresh();

    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
        "Failed to update fuel product."
      );

    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (fetching) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Loading fuel product...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full w-full flex-col gap-5 p-2 sm:p-4">

      {/* Header */}

      <div className="rounded-xl border bg-background p-4 sm:p-6">
        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-primary/10 p-3">
            <Fuel className="h-7 w-7 text-primary" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Edit Fuel Product
            </h1>

            <p className="text-sm text-muted-foreground">
              Update the details of your existing fuel product.
            </p>
          </div>

        </div>
      </div>

      {/* Form */}

      <div className="w-full max-w-3xl rounded-xl border bg-background p-4 sm:p-6">

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Basic Information */}

          <div className="space-y-4">

            <div>
              <h2 className="text-lg font-semibold">
                Basic Information
              </h2>

              <p className="text-sm text-muted-foreground">
                Update the identification details of the fuel product.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Fuel Code */}

              <div className="space-y-2">
                <label htmlFor="code" className="text-sm font-medium">
                  Fuel Code <span className="text-red-500">*</span>
                </label>

                <input
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="e.g. PETROL-92"
                  maxLength={50}
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />

                <p className="text-xs text-muted-foreground">
                  Must be unique for each fuel product.
                </p>
              </div>

              {/* Fuel Name */}

              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Fuel Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Petrol 92"
                  maxLength={100}
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

            </div>

            {/* Description */}

            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium">
                Description
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter fuel product description..."
                rows={3}
                className="w-full resize-none rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

          </div>

          <div className="border-t" />

          {/* Pricing Information */}

          <div className="space-y-4">

            <div>
              <h2 className="text-lg font-semibold">
                Pricing Information
              </h2>

              <p className="text-sm text-muted-foreground">
                Update the current selling and purchase prices.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Selling Price */}

              <div className="space-y-2">
                <label
                  htmlFor="currentSellingPrice"
                  className="text-sm font-medium"
                >
                  Current Selling Price (LKR)
                  <span className="text-red-500"> *</span>
                </label>

                <input
                  id="currentSellingPrice"
                  name="currentSellingPrice"
                  type="number"
                  min="0.001"
                  step="0.001"
                  value={formData.currentSellingPrice}
                  onChange={handleChange}
                  placeholder="0.000"
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Purchase Price */}

              <div className="space-y-2">
                <label
                  htmlFor="currentPurchasePrice"
                  className="text-sm font-medium"
                >
                  Current Purchase Price (LKR)
                </label>

                <input
                  id="currentPurchasePrice"
                  name="currentPurchasePrice"
                  type="number"
                  min="0"
                  step="0.001"
                  value={formData.currentPurchasePrice}
                  onChange={handleChange}
                  placeholder="0.000"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />

                <p className="text-xs text-muted-foreground">
                  Optional.
                </p>
              </div>

            </div>

          </div>

          <div className="border-t" />

          {/* Status */}

          <div className="space-y-2">

            <h2 className="text-lg font-semibold">
              Product Status
            </h2>

            <label htmlFor="status" className="text-sm font-medium">
              Status
            </label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary sm:max-w-xs"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

          </div>

          <div className="border-t" />

          {/* Actions */}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

            <Link href="/dashboard/fuel/products">
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2 sm:w-auto"
                disabled={loading}
              >
                <ArrowLeft className="h-4 w-4" />
                Cancel
              </Button>
            </Link>

            <Button
              type="submit"
              disabled={loading}
              className="gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Update Fuel Product
                </>
              )}
            </Button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default function EditFuelProductPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground" aria-busy="true">
          Loading fuel product...
        </div>
      }
    >
      <EditFuelProductForm />
    </Suspense>
  );
}
