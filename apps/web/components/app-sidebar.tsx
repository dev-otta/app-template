"use client";

import { HouseIcon } from "@phosphor-icons/react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@workspace/ui/components/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { isNavPathActive, navItems } from "@/components/nav-items";
import type { NavIconKey } from "@/components/nav-items";
import { NavUser } from "@/components/nav-user";
import type { NavUserProps } from "@/components/nav-user";
import { APP_NAME } from "@/lib/app-config";

const navIcons = {
  home: HouseIcon,
} as const satisfies Record<NavIconKey, typeof HouseIcon>;

export const AppSidebar = ({ user }: NavUserProps) => {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  const closeMobileSidebar = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              onClick={closeMobileSidebar}
              render={<Link href="/" />}
            >
              <div className="flex size-8 shrink-0 items-center justify-center">
                {/* oxlint-disable-next-line nextjs/no-img-element -- SAFETY: tiny static SVG logo; next/image adds nothing for SVGs and blocks them by default. */}
                <img
                  src="/devotta-labs-logo.svg"
                  alt="Devotta Labs"
                  className="size-7 rounded-sm dark:ring-1 dark:ring-white/15"
                />
              </div>
              <span className="truncate text-base font-semibold tracking-tight">
                {APP_NAME}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main" className="flex flex-col gap-2">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const Icon = navIcons[item.icon];
                  const isItemActive = isNavPathActive(pathname, item.href);

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        aria-current={isItemActive ? "page" : undefined}
                        tooltip={item.title}
                        isActive={isItemActive}
                        onClick={closeMobileSidebar}
                        render={<Link href={item.href} />}
                      >
                        <Icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};
