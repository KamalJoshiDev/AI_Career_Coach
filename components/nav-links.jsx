"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { primaryLinks, toolLinks, accountLink } from "@/components/nav-data";

const isActive = (pathname, href) =>
  pathname === href || pathname.startsWith(`${href}/`);

const pill = "rounded-full px-3.5 py-2 text-sm font-medium transition-colors";
const on = "bg-foreground text-background";
const off = "text-muted-foreground hover:bg-accent hover:text-foreground";

// Top bar navigation: three links, a Tools menu and an account icon
export default function NavLinks() {
  const pathname = usePathname();
  const toolsActive = toolLinks.some((l) => isActive(pathname, l.href));

  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
      {primaryLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`${pill} ${isActive(pathname, link.href) ? on : off}`}
        >
          {link.label}
        </Link>
      ))}

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className={`${pill} inline-flex items-center gap-1 outline-none ${
            toolsActive ? on : off
          }`}
        >
          Tools
          <ChevronDown className="h-3.5 w-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72 rounded-2xl p-2 text-left">
          {toolLinks.map((link) => (
            <DropdownMenuItem key={link.href} asChild>
              <Link
                href={link.href}
                className="flex w-full cursor-pointer flex-col !items-start !gap-0.5 !justify-start rounded-xl px-3 py-2.5 text-left"
              >
                <span className="text-sm font-medium leading-tight">{link.label}</span>
                <span className="text-xs leading-snug text-muted-foreground">{link.hint}</span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Link
        href={accountLink.href}
        aria-label={accountLink.label}
        title={accountLink.label}
        className={`grid h-10 w-10 place-items-center rounded-full border border-border transition-colors ${
          isActive(pathname, accountLink.href) ? on : "bg-card/70 hover:bg-accent"
        }`}
      >
        <Settings className="h-[18px] w-[18px]" />
      </Link>
    </nav>
  );
}
