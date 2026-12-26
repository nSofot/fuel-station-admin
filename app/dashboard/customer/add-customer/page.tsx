
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import {
  Users,
  ArrowLeft,
  Save,
  RotateCcw,
  Loader2,
  UserRound,
  CreditCard,
  Building2,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  ReceiptText,
} from "lucide-react";

// ----------------------------------------------------
// Customer Form Type
// ----------------------------------------------------

type CustomerFormData = {
  customerNumber: string;
  name: string;
  businessName: string;
  nicNumber: string;
  tinNumber: string;
  phone: string;
  email: string;
  address: string;
  creditLimit: string;
  openingBalance: string;
  isActive: boolean;
  allowCredit: boolean;
};

// ----------------------------------------------------
// Initial Form Data
// ----------------------------------------------------

const initialFormData: CustomerFormData = {
  customerNumber: "",
  name: "",
  businessName: "",
  nicNumber: "",
  tinNumber: "",
  phone: "",
  email: "",
  address: "",
  creditLimit: "0.00",
  openingBalance: "0.00",
  isActive: true,
  allowCredit: true,
};

// ----------------------------------------------------
// Add Customer Page
// ----------------------------------------------------

export default function AddCustomerPage() {
  const router = useRouter();

  const [formData, setFormData] =
    useState<CustomerFormData>(initialFormData);

  const [loading, setLoading] = useState(false);

  // Next.js can preserve this page when navigating away. Clear the form
  // whenever it becomes active again for a new customer.
  useEffect(() => {
    setFormData({ ...initialFormData });
  }, []);

  // --------------------------------------------------
  // Handle Input Changes
  // --------------------------------------------------

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >,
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
    name: "isActive" | "allowCredit",
    checked: boolean,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [name]: checked,
    }));
  };

  // --------------------------------------------------
  // Validate Form
  // --------------------------------------------------

  const validateForm = (): boolean => {
    if (!formData.customerNumber.trim()) {
      toast.error("Customer number is required.");
      return false;
    }

    if (!formData.name.trim()) {
      toast.error("Customer name is required.");
      return false;
    }

    if (!formData.phone.trim()) {
      toast.error("Phone number is required.");
      return false;
    }

    const normalizedPhone = formData.phone.replace(/[\s-]/g, "");

    if (!/^(?:\+94|0)[0-9]{9}$/.test(normalizedPhone)) {
      toast.error("Enter a valid Sri Lankan phone number.");
      return false;
    }

    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      toast.error("Enter a valid email address.");
      return false;
    }

    // TIN validation (Sri Lanka)
    // Keep optional; validate the format when provided.
    const tinNumber = formData.tinNumber.trim();

    if (
      tinNumber &&
      !/^[0-9]{9}[A-Z]$|^[0-9]{9}[A-Z]$|^[0-9]{9,12}$/.test(
        tinNumber.toUpperCase(),
      )
    ) {
      toast.error("Enter a valid TIN number.");
      return false;
    }

    const creditLimit = Number(formData.creditLimit);
    const openingBalance = Number(formData.openingBalance);

    if (!Number.isFinite(creditLimit) || creditLimit < 0) {
      toast.error("Credit limit must be a valid non-negative amount.");
      return false;
    }

    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      toast.error("Opening balance must be a valid non-negative amount.");
      return false;
    }

    if (!formData.allowCredit && creditLimit > 0) {
      toast.error("Cash-only customers cannot have a credit limit.");
      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // Submit Customer
  // --------------------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        customerNumber: formData.customerNumber.trim(),
        name: formData.name.trim(),
        businessName: formData.businessName.trim() || null,
        nicNumber: formData.nicNumber.trim() || null,
        tinNumber: formData.tinNumber.trim().toUpperCase() || null,
        phone: formData.phone.trim(),
        email: formData.email.trim() || null,
        address: formData.address.trim() || null,

        creditLimit: Number(formData.creditLimit),
        openingBalance: Number(formData.openingBalance),

        isActive: formData.isActive,
        allowCredit: formData.allowCredit,
      };

      const response = await api.post(
        "/api/customer",
        payload,
      );

      toast.success(
        response.data.message ||
          "Customer registered successfully.",
      );

      setFormData({ ...initialFormData });
      router.push("/dashboard/customer");
      router.refresh();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to register customer.",
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="flex min-h-full flex-col gap-5 p-2 sm:p-4">

      {/* Page Header */}

      <div className="flex flex-col justify-between gap-4 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <Users className="h-7 w-7" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Add Customer
            </h1>

            <p className="text-sm text-muted-foreground">
              Register a customer and configure their account details.
            </p>
          </div>
        </div>

        <Link href="/dashboard/customer">
          <Button type="button" variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Customers
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Customer Details */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="h-5 w-5" />
              Customer Details
            </CardTitle>

            <CardDescription>
              Enter the customer's identifying and contact information.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 sm:grid-cols-2">

            {([
              ["customerNumber", "Customer Number", "e.g. CUST001"],
              ["name", "Customer Name", "Full name"],
              ["businessName", "Business Name", "Optional"],
              ["nicNumber", "NIC Number", "Optional"],
              ["phone", "Phone Number", "e.g. 0771234567"],
              ["email", "Email Address", "Optional"],
            ] as const).map(([name, label, placeholder]) => (
              <div key={name} className="space-y-2">
                <Label htmlFor={name}>{label}</Label>

                <Input
                  id={name}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  type={
                    name === "email"
                      ? "email"
                      : name === "phone"
                        ? "tel"
                        : "text"
                  }
                  placeholder={placeholder}
                  required={["customerNumber", "name", "phone"].includes(name)}
                />
              </div>
            ))}

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Address</Label>

              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter customer address (optional)"
                  rows={3}
                  className="w-full rounded-lg border bg-background py-2 pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Tax Information */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ReceiptText className="h-5 w-5" />
              Tax Information
            </CardTitle>

            <CardDescription>
              Enter the customer's tax registration information for
              tax invoices and financial records.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 sm:grid-cols-2">

            <div className="space-y-2">
              <Label htmlFor="tinNumber">
                TIN Number
                <span className="ml-1 text-muted-foreground font-normal">
                  (Optional)
                </span>
              </Label>

              <Input
                id="tinNumber"
                name="tinNumber"
                value={formData.tinNumber}
                onChange={(event) => {
                  setFormData((previous) => ({
                    ...previous,
                    tinNumber: event.target.value
                      .toUpperCase()
                      .replace(/\s/g, ""),
                  }));
                }}
                placeholder="Enter Tax Identification Number"
                maxLength={12}
                autoComplete="off"
                className="uppercase"
              />

              <p className="text-xs text-muted-foreground">
                Sri Lankan Taxpayer Identification Number (TIN).
                Leave blank if not available.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

              <div>
                <p className="text-sm font-medium">
                  Tax Information
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Keep the customer's TIN accurate for tax-related
                  documentation and invoice records.
                </p>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Account Settings */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Account Settings
            </CardTitle>

            <CardDescription>
              Configure credit limits, opening balances and account status.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">

            <div className="grid gap-4 sm:grid-cols-2">

              {([
                ["creditLimit", "Credit Limit (LKR)"],
                ["openingBalance", "Opening Balance (LKR)"],
              ] as const).map(([name, label]) => (
                <div key={name} className="space-y-2">
                  <Label htmlFor={name}>{label}</Label>

                  <Input
                    id={name}
                    name={name}
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData[name]}
                    onChange={handleChange}
                  />
                </div>
              ))}

            </div>

            <div className="grid gap-3 sm:grid-cols-2">

              {([
                ["isActive", "Active Account", "Customer account is active."],
                ["allowCredit", "Allow Credit", "Customer can purchase on credit."],
              ] as const).map(([name, label, description]) => (
                <label
                  key={name}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <input
                    type="checkbox"
                    checked={formData[name]}
                    onChange={(event) =>
                      handleCheckboxChange(name, event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-primary"
                  />

                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </label>
              ))}

            </div>

          </CardContent>
        </Card>

        {/* Form Actions */}

        <div className="flex flex-wrap justify-end gap-3">

          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => setFormData(initialFormData)}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>

          <Button type="submit" disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}

            {loading ? "Saving..." : "Register Customer"}
          </Button>

        </div>

      </form>
    </div>
  );
}
