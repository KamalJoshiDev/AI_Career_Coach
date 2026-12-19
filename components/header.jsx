import React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { checkUser } from "@/lib/checkUser";
import ThemeToggle from "@/components/theme-toggle";
import NavLinks from "@/components/nav-links";
import { navLinks } from "@/components/nav-data";
import CtaButton from "@/components/cta-button";

export default async function Header() {
  await checkUser();

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="flex h-20 items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-foreground font-display text-base font-semibold text-background">
            C
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            Career<span className="text-primary">.</span>Coach
          </span>
        </Link>

        {/* Everything else sits on the right; the middle stays empty */}
        <div className="flex items-center gap-2">
          <Show when="signed-in">
            <NavLinks />
          </Show>

          <ThemeToggle />

          <Show when="signed-in">
            {/* Menu for small screens */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card/70 lg:hidden"
                >
                  <Menu className="h-[18px] w-[18px]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {navLinks.map((link) => (
                  <DropdownMenuItem key={link.href} asChild>
                    <Link href={link.href}>{link.label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10",
                  userButtonPopoverCard: "shadow-xl",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}
              afterSignOutUrl="/"
            />
          </Show>

          <Show when="signed-out">
            <SignInButton>
              <button
                type="button"
                className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
              >
                Sign in
              </button>
            </SignInButton>
            <CtaButton href="/overview" tone="dark" size="sm">
              Get started
            </CtaButton>
          </Show>
        </div>
      </div>
    </header>
  );
}
