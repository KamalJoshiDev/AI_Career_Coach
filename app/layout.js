import { Fraunces, Outfit, DM_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";

// Fraunces: high-contrast serif for headlines. Outfit: friendly geometric body.
// DM Mono: small labels and numbers.
const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-display",
  display: "swap",
});
const body = Outfit({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "AI Career Coach",
  description:
    "An AI career coach: industry insights, a resume builder with ATS score, tailored cover letters and interview practice.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        // Colours come from the site's CSS variables, so the sign-in box
        // follows the light / dark switch.
        variables: {
          colorPrimary: "hsl(var(--primary))",
          colorPrimaryForeground: "hsl(var(--primary-foreground))",
          colorBackground: "hsl(var(--card))",
          colorForeground: "hsl(var(--foreground))",
          colorMuted: "hsl(var(--muted))",
          colorMutedForeground: "hsl(var(--muted-foreground))",
          colorInput: "hsl(var(--background))",
          colorInputForeground: "hsl(var(--foreground))",
          colorRing: "hsl(var(--ring))",
          borderRadius: "1rem",
          fontFamily: "var(--font-body)",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="icon" href="/logo.png" sizes="any" />
        </head>
        <body className={`${body.variable} ${display.variable} ${mono.variable} font-sans`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <div className="page-lines" aria-hidden="true" />
            <Header />
            <main className="min-h-screen">{children}</main>
            <Toaster
              richColors
              toastOptions={{
                classNames: {
                  toast: "!rounded-xl !border !font-sans",
                },
              }}
            />

            <footer className="border-t border-border/70 py-10">
              <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 text-sm sm:flex-row">
                <p className="flex items-center gap-2 font-display text-lg">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">
                    C
                  </span>
                  Career<span className="-ml-1.5 text-primary">.</span>Coach
                </p>
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Built by Kamal Joshi
                </p>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
