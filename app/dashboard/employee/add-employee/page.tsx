
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";

import Link from "next/link";

import {
  ArrowLeft,
  Users,
  Save,
  Loader2,
  UserRound,
  Phone,
  BriefcaseBusiness,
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
  status: "ACTIVE" | "INACTIVE";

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

export default function AddEmployeePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<EmployeeForm>(
    initialFormData
  );

  // Handle form changes

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "employeeNumber"
        ? value.toUpperCase()
        : value,
    }));
  };

  // Validate form

  const validateForm = () => {
    if (!formData.employeeNumber.trim()) {
      toast.error("Employee number is required.");
      return false;
    }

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

    if (
      formData.phone &&
      !phoneRegex.test(formData.phone)
    ) {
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

    if (
      formData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      toast.error("Enter a valid email address.");
      return false;
    }

    return true;
  };

  // Submit employee

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const payload = {
        employeeNumber: formData.employeeNumber.trim(),
        fullName: formData.fullName.trim(),
        nicNumber: formData.nicNumber.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        email: formData.email.trim().toLowerCase() || null,

        jobPosition: formData.jobPosition.trim(),

        joiningDate: formData.joiningDate,

        status: formData.status,

        emergencyContactName:
          formData.emergencyContactName.trim() || null,

        emergencyContactPhone:
          formData.emergencyContactPhone.trim() || null,

        basicSalary: Number(formData.basicSalary),

        bankName: formData.bankName.trim() || null,
        bankBranch: formData.bankBranch.trim() || null,
        bankAccount: formData.bankAccount.trim() || null,
      };

      const response = await api.post(
        "/api/employee",
        payload
      );

      toast.success(
        response.data.message ||
        "Employee registered successfully."
      );

      router.push("/dashboard/employee");
      router.refresh();

    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
        "Failed to register employee."
      );

    } finally {
      setLoading(false);
    }
  };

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
                Add Employee
              </h1>

              <p className="text-sm text-muted-foreground">
                Register a new employee in your fuel station.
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
                <h2 className="text-lg font-semibold">
                  Basic Information
                </h2>

                <p className="text-sm text-muted-foreground">
                  Enter employee identification details.
                </p>
              </div>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="space-y-2">
                <label htmlFor="employeeNumber" className="text-sm font-medium">
                  Employee Number *
                </label>

                <input
                  id="employeeNumber"
                  name="employeeNumber"
                  value={formData.employeeNumber}
                  onChange={handleChange}
                  placeholder="e.g. EMP-001"
                  maxLength={30}
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="fullName" className="text-sm font-medium">
                  Full Name *
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter employee full name"
                  maxLength={150}
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="nicNumber" className="text-sm font-medium">
                  NIC Number
                </label>

                <input
                  id="nicNumber"
                  name="nicNumber"
                  value={formData.nicNumber}
                  onChange={handleChange}
                  placeholder="e.g. 199512345678"
                  maxLength={12}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="jobPosition" className="text-sm font-medium">
                  Job Position *
                </label>

                <input
                  id="jobPosition"
                  name="jobPosition"
                  value={formData.jobPosition}
                  onChange={handleChange}
                  placeholder="e.g. Fuel Attendant"
                  maxLength={100}
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="joiningDate" className="text-sm font-medium">
                  Joining Date *
                </label>

                <input
                  id="joiningDate"
                  name="joiningDate"
                  type="date"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  required
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="status" className="text-sm font-medium">
                  Employee Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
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
                <h2 className="text-lg font-semibold">
                  Contact Information
                </h2>

                <p className="text-sm text-muted-foreground">
                  Enter employee contact details.
                </p>
              </div>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-medium">
                  Mobile Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 0771234567"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@example.com"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="address" className="text-sm font-medium">
                  Residential Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter residential address..."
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
                <h2 className="text-lg font-semibold">
                  Emergency Contact
                </h2>

                <p className="text-sm text-muted-foreground">
                  Enter an emergency contact person.
                </p>
              </div>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="space-y-2">
                <label htmlFor="emergencyContactName" className="text-sm font-medium">
                  Contact Person Name
                </label>

                <input
                  id="emergencyContactName"
                  name="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={handleChange}
                  placeholder="Enter contact person name"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="emergencyContactPhone" className="text-sm font-medium">
                  Emergency Contact Number
                </label>

                <input
                  id="emergencyContactPhone"
                  name="emergencyContactPhone"
                  type="tel"
                  value={formData.emergencyContactPhone}
                  onChange={handleChange}
                  placeholder="e.g. 0771234567"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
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
                <h2 className="text-lg font-semibold">
                  Salary Information
                </h2>

                <p className="text-sm text-muted-foreground">
                  Enter the employee's basic monthly salary.
                </p>
              </div>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="space-y-2">
                <label htmlFor="basicSalary" className="text-sm font-medium">
                  Basic Salary (LKR)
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
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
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
                <h2 className="text-lg font-semibold">
                  Bank Information
                </h2>

                <p className="text-sm text-muted-foreground">
                  Enter bank details for salary payments.
                </p>
              </div>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="space-y-2">
                <label htmlFor="bankName" className="text-sm font-medium">
                  Bank Name
                </label>

                <input
                  id="bankName"
                  name="bankName"
                  value={formData.bankName}
                  onChange={handleChange}
                  placeholder="e.g. Bank of Ceylon"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="bankBranch" className="text-sm font-medium">
                  Bank Branch
                </label>

                <input
                  id="bankBranch"
                  name="bankBranch"
                  value={formData.bankBranch}
                  onChange={handleChange}
                  placeholder="e.g. Colombo"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="bankAccount" className="text-sm font-medium">
                  Bank Account Number
                </label>

                <input
                  id="bankAccount"
                  name="bankAccount"
                  value={formData.bankAccount}
                  onChange={handleChange}
                  placeholder="Enter bank account number"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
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
                  Saving Employee...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Register Employee
                </>
              )}

            </Button>

          </div>

        </form>

      </div>

    </div>
  );
}
