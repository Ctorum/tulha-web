# tulha-web

Convenção do projeto: sem comentários no código (fora `eslint-disable`/`@ts-expect-error`, que não são "comentários" nesse sentido — ficam onde precisarem). O código deve ser autoexplicativo. Não reintroduza comentários explicativos em código novo.

## Autenticação

`lib/auth.tsx` guarda `{token, user, household}` como um único blob em `localStorage`. `lib/api.ts`'s `send()` anexa `Authorization: Bearer` automaticamente em toda chamada e, num 401, limpa a sessão e dispara o evento `tulha:unauthorized` (capturado pelo `AuthProvider`).

**Regra que não pode quebrar de novo**: em `components/app-shell.tsx`, `{children}` (a página da rota atual) nunca pode renderizar numa rota que a sessão atual não autoriza. Várias páginas (`/`, `/vence`, `/lista`, `/consumo`) chamam `usePantry()` incondicionalmente e quebram fora do `<PantryProvider>`. Enquanto um redirecionamento está pendente, o `AppShell` precisa devolver `null` ou a própria tela de auth/onboarding — nunca `children`. Isso já causou um crash pra todo visitante sem sessão salva (incógnito, aparelho novo) numa versão anterior.

## Tokens de API

`/tulha` tem uma seção de tokens pessoais (`POST/GET /auth/tokens`, `DELETE /auth/tokens/:id`), separada da sessão de login — não mexe em `{token, user, household}`. O valor bruto do token só vem na resposta do `POST`; a tela de criação precisa mostrar esse valor numa área isolada do resto da UI (`newToken` em `app/tulha/page.tsx`), com cópia explícita e uma ação de dismiss clara ("Pronto, copiei"), já que ele nunca mais é mostrado depois disso — nem pela API, nem guardado em lugar nenhum do front.

## Config de produção

`NEXT_PUBLIC_API_URL` precisa estar certo nas Environment Variables da Vercel (produção: `https://api.tulha.scopev.com.br`). É compilado no build, não é configurável em runtime — um valor errado quebra o app inteiro silenciosamente (sem erro de build) até alguém testar num browser de verdade.

## Design

O sistema de design vive em `PRODUCT.md`/`DESIGN.md` na raiz e no skill `impeccable`. Qualquer UI nova carrega esse skill antes de escrever código e reusa o vocabulário existente (classes `.field`/`.input`/`.btn-*`, tema escuro por padrão, Young Serif só em títulos de página/seção — nunca em botão, rótulo ou campo) em vez de inventar um padrão novo.
