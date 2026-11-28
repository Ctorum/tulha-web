"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";

export default function SignupPage() {
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não são iguais.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await register(email.trim(), password);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 409
            ? "Já existe uma conta com esse e-mail."
            : err.retryable
              ? "Sem conexão com o servidor. Tenta de novo?"
              : err.message
          : "Algo deu errado. Tenta de novo?",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <img src="/icon-192.png" alt="" width={40} height={40} style={{ imageRendering: "pixelated" }} />
        <span className="auth-brand-name">Tulha</span>
      </div>

      <div>
        <h1 className="auth-title">Criar conta</h1>
      </div>

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            autoFocus
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Senha</label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError("");
            }}
            autoComplete="new-password"
            required
          />
          <p className="field-hint">Pelo menos 8 caracteres.</p>
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirmar senha</label>
          <input
            id="confirm"
            className="input"
            type="password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              if (error) setError("");
            }}
            autoComplete="new-password"
            required
          />
        </div>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Criando conta…" : "Criar conta"}
        </button>
      </form>

      <p className="auth-footer">
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </div>
  );
}
