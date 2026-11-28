import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Young_Serif } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { ThemeToggle, themeScript } from "@/components/theme-toggle";
import "./globals.css";

const body = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});
const display = Young_Serif({ variable: "--font-display", weight: "400", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Tulha",
  description: "A despensa da casa, compartilhada pela família.",
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
  appleWebApp: { capable: true, title: "Tulha", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf9f3" },
    { media: "(prefers-color-scheme: dark)", color: "#141d33" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* extensões (Grammarly etc.) injetam atributos no body antes da hidratação */}
      <body suppressHydrationWarning>
        <AuthProvider>
          <a href="#conteudo" className="skip-link">
            Pular para o conteúdo
          </a>
          <div className="app">
            <ThemeToggle />
            <AppShell>{children}</AppShell>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
