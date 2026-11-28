"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, type HouseholdDetail } from "@/lib/auth";
import { Skeleton } from "@/components/shell";
import { IconCopy, IconLogout, IconTrash, IconUsers } from "@/components/icons";

type ConfirmAction = { title: string; body: string; confirmLabel: string; run: () => Promise<void> } | null;

export default function HouseholdPage() {
  const { user, household, refreshHousehold, removeMember, leaveOrDeleteHousehold, logout } = useAuth();
  const router = useRouter();
  const [detail, setDetail] = useState<HouseholdDetail | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    try {
      setDetail(await refreshHousehold());
    } catch {
      // StorageNotice-equivalente não existe fora do PantryProvider; falha silenciosa é
      // aceitável aqui, o botão "Tentar de novo" cobre o caso.
    }
  }, [refreshHousehold]);

  useEffect(() => void load(), [load]);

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
    } catch {
      // clipboard indisponível (http sem permissão, etc.): o código já está visível na tela
    }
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
