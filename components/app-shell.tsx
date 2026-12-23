"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { PantryProvider } from "@/lib/pantry";
import { ItemSheet, Nav, StorageNotice, Toast } from "./shell";
import { HouseholdLink } from "./household-link";
import { RecipeSheet } from "./recipe-sheet";

const PUBLIC_PATHS = new Set(["/login", "/signup"]);
const ONBOARDING_PATH = "/onboarding";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { ready, token, household } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      if (!PUBLIC_PATHS.has(pathname)) router.replace("/login");
      return;
    }
    if (!household) {
      if (pathname !== ONBOARDING_PATH) router.replace(ONBOARDING_PATH);
      return;
    }
    if (PUBLIC_PATHS.has(pathname) || pathname === ONBOARDING_PATH) router.replace("/");
  }, [ready, token, household, pathname, router]);

  if (!ready) return null;

  if (!token) {
    if (PUBLIC_PATHS.has(pathname)) {
      return (
        <main id="conteudo" className="main main-auth">
          {children}
        </main>
      );
    }
    return null;
  }

  if (!household) {
    if (pathname === ONBOARDING_PATH) {
      return (
        <main id="conteudo" className="main main-auth">
          {children}
        </main>
      );
    }
    return null;
  }

  if (PUBLIC_PATHS.has(pathname) || pathname === ONBOARDING_PATH) {
    return null;
  }

  return (
    <PantryProvider>
      <HouseholdLink />
      <Nav />
      <main id="conteudo" className="main">
        <StorageNotice />
        {children}
      </main>
      <ItemSheet />
      <RecipeSheet />
      <Toast />
    </PantryProvider>
  );
}
