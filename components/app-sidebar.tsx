
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Fuel,
  Warehouse,
  Droplets,
  Truck,
  Gauge,
  Calculator,
  Clock3,
  Wrench,
  UsersRound,
  Building2,
  ReceiptText,
  Wallet,
  Banknote,
  Landmark,
  ArrowLeftRight,
  ContactRound,
  ClipboardCheck,
  Bell,
  History,
  Settings,
  ChartNoAxesCombined,
  ShieldCheck,
  ChevronDown,
  FileText,
  CreditCard,
  HandCoins,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

// --------------------------------------------------
// Types
// --------------------------------------------------

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavigationGroupProps = {
  label: string;
  icon: LucideIcon;
  items: NavigationItem[];
  pathname: string;
};

// --------------------------------------------------
// Navigation Configuration
// --------------------------------------------------

const fuelOperations: NavigationItem[] = [
  {
    label: "Fuel Products & Prices",
    href: "/dashboard/fuel/products?pageNumber=1&pageSize=10",
    icon: Fuel,
  },
  {
    label: "Tanks & Stock",
    href: "/dashboard/fuel/tanks",
    icon: Warehouse,
  },
  {
    label: "Tank Dips",
    href: "/dashboard/fuel/tank-dips",
    icon: Droplets,
  },
  {
    label: "Fuel Deliveries",
    href: "/dashboard/fuel/deliveries",
    icon: Truck,
  },
  {
    label: "Pumps & Nozzles",
    href: "/dashboard/fuel/pumps",
    icon: Gauge,
  },
  {
    label: "Meter Readings & Sales",
    href: "/dashboard/fuel/sales",
    icon: Calculator,
  },
  {
    label: "Shifts & Closing",
    href: "/dashboard/fuel/shifts",
    icon: Clock3,
  },
  {
    label: "Pump Maintenance",
    href: "/dashboard/fuel/maintenance",
    icon: Wrench,
  },
];

const businessManagement: NavigationItem[] = [
  {
    label: "Customers & Credit",
    href: "/dashboard/customer?pageNumber=1&pageSize=10",
    icon: UsersRound,
  },
  {
    label: "Suppliers",
    href: "/dashboard/suppliers?pageNumber=1&pageSize=10",
    icon: Building2,
  },
];

const finance: NavigationItem[] = [
  {
    label: "Customer Receipts",
    href: "/dashboard/finance/receipts",
    icon: ReceiptText,
  },
  {
    label: "Supplier Payments",
    href: "/dashboard/finance/supplier-payments",
    icon: Wallet,
  },
  {
    label: "Other Receipts",
    href: "/dashboard/finance/other-receipts",
    icon: HandCoins,
  },
  {
    label: "Other Payments",
    href: "/dashboard/finance/other-payments",
    icon: CreditCard,
  },
  {
    label: "Daily Expenses",
    href: "/dashboard/finance/expenses",
    icon: Calculator,
  },
  {
    label: "Cash Book",
    href: "/dashboard/finance/cash-book",
    icon: Banknote,
  },
  {
    label: "Bank Book",
    href: "/dashboard/finance/bank-book",
    icon: Landmark,
  },
  {
    label: "Cash / Bank Transfers",
    href: "/dashboard/finance/transfers",
    icon: ArrowLeftRight,
  },
];

const people: NavigationItem[] = [
  {
    label: "Employees",
    href: "/dashboard/employee?pageNumber=1&pageSize=10",
    icon: ContactRound,
  },
  {
    label: "Payroll",
    href: "/dashboard/payroll",
    icon: Wallet,
  },
];

const administration: NavigationItem[] = [
  {
    label: "Users & Roles",
    href: "/dashboard/administration/users?pageNumber=1&pageSize=10",
    icon: UsersRound,
  },
  // asignment of permissions to roles will be handled in the user management section, so we don't need a separate navigation item for that
  {
    label: "Roles & Permissions",
    href: "/dashboard/administration/roles?pageNumber=1&pageSize=10",
    icon: ShieldCheck,
  },
  {
    label: "Approvals",
    href: "/dashboard/administration/approvals",
    icon: ClipboardCheck,
  },
  {
    label: "Notifications",
    href: "/dashboard/administration/notifications",
    icon: Bell,
  },
  {
    label: "Audit Logs",
    href: "/dashboard/administration/audit-logs",
    icon: History,
  },
  {
    label: "System Settings",
    href: "/dashboard/administration/settings",
    icon: Settings,
  },
];

// --------------------------------------------------
// Route Matching
// --------------------------------------------------

function matchesRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// --------------------------------------------------
// Single Navigation Link
// --------------------------------------------------

