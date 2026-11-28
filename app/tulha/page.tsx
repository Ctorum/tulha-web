"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, type ApiTokenInfo, type HouseholdDetail, type NewApiToken } from "@/lib/auth";
import { Skeleton } from "@/components/shell";
import { IconCopy, IconKey, IconLogout, IconTrash, IconUsers } from "@/components/icons";

type ConfirmAction = { title: string; body: string; confirmLabel: string; run: () => Promise<void> } | null;

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

function CopyBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }
  return (
    <div className="code-wrap">
      <div className="code-row">
        <pre className="code-block">
          <code>{code}</code>
        </pre>
        <button type="button" className="icon-btn" aria-label="Copiar" onClick={() => void copy()}>
          <IconCopy size={18} />
        </button>
      </div>
      {copied && <span className="code-copied">Copiado!</span>}
    </div>
  );
}

const LOCAL_CONFIG_SNIPPET = `{
  "mcpServers": {
    "tulha": {
      "command": "npx",
      "args": ["-y", "github:Ctorum/tulha-mcp"],
      "env": {
        "TULHA_EMAIL": "seu@email.com",
        "TULHA_PASSWORD": "sua-senha"
      }
    }
  }
}`;

const CODEX_CONFIG_SNIPPET = `[mcp_servers.tulha]
url = "https://mcp.tulha.scopev.com.br/mcp"
bearer_token_env_var = "TULHA_MCP_TOKEN"`;

