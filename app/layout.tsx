import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Young_Serif } from "next/font/google";
import { PantryProvider } from "@/lib/pantry";
import { ItemSheet, Nav, StorageNotice, Toast } from "@/components/shell";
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
  // PNGs em public/ (icon-*.png, apple-icon.png) chegam com o ícone novo; enquanto isso o SVG serve de favicon.
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  appleWebApp: { capable: true, title: "Tulha", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fbf9f3",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${body.variable} ${display.variable}`}>
      <body>
        <PantryProvider>
          <a href="#conteudo" className="skip-link">
            Pular para o conteúdo
          </a>
          <div className="app">
            <Nav />
            <main id="conteudo" className="main">
              <StorageNotice />
              {children}
            </main>
          </div>
          <ItemSheet />
          <Toast />
        </PantryProvider>
      </body>
    </html>
  );
}