function NavigationLink({
  item,
  pathname,
}: {
  item: NavigationItem;
  pathname: string;
}) {
  const { setOpenMobile } = useSidebar();

  const active = matchesRoute(pathname, item.href);
  const Icon = item.icon;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setOpenMobile(false)}
          />
        }
        isActive={active}
        tooltip={item.label}
      >
        <Icon aria-hidden="true" />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

// --------------------------------------------------
// Collapsible Navigation Group
// --------------------------------------------------

function NavigationGroup({
  label,
  icon: Icon,
  items,
  pathname,
}: NavigationGroupProps) {
  const {
    state,
    isMobile,
    setOpen,
    setOpenMobile,
  } = useSidebar();

  const sectionActive = items.some((item) =>
    matchesRoute(pathname, item.href)
  );

  const [expanded, setExpanded] = useState(sectionActive);

  // Keep labels visible on mobile.
  const iconOnly = state === "collapsed" && !isMobile;

  const submenuVisible = expanded && !iconOnly;

  function toggleSection() {
    if (iconOnly) {
      setOpen(true);
      setExpanded(true);
      return;
    }

    setExpanded((current) => !current);
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        type="button"
        tooltip={label}
        isActive={sectionActive}
        aria-expanded={submenuVisible}
        onClick={toggleSection}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>

        <ChevronDown
          aria-hidden="true"
          className={`ml-auto transition-transform duration-200 motion-reduce:transition-none ${
            submenuVisible ? "rotate-180" : ""
          }`}
        />
      </SidebarMenuButton>

      <SidebarMenuSub hidden={!submenuVisible}>
        {items.map((item) => {
          const active = matchesRoute(pathname, item.href);
          const ItemIcon = item.icon;

          return (
            <SidebarMenuSubItem key={item.href}>
              <SidebarMenuSubButton
                render={
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpenMobile(false)}
                  />
                }
                isActive={active}
              >
                <ItemIcon aria-hidden="true" />
                <span>{item.label}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          );
        })}
      </SidebarMenuSub>
    </SidebarMenuItem>
  );
}

// --------------------------------------------------
// Main App Sidebar
// --------------------------------------------------

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">

      {/* ------------------------------------------ */}
      {/* BRAND / HEADER */}
      {/* ------------------------------------------ */}

      <SidebarHeader className="border-b">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Auto Care Filling Station"
              render={
                <Link
                  href="/dashboard"
                  onClick={() => setOpenMobile(false)}
                />
              }
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Fuel className="size-5" aria-hidden="true" />
              </span>

              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate font-bold">
                  AUTO CARE
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  Filling Station ERP
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* ------------------------------------------ */}
      {/* SIDEBAR CONTENT */}
      {/* ------------------------------------------ */}

      <SidebarContent>

        {/* OVERVIEW */}

        <SidebarGroup>
          <SidebarGroupLabel>
            Overview
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <NavigationLink
                pathname={pathname}
                item={{
                  label: "Dashboard",
                  href: "/dashboard",
                  icon: LayoutDashboard,
                }}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* FUEL OPERATIONS */}

        <SidebarGroup>
          <SidebarGroupLabel>
            Operations
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <NavigationGroup
                key={`fuel-${pathname}`}
                label="Fuel Operations"
                icon={Fuel}
                items={fuelOperations}
                pathname={pathname}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* BUSINESS MANAGEMENT */}

        <SidebarGroup>
          <SidebarGroupLabel>
            Business Management
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <NavigationGroup
                key={`business-${pathname}`}
                label="Customers & Suppliers"
                icon={UsersRound}
                items={businessManagement}
                pathname={pathname}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* FINANCE */}

        <SidebarGroup>
          <SidebarGroupLabel>
            Finance
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <NavigationGroup
                key={`finance-${pathname}`}
                label="Financial Management"
                icon={Wallet}
                items={finance}
                pathname={pathname}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* EMPLOYEES AND PAYROLL */}

        <SidebarGroup>
          <SidebarGroupLabel>
            Human Resources
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {people.map((item) => (
                <NavigationLink
                  key={item.href}
                  item={item}
                  pathname={pathname}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* REPORTS */}

        <SidebarGroup>
          <SidebarGroupLabel>
            Analysis
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <NavigationLink
                pathname={pathname}
                item={{
                  label: "Reports",
                  href: "/dashboard/reports",
                  icon: ChartNoAxesCombined,
                }}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* ADMINISTRATION */}

        <SidebarGroup>
          <SidebarGroupLabel>
            System
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              <NavigationGroup
                key={`admin-${pathname}`}
                label="Administration"
                icon={ShieldCheck}
                items={administration}
                pathname={pathname}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>

      {/* ------------------------------------------ */}
      {/* FOOTER */}
      {/* ------------------------------------------ */}

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <NavigationLink
            pathname={pathname}
            item={{
              label: "System Settings",
              href: "/dashboard/administration/settings",
              icon: Settings,
            }}
          />
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
