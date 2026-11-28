"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { PotArt } from "@/components/illustrations";
import { IconPlus } from "@/components/icons";

export default function OnboardingPage() {
  const { createHousehold, joinHousehold } = useAuth();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Dê um nome para a sua tulha.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await createHousehold(trimmed);
    } catch {
      setError("Não consegui criar a tulha. Tenta de novo?");
    } finally {
      setBusy(false);
    }
  }

  async function onJoin(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError("Digite o código de convite.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await joinHousehold(trimmed);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 404 ? "Esse código não existe. Confira com quem te convidou." : "Não consegui entrar. Tenta de novo?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page onboard">
      <section className="onboard-primary">
        <PotArt />
        <h2>Criar a sua tulha</h2>
        <p>Comece a sua própria despensa. Depois é só chamar quem mora com você.</p>
        <form onSubmit={onCreate}>
          <div className="field">
            <label htmlFor="household-name" className="sr-only">
              Nome da tulha
            </label>
            <input
              id="household-name"
              className="input"
              placeholder="Ex.: Casa da gente"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            <IconPlus size={18} />
            {busy ? "Criando…" : "Criar minha tulha"}
          </button>
        </form>
      </section>

      <section className="onboard-secondary">
        {!showJoin ? (
          <button type="button" className="onboard-toggle" onClick={() => setShowJoin(true)}>
            Já tem um código? Entrar com código
          </button>
        ) : (
          <form className="onboard-join" onSubmit={onJoin}>
            <div className="field">
              <label htmlFor="invite-code">Código de convite</label>
              <input
                id="invite-code"
                className="input"
                placeholder="Ex.: 7K3QPXAB"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError("");
                }}
                autoCapitalize="characters"
                autoFocus
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-block" disabled={busy}>
              {busy ? "Entrando…" : "Entrar na tulha"}
            </button>
          </form>
        )}
      </section>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
