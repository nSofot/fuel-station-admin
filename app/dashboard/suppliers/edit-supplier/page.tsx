
"use client";

import {
  Suspense,
  useState,
  useEffect,
  useCallback,
  type FormEvent,
  type ChangeEvent,
} from "react";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Building2,
  ArrowLeft,
  Save,
  Loader2,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  Info,
  RefreshCw,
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
  createdAt?: string;
  updatedAt?: string;
};

// ----------------------------------------------------
// Supplier Form Type
// ----------------------------------------------------

type SupplierFormData = {
  supplierCode: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  isPrimary: boolean;
  isActive: boolean;
};

// ----------------------------------------------------
// Initial Form Data
// ----------------------------------------------------

const initialFormData: SupplierFormData = {
  supplierCode: "",
  name: "",
  contactPerson: "",
  phone: "",
  email: "",
  address: "",
  isPrimary: false,
  isActive: true,
};

// ----------------------------------------------------
// Edit Supplier Page
// ----------------------------------------------------

function EditSupplierForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Supplier ID from URL

  const supplierId = searchParams.get("supplierId");

  // --------------------------------------------------
  // States
  // --------------------------------------------------

  const [formData, setFormData] =
    useState<SupplierFormData>(initialFormData);

  const [originalData, setOriginalData] =
    useState<SupplierFormData>(initialFormData);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [supplier, setSupplier] = useState<Supplier | null>(null);

  // --------------------------------------------------
  // Convert Supplier to Form Data
  // --------------------------------------------------

  const mapSupplierToForm = (
    data: Supplier
  ): SupplierFormData => ({
    supplierCode: data.supplierCode || "",
    name: data.name || "",
    contactPerson: data.contactPerson || "",
    phone: data.phone || "",
    email: data.email || "",
    address: data.address || "",
    isPrimary: data.isPrimary ?? false,
    isActive: data.isActive ?? true,
  });

  // --------------------------------------------------
  // Fetch Supplier Details
  // --------------------------------------------------

  const fetchSupplier = useCallback(async () => {
    if (!supplierId) {
      toast.error("Supplier ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await api.get(
        "/api/supplier/byId",
        {
          params: {
            id: supplierId,
          },
        }
      );

      const supplierData: Supplier =
        response.data.supplier;

      if (!supplierData) {
        toast.error("Supplier information not found.");
        return;
      }

      setSupplier(supplierData);

      const mappedData = mapSupplierToForm(supplierData);

      setFormData(mappedData);
      setOriginalData(mappedData);

    } catch (error: any) {
      console.error("Fetch Supplier Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load supplier information."
      );

    } finally {
      setLoading(false);
    }
  }, [supplierId]);

  // --------------------------------------------------
  // Load Supplier on Page Mount
  // --------------------------------------------------

  useEffect(() => {
    fetchSupplier();
  }, [fetchSupplier]);

  // --------------------------------------------------
  // Handle Input Changes
  // --------------------------------------------------

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // --------------------------------------------------
  // Handle Checkbox Changes
  // --------------------------------------------------

  const handleCheckboxChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: checked,
    }));
  };

  // --------------------------------------------------
  // Reset Form
  // --------------------------------------------------

  const resetForm = () => {
    setFormData(originalData);

    toast.success("Form restored to original supplier details.");
  };

  // --------------------------------------------------
  // Validate Form
  // --------------------------------------------------

  const validateForm = (): boolean => {
    if (!formData.supplierCode.trim()) {
      toast.error("Supplier code is required.");
      return false;
    }

    if (!formData.name.trim()) {
      toast.error("Supplier name is required.");
      return false;
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(formData.email.trim())) {
        toast.error("Please enter a valid email address.");
        return false;
      }
    }

    return true;
  };

  // --------------------------------------------------
  // Submit Updated Supplier
  // --------------------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!supplierId) {
      toast.error("Supplier ID is missing.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      // Prepare API Payload

      const payload = {
        supplierCode: formData.supplierCode
          .trim()
          .toUpperCase(),

        name: formData.name.trim(),

        contactPerson:
          formData.contactPerson.trim() || null,

        phone:
          formData.phone.trim() || null,

        email:
          formData.email.trim().toLowerCase() || null,

        address:
          formData.address.trim() || null,

        isPrimary: formData.isPrimary,

        isActive: formData.isActive,
      };

      // PUT Supplier API

      const response = await api.put(
        "/api/supplier",
        payload,
        { params: { id: supplierId } }
      );

      toast.success(
        response.data.message ||
          "Supplier updated successfully."
      );

      // Navigate to Supplier Listing

      router.push("/dashboard/suppliers");
      router.refresh();

    } catch (error: any) {
      console.error("Update Supplier Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update supplier."
      );

    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // Loading UI
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">

        <div className="flex flex-col items-center gap-3">

          <Loader2 className="h-8 w-8 animate-spin text-primary" />

          <div className="flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading supplier information...
          </div>

        </div>

      </div>
    );
  }

  // --------------------------------------------------
  // Supplier Not Found
  // --------------------------------------------------

  if (!supplier) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">

        <div className="w-full max-w-md rounded-xl border bg-background p-6 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">

            <Building2 className="h-7 w-7 text-destructive" />

          </div>

          <h2 className="text-lg font-semibold">
            Supplier Not Found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            The requested supplier could not be found.
            Please return to the supplier list and try again.
          </p>

          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">

            <Button
              variant="outline"
              onClick={fetchSupplier}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>

            <Link href="/dashboard/suppliers">

              <Button className="w-full gap-2 sm:w-auto">
                <ArrowLeft className="h-4 w-4" />
                Back to Suppliers
              </Button>

            </Link>

          </div>

        </div>

      </div>
    );
  }

  // --------------------------------------------------
  // Page UI
  // --------------------------------------------------

  return (
    <div className="flex min-h-full w-full flex-col gap-5 p-2 sm:p-4">

      {/* ============================================ */}
      {/* Page Header */}
      {/* ============================================ */}

      <div className="rounded-xl border bg-background p-4 sm:p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-primary/10 p-3">

              <Building2 className="h-7 w-7 text-primary" />

            </div>

            <div className="space-y-1">

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Edit Supplier
              </h1>

              <p className="text-sm text-muted-foreground">
                Update supplier information and account settings.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">

                <Badge variant="outline">
                  {supplier.supplierCode}
                </Badge>

                <Badge
                  variant={
                    supplier.isActive
                      ? "default"
                      : "secondary"
                  }
                >
                  {supplier.isActive ? "ACTIVE" : "INACTIVE"}
                </Badge>

              </div>

            </div>

          </div>

          <Link href="/dashboard/suppliers">

            <Button
              variant="outline"
              className="w-full gap-2 sm:w-auto"
              disabled={saving}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Suppliers
            </Button>

          </Link>

        </div>

      </div>

      {/* ============================================ */}
      {/* Supplier Form */}
      {/* ============================================ */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* ========================================== */}
        {/* Supplier Information */}
        {/* ========================================== */}

        <div className="rounded-xl border bg-background">

          <div className="border-b p-4 sm:p-5">

            <div className="flex items-center gap-2">

              <Building2 className="h-5 w-5 text-primary" />

              <h2 className="text-lg font-semibold">
                Supplier Information
              </h2>

            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Update the supplier identification details.
            </p>

          </div>

          <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-5">

            {/* Supplier Code */}

            <div className="space-y-2">

              <label
                htmlFor="supplierCode"
                className="text-sm font-medium"
              >
                Supplier Code{" "}
                <span className="text-destructive">*</span>
              </label>

              <input
                id="supplierCode"
                name="supplierCode"
                type="text"
                placeholder="e.g. SUP-001"
                value={formData.supplierCode}
                onChange={handleChange}
                maxLength={30}
                required
                disabled={saving}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm uppercase outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
              />

              <p className="text-xs text-muted-foreground">
                Supplier identification code must be unique.
              </p>

            </div>

            {/* Supplier Name */}

            <div className="space-y-2">

              <label
                htmlFor="name"
                className="text-sm font-medium"
              >
                Supplier Name{" "}
                <span className="text-destructive">*</span>
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter supplier name"
                value={formData.name}
                onChange={handleChange}
                maxLength={150}
                required
                disabled={saving}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
              />

            </div>

          </div>

        </div>

        {/* ========================================== */}
        {/* Contact Information */}
        {/* ========================================== */}

        <div className="rounded-xl border bg-background">

          <div className="border-b p-4 sm:p-5">

            <div className="flex items-center gap-2">

              <UserRound className="h-5 w-5 text-primary" />

              <h2 className="text-lg font-semibold">
                Contact Information
              </h2>

            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Update supplier representative and communication details.
            </p>

          </div>

          <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-5">

            {/* Contact Person */}

            <div className="space-y-2">

              <label
                htmlFor="contactPerson"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <UserRound className="h-4 w-4 text-muted-foreground" />
                Contact Person
              </label>

              <input
                id="contactPerson"
                name="contactPerson"
                type="text"
                placeholder="Enter contact person's name"
                value={formData.contactPerson}
                onChange={handleChange}
                maxLength={100}
                disabled={saving}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
              />

            </div>

            {/* Phone */}

            <div className="space-y-2">

              <label
                htmlFor="phone"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <Phone className="h-4 w-4 text-muted-foreground" />
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 0112345678"
                value={formData.phone}
                onChange={handleChange}
                maxLength={30}
                disabled={saving}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
              />

            </div>

            {/* Email */}

            <div className="space-y-2">

              <label
                htmlFor="email"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="supplier@example.com"
                value={formData.email}
                onChange={handleChange}
                maxLength={150}
                disabled={saving}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
              />

            </div>

            {/* Address */}

            <div className="space-y-2 sm:col-span-2">

              <label
                htmlFor="address"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Supplier Address
              </label>

              <textarea
                id="address"
                name="address"
                placeholder="Enter supplier address"
                value={formData.address}
                onChange={handleChange}
                maxLength={500}
                rows={3}
                disabled={saving}
                className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
              />

            </div>

          </div>

        </div>

        {/* ========================================== */}
        {/* Supplier Settings */}
        {/* ========================================== */}

        <div className="rounded-xl border bg-background">

          <div className="border-b p-4 sm:p-5">

            <div className="flex items-center gap-2">

              <Star className="h-5 w-5 text-primary" />

              <h2 className="text-lg font-semibold">
                Supplier Settings
              </h2>

            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Configure supplier priority and account status.
            </p>

          </div>

          <div className="space-y-4 p-4 sm:p-5">

            {/* Primary Supplier */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/30">

              <input
                type="checkbox"
                name="isPrimary"
                checked={formData.isPrimary}
                onChange={handleCheckboxChange}
                disabled={saving}
                className="mt-1 h-4 w-4 accent-primary"
              />

              <div className="flex-1">

                <div className="flex flex-wrap items-center gap-2">

                  <span className="text-sm font-semibold">
                    Primary Supplier
                  </span>

                  {formData.isPrimary && (

                    <Badge className="gap-1">

                      <Star className="h-3 w-3" />

                      Primary

                    </Badge>

                  )}

                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Mark this supplier as the primary fuel supplier.
                  Primary suppliers will appear first in the supplier list.
                </p>

              </div>

            </label>

            {/* Active Status */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/30">

              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleCheckboxChange}
                disabled={saving}
                className="mt-1 h-4 w-4 accent-primary"
              />

              <div className="flex-1">

                <div className="flex flex-wrap items-center gap-2">

                  <span className="text-sm font-semibold">
                    Active Supplier
                  </span>

                  {formData.isActive ? (

                    <Badge className="gap-1">

                      <CheckCircle2 className="h-3 w-3" />

                      Active

                    </Badge>

                  ) : (

                    <Badge
                      variant="secondary"
                      className="gap-1"
                    >

                      <XCircle className="h-3 w-3" />

                      Inactive

                    </Badge>

                  )}

                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  Active suppliers can be selected for new supplier-related
                  transactions. Inactive suppliers remain in historical records.
                </p>

              </div>

            </label>

          </div>

        </div>

        {/* ========================================== */}
        {/* Information Note */}
        {/* ========================================== */}

        <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">

          <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

          <div className="space-y-1">

            <p className="text-sm font-semibold">
              Important Information
            </p>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Changes to supplier information will affect future supplier
              transactions. Existing purchase orders, fuel deliveries and
              payment records should be preserved.
            </p>

          </div>

        </div>

        {/* ========================================== */}
        {/* Form Actions */}
        {/* ========================================== */}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

          {/* Cancel */}

          <Link href="/dashboard/suppliers">

            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              disabled={saving}
            >
              Cancel
            </Button>

          </Link>

          {/* Reset */}

          <Button
            type="button"
            variant="outline"
            onClick={resetForm}
            disabled={saving}
          >
            Reset Changes
          </Button>

          {/* Submit */}

          <Button
            type="submit"
            className="gap-2 sm:min-w-40"
            disabled={saving}
          >

            {saving ? (

              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating Supplier...
              </>

            ) : (

              <>
                <Save className="h-4 w-4" />
                Update Supplier
              </>

            )}

          </Button>

        </div>

      </form>

    </div>
  );
}

export default function EditSupplierPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground" aria-busy="true">
          Loading supplier...
        </div>
      }
    >
      <EditSupplierForm />
    </Suspense>
  );
}
