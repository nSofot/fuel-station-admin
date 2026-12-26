"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import {
  ArrowLeft,
  Users,
  Save,
  Loader2,
  UserRound,
  Phone,
  Wallet,
  Landmark,
  ShieldCheck,
} from "lucide-react";

type EmployeeForm = {
  employeeNumber: string;
  fullName: string;
  nicNumber: string;
  phone: string;
  address: string;
  email: string;
  jobPosition: string;
  joiningDate: string;
  status: "ACTIVE" | "INACTIVE" | "RESIGNED" | "TERMINATED";
  emergencyContactName: string;
  emergencyContactPhone: string;
  basicSalary: string;
  bankName: string;
  bankBranch: string;
  bankAccount: string;
};

const initialFormData: EmployeeForm = {
  employeeNumber: "",
  fullName: "",
  nicNumber: "",
  phone: "",
  address: "",
  email: "",
  jobPosition: "",
  joiningDate: "",
  status: "ACTIVE",
  emergencyContactName: "",
  emergencyContactPhone: "",
  basicSalary: "0",
  bankName: "",
  bankBranch: "",
  bankAccount: "",
};

function EditEmployeeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const employeeId = searchParams.get("employeeId");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<EmployeeForm>(initialFormData);

  // ==========================================
  // Fetch Employee Details
  // ==========================================

  useEffect(() => {
    if (!employeeId) {
      toast.error("Employee ID is missing.");
      router.replace("/dashboard/employee");
      return;
    }

    const fetchEmployee = async () => {
      try {
        setLoading(true);

        const response = await api.get(
          `/api/employee/byid?id=${encodeURIComponent(employeeId)}`,
        );

        // const employee = response.data.data;

        const employee = response.data.data ?? response.data.employee;

        if (!employee) {
          throw new Error("Employee information not found.");
        }

        setFormData({
          employeeNumber: employee.employeeNumber ?? "",
          fullName: employee.fullName ?? "",
          nicNumber: employee.nicNumber ?? "",
          phone: employee.phone ?? "",
          address: employee.address ?? "",
          email: employee.email ?? "",
          jobPosition: employee.jobPosition ?? "",

          joiningDate: employee.joiningDate
            ? String(employee.joiningDate).slice(0, 10)
            : "",

          status: employee.status ?? "ACTIVE",

          emergencyContactName: employee.emergencyContactName ?? "",

          emergencyContactPhone: employee.emergencyContactPhone ?? "",

          basicSalary:
            employee.basicSalary != null ? String(employee.basicSalary) : "0",

          bankName: employee.bankName ?? "",
          bankBranch: employee.bankBranch ?? "",
          bankAccount: employee.bankAccount ?? "",
        });
      } catch (error: any) {
        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Failed to load employee details.",
        );

        router.replace("/dashboard/employee");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [employeeId, router]);

  // ==========================================
  // Handle Form Changes
  // ==========================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "employeeNumber" ? value.toUpperCase() : value,
    }));
  };

  // ==========================================
  // Validate Form
  // ==========================================

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      toast.error("Employee name is required.");
      return false;
    }

    if (!formData.jobPosition.trim()) {
      toast.error("Job position is required.");
      return false;
    }

    if (!formData.joiningDate) {
      toast.error("Joining date is required.");
      return false;
    }

    if (
      formData.basicSalary === "" ||
      !/^\d{1,12}(\.\d{1,2})?$/.test(formData.basicSalary) ||
      !Number.isFinite(Number(formData.basicSalary)) ||
      Number(formData.basicSalary) < 0
    ) {
      toast.error("Enter a valid basic salary.");
      return false;
    }

    if (
      formData.nicNumber &&
      !/^(\d{9}[vVxX]|\d{12})$/.test(formData.nicNumber)
    ) {
      toast.error("Enter a valid Sri Lankan NIC number.");
      return false;
    }

    const phoneRegex = /^(\+94|0)?7[0-9]{8}$/;

    if (formData.phone && !phoneRegex.test(formData.phone)) {
      toast.error("Enter a valid Sri Lankan mobile number.");
      return false;
    }

    if (
      formData.emergencyContactPhone &&
      !phoneRegex.test(formData.emergencyContactPhone)
    ) {
      toast.error("Enter a valid emergency contact number.");
      return false;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Enter a valid email address.");
      return false;
    }

    return true;
  };

  // ==========================================
  // Update Employee
  // ==========================================

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!employeeId) {
      toast.error("Employee ID is missing.");
      return;
    }

    if (!validateForm()) return;

    try {
      setSaving(true);

      const payload = {
        fullName: formData.fullName.trim(),

        nicNumber: formData.nicNumber.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        email: formData.email.trim().toLowerCase() || null,

        jobPosition: formData.jobPosition.trim(),

        joiningDate: formData.joiningDate,

        status: formData.status,

        emergencyContactName: formData.emergencyContactName.trim() || null,

        emergencyContactPhone: formData.emergencyContactPhone.trim() || null,

        basicSalary: Number(formData.basicSalary),

        bankName: formData.bankName.trim() || null,
        bankBranch: formData.bankBranch.trim() || null,
        bankAccount: formData.bankAccount.trim() || null,
      };

      const response = await api.put(
        `/api/employee?id=${encodeURIComponent(employeeId)}`,
        payload,
      );

      toast.success(response.data.message || "Employee updated successfully.");

      router.push("/dashboard/employee");
      router.refresh();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to update employee.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // Loading Screen
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Loading employee details...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // Reusable Input Classes
  // ==========================================

  const inputClass =
    "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary";

  const labelClass = "text-sm font-medium";

  return (
    <div className="flex min-h-full w-full flex-col gap-5 p-2 sm:p-4">
      {/* Header */}

      <div className="rounded-xl border bg-background p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3">
              <Users className="h-7 w-7 text-primary" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Edit Employee
              </h1>

              <p className="text-sm text-muted-foreground">
                Update employee information.
              </p>
            </div>
          </div>

          <Link href="/dashboard/employee">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Employees
            </Button>
          </Link>
        </div>
      </div>

      {/* Employee Form */}

      <div className="w-full max-w-4xl rounded-xl border bg-background p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Basic Information */}

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-primary" />

              <div>
                <h2 className="text-lg font-semibold">Basic Information</h2>

                <p className="text-sm text-muted-foreground">
                  Employee identification details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="employeeNumber" className={labelClass}>
                  Employee Number
                </label>

                <input
                  id="employeeNumber"
                  name="employeeNumber"
                  value={formData.employeeNumber}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-muted`}
                />

                <p className="text-xs text-muted-foreground">
                  Employee number cannot be changed.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="fullName" className={labelClass}>
                  Full Name *
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="nicNumber" className={labelClass}>
                  NIC Number
                </label>

                <input
                  id="nicNumber"
                  name="nicNumber"
                  value={formData.nicNumber}
                  onChange={handleChange}
                  maxLength={12}
                  placeholder="e.g. 199512345678"
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="jobPosition" className={labelClass}>
                  Job Position *
                </label>

                <input
                  id="jobPosition"
                  name="jobPosition"
                  value={formData.jobPosition}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="joiningDate" className={labelClass}>
                  Joining Date *
                </label>

                <input
                  id="joiningDate"
                  name="joiningDate"
                  type="date"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="status" className={labelClass}>
                  Employee Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="RESIGNED">Resigned</option>
                  <option value="TERMINATED">Terminated</option>
                </select>
              </div>
            </div>
          </section>

          <div className="border-t" />

          {/* Contact Information */}

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-primary" />

              <div>
                <h2 className="text-lg font-semibold">Contact Information</h2>

                <p className="text-sm text-muted-foreground">
                  Employee contact details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="phone" className={labelClass}>
                  Mobile Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 0771234567"
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className={labelClass}>
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@example.com"
                  className={inputClass}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="address" className={labelClass}>
                  Residential Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className="w-full resize-none rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </section>

          <div className="border-t" />

          {/* Emergency Contact */}

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />

              <div>
                <h2 className="text-lg font-semibold">Emergency Contact</h2>

                <p className="text-sm text-muted-foreground">
                  Emergency contact information.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="emergencyContactName" className={labelClass}>
                  Contact Person Name
                </label>

                <input
                  id="emergencyContactName"
                  name="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="emergencyContactPhone" className={labelClass}>
                  Emergency Contact Number
                </label>

                <input
                  id="emergencyContactPhone"
                  name="emergencyContactPhone"
                  type="tel"
                  value={formData.emergencyContactPhone}
                  onChange={handleChange}
                  placeholder="e.g. 0771234567"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t" />

          {/* Salary Information */}

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />

              <div>
                <h2 className="text-lg font-semibold">Salary Information</h2>

                <p className="text-sm text-muted-foreground">
                  Monthly basic salary.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="basicSalary" className={labelClass}>
                  Basic Salary (LKR) *
                </label>

                <input
                  id="basicSalary"
                  name="basicSalary"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.basicSalary}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />

                <p className="text-xs text-muted-foreground">
                  Monthly basic salary in Sri Lankan Rupees.
                </p>
              </div>
            </div>
          </section>

          <div className="border-t" />

          {/* Bank Information */}

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Landmark className="h-5 w-5 text-primary" />

              <div>
                <h2 className="text-lg font-semibold">Bank Information</h2>

                <p className="text-sm text-muted-foreground">
                  Bank details for salary payments.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="bankName" className={labelClass}>
                  Bank Name
                </label>

                <input
                  id="bankName"
                  name="bankName"
                  value={formData.bankName}
                  onChange={handleChange}
                  placeholder="e.g. Bank of Ceylon"
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="bankBranch" className={labelClass}>
                  Bank Branch
                </label>

                <input
                  id="bankBranch"
                  name="bankBranch"
                  value={formData.bankBranch}
                  onChange={handleChange}
                  placeholder="e.g. Colombo"
                  className={inputClass}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="bankAccount" className={labelClass}>
                  Bank Account Number
                </label>

                <input
                  id="bankAccount"
                  name="bankAccount"
                  value={formData.bankAccount}
                  onChange={handleChange}
                  placeholder="Enter bank account number"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t" />

          {/* Form Actions */}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link href="/dashboard/employee">
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2 sm:w-auto"
                disabled={saving}
              >
                <ArrowLeft className="h-4 w-4" />
                Cancel
              </Button>
            </Link>

            <Button
              type="submit"
              disabled={saving || !employeeId}
              className="gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Employee...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Update Employee
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditEmployeePage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground" aria-busy="true">
          Loading employee...
        </div>
      }
    >
      <EditEmployeeForm />
    </Suspense>
  );
}
