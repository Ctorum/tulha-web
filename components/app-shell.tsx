"use client";

// Decide o que mostrar com base na sessão: login/cadastro/onboarding sem nav nem
// sincronização, ou o app inteiro (Nav + PantryProvider) uma vez que a pessoa tem
// uma tulha. Também redireciona quem está no lugar errado (sem sessão tentando ver
// a despensa, com sessão tentando ver o login, etc).

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { PantryProvider } from "@/lib/pantry";
import { ItemSheet, Nav, StorageNotice, Toast } from "./shell";
import { HouseholdLink } from "./household-link";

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

  // Antes de ler o localStorage não dá pra saber qual tela mostrar; nada pisca.
  if (!ready) return null;

  // `children` é a página da rota atual, que no caso de "/" (Despensa) usa
  // usePantry() — chamar esse hook fora do <PantryProvider> abaixo quebra a
  // renderização inteira. Então enquanto a sessão não autoriza a rota atual,
  // não renderiza `children` de jeito nenhum: mostra só a própria tela de
  // auth/onboarding (que não usa o hook) ou nada, enquanto o efeito acima
  // redireciona.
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
      <Toast />
    </PantryProvider>
  );
}