export default function HouseholdPage() {
  const { user, household, refreshHousehold, removeMember, leaveOrDeleteHousehold, createApiToken, listApiTokens, revokeApiToken, logout } =
    useAuth();
  const router = useRouter();
  const [detail, setDetail] = useState<HouseholdDetail | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [tokens, setTokens] = useState<ApiTokenInfo[] | null>(null);
  const [newToken, setNewToken] = useState<NewApiToken | null>(null);
  const [tokenName, setTokenName] = useState("");
  const [tokenBusy, setTokenBusy] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      setDetail(await refreshHousehold());
    } catch {}
  }, [refreshHousehold]);

  const loadTokens = useCallback(async () => {
    try {
      setTokens(await listApiTokens());
    } catch {}
  }, [listApiTokens]);

  useEffect(() => void load(), [load]);
  useEffect(() => void loadTokens(), [loadTokens]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (confirm && !d.open) d.showModal();
    else if (!confirm && d.open) d.close();
  }, [confirm]);

  const isOwner = household?.role === "owner";

  async function copyCode() {
    if (!detail?.invite_code) return;
    try {
      await navigator.clipboard.writeText(detail.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  async function runConfirm() {
    if (!confirm) return;
    setBusy(true);
    try {
      await confirm.run();
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  }

  function askRemove(userId: string, email: string) {
    setConfirm({
      title: "Remover membro",
      body: `${email} vai perder o acesso a essa tulha.`,
      confirmLabel: "Remover",
      run: async () => {
        await removeMember(userId);
        await load();
      },
    });
  }

  function askLeaveOrDelete() {
    if (isOwner) {
      setConfirm({
        title: "Excluir tulha",
        body: "Isso apaga a despensa, a lista e o histórico de todo mundo. Não tem como desfazer.",
        confirmLabel: "Excluir tulha",
        run: async () => {
          await leaveOrDeleteHousehold();
          router.replace("/onboarding");
        },
      });
    } else {
      setConfirm({
        title: "Sair da tulha",
        body: "Você deixa de ver a despensa dessa casa. Para voltar, alguém precisa te passar o código de novo.",
        confirmLabel: "Sair",
        run: async () => {
          await leaveOrDeleteHousehold();
          router.replace("/onboarding");
        },
      });
    }
  }

  async function createToken(e: React.FormEvent) {
    e.preventDefault();
    const name = tokenName.trim();
    if (!name) return;
    setTokenBusy(true);
    try {
      const created = await createApiToken(name);
      setNewToken(created);
      setTokenName("");
      await loadTokens();
    } finally {
      setTokenBusy(false);
    }
  }

  function askRevokeToken(id: string, name: string) {
    setConfirm({
      title: "Revogar token",
      body: `Qualquer coisa conectada com "${name}" para de funcionar na hora.`,
      confirmLabel: "Revogar",
      run: async () => {
        await revokeApiToken(id);
        await loadTokens();
      },
    });
  }

  async function copyNewToken() {
    if (!newToken) return;
    try {
      await navigator.clipboard.writeText(newToken.token);
      setTokenCopied(true);
    } catch {}
  }

  function dismissNewToken() {
    setNewToken(null);
    setTokenCopied(false);
  }

  return (
    <>
      <header className="band band-compact">
        <div className="band-head">
          <p className="band-eyebrow">
            <IconUsers size={18} /> Minha tulha
          </p>
          <h1 className="band-title">{detail?.name ?? household?.name ?? " "}</h1>
        </div>
      </header>

      <div className="page tulha-page">
        {!detail ? (
          <Skeleton rows={3} />
        ) : (
          <>
            {isOwner && detail.invite_code && (
              <section className="invite-block">
                <p>Compartilhe esse código para alguém entrar na sua tulha.</p>
                <div className="invite-code-row">
                  <span className="invite-code">{detail.invite_code}</span>
                  <button type="button" className="icon-btn" aria-label="Copiar código" onClick={() => void copyCode()}>
                    <IconCopy size={20} />
                  </button>
                  {copied && <span className="field-hint">Copiado!</span>}
                </div>
              </section>
            )}

            <section>
              <ul className="member-list">
                {detail.members.map((m) => (
                  <li key={m.user_id} className="member-row">
                    <div className="member-main">
                      <span className="member-email">{m.email}</span>
                      <span className="member-role">{m.role === "owner" ? "Dono" : "Membro"}</span>
                    </div>
                    {isOwner && m.user_id !== user?.id && (
                      <button type="button" className="icon-btn" aria-label={`Remover ${m.email}`} onClick={() => askRemove(m.user_id, m.email)}>
                        <IconTrash size={18} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className="tokens-block">
              <h2 className="section-label">Tokens de API</h2>
              <p className="tokens-hint">Conecte o Tulha a outras ferramentas, como o assistente de IA que você usa.</p>

              {newToken ? (
                <div className="token-reveal">
                  <p className="token-reveal-label">Copie agora — você não vai poder ver esse token de novo.</p>
                  <div className="token-reveal-row">
                    <code className="token-value">{newToken.token}</code>
                    <button type="button" className="icon-btn" aria-label="Copiar token" onClick={() => void copyNewToken()}>
                      <IconCopy size={20} />
                    </button>
                  </div>
                  {tokenCopied && <span className="field-hint">Copiado!</span>}
                  <button type="button" className="btn btn-primary" onClick={dismissNewToken}>
                    Pronto, copiei
                  </button>
                </div>
              ) : (
                <>
                  {tokens === null ? (
                    <Skeleton rows={2} />
                  ) : tokens.length === 0 ? (
                    <p className="tokens-empty">Nenhum token ainda.</p>
                  ) : (
                    <ul className="member-list">
                      {tokens.map((t) => (
                        <li key={t.id} className="member-row">
                          <div className="member-main">
                            <span className="member-email">{t.name}</span>
                            <span className="member-role">
                              {t.last_used_at ? `Usado em ${fmtDate(t.last_used_at)}` : "Nunca usado"}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Revogar ${t.name}`}
                            onClick={() => askRevokeToken(t.id, t.name)}
                          >
                            <IconTrash size={18} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form className="token-form" onSubmit={(e) => void createToken(e)}>
                    <input
                      className="input"
                      value={tokenName}
                      onChange={(e) => setTokenName(e.target.value)}
                      placeholder="Nome do token, ex.: Claude"
                      aria-label="Nome do token"
                    />
                    <button type="submit" className="btn btn-secondary" disabled={tokenBusy || !tokenName.trim()}>
                      <IconKey size={18} />
                      Gerar token
                    </button>
                  </form>

                  <div className="connect-list">
                    <h3 className="connect-title">Como conectar</h3>
                    <details className="more connect-item">
                      <summary>
                        <span>Plugin do Claude Code</span>
                      </summary>
                      <div className="more-body">
                        <p className="tokens-hint">
                          O jeito mais rápido. Na instalação ele pede o email e a senha dessa conta — ficam guardados com segurança pelo
                          próprio Claude Code, nunca passam por aqui.
                        </p>
                        <CopyBlock code={"/plugin marketplace add Ctorum/tulha-mcp\n/plugin install tulha@tulha-mcp"} />
                      </div>
                    </details>

                    <details className="more connect-item">
                      <summary>
                        <span>Claude Desktop</span>
                      </summary>
                      <div className="more-body">
                        <p className="tokens-hint">
                          Em Ajustes → Developer → Edit Config, cole isto (troque o email e a senha pelos seus) e reinicie o app.
                        </p>
                        <CopyBlock code={LOCAL_CONFIG_SNIPPET} />
                      </div>
                    </details>

                    <details className="more connect-item">
                      <summary>
                        <span>Gemini CLI</span>
                      </summary>
                      <div className="more-body">
                        <p className="tokens-hint">
                          Em <code>~/.gemini/settings.json</code>, cole isto (troque o email e a senha pelos seus).
                        </p>
                        <CopyBlock code={LOCAL_CONFIG_SNIPPET} />
                      </div>
                    </details>

                    <details className="more connect-item">
                      <summary>
                        <span>ChatGPT</span>
                      </summary>
                      <div className="more-body">
                        <p className="tokens-hint">
                          Em{" "}
                          <a className="inline-link" href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer">
                            chatgpt.com/plugins
                          </a>
                          , no "+", escolha "Add custom MCP server", cole a URL abaixo e, quando pedir autenticação, use um dos tokens
                          gerados aqui em cima. Só em contas Business, Enterprise/Edu ou Pro (este último com permissão limitada) — não
                          aparece no Free, Plus nem no celular.
                        </p>
                        <CopyBlock code="https://mcp.tulha.scopev.com.br/mcp" />
                      </div>
                    </details>

                    <details className="more connect-item">
                      <summary>
                        <span>Codex</span>
                      </summary>
                      <div className="more-body">
                        <p className="tokens-hint">
                          Exporte um dos tokens gerados aqui em cima como variável de ambiente (ex.: <code>export TULHA_MCP_TOKEN=...</code>
                          ) e cole isto em <code>~/.codex/config.toml</code>.
                        </p>
                        <CopyBlock code={CODEX_CONFIG_SNIPPET} />
                      </div>
                    </details>

                    <details className="more connect-item">
                      <summary>
                        <span>Outro (claude.ai, Gemini, etc.)</span>
                      </summary>
                      <div className="more-body">
                        <p className="tokens-hint">
                          Pra ferramentas que só aceitam um endereço remoto (conectores do claude.ai, Developer Mode do Gemini): use a URL
                          abaixo com um dos tokens gerados aqui em cima no cabeçalho <code>Authorization</code>. Sem email, sem senha —
                          só o token.
                        </p>
                        <CopyBlock code="https://mcp.tulha.scopev.com.br/mcp" />
                        <CopyBlock code="Authorization: Bearer <seu token>" />
                      </div>
                    </details>
                  </div>
                </>
              )}
            </section>

            <div className="tulha-danger">
              <button type="button" className="btn btn-quiet btn-danger" onClick={askLeaveOrDelete}>
                {isOwner ? "Excluir tulha" : "Sair da tulha"}
              </button>
            </div>
          </>
        )}

        <button type="button" className="btn btn-quiet" onClick={logout}>
          <IconLogout size={18} />
          Sair da conta
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="confirm-sheet"
        onClose={() => setConfirm(null)}
        onClick={(e) => e.target === e.currentTarget && setConfirm(null)}
      >
        {confirm && (
          <div className="confirm-body">
            <h2>{confirm.title}</h2>
            <p>{confirm.body}</p>
            <div className="confirm-actions">
              <button type="button" className="btn btn-quiet" onClick={() => setConfirm(null)} disabled={busy}>
                Cancelar
              </button>
              <button type="button" className="btn btn-primary" onClick={() => void runConfirm()} disabled={busy}>
                {busy ? "..." : confirm.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
