export type NavIconKey = "home";

export interface NavItem {
  href: string;
  icon: NavIconKey;
  title: string;
}

export const navItems: readonly NavItem[] = [
  { href: "/", icon: "home", title: "Home" },
];

export const isNavPathActive = (pathname: string, href: string) => {
  const normalizedPathname = pathname.toLowerCase();
  const normalizedHref = href.toLowerCase();

  return (
    normalizedPathname === normalizedHref ||
    normalizedPathname.startsWith(`${normalizedHref}/`)
  );
};
