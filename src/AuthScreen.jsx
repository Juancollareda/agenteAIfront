import { useState } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default function AuthScreen({
  apiOnline,
  demoEnabled,
  onAuthenticated,
}) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [isGeneratingDemo, setIsGeneratingDemo] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSending(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || `Error del servidor (${response.status}).`);
      }
      onAuthenticated(payload.user);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo iniciar sesión.");
    } finally {
      setIsSending(false);
    }
  }

  async function generateDemoAccounts() {
    setError("");
    setIsGeneratingDemo(true);
    try {
      const response = await fetch(`${API_BASE_URL}/demo/seed`, {
        method: "POST",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || `Error del servidor (${response.status}).`);
      }
      setDemoAccounts(payload.accounts);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudieron generar los usuarios demo.",
      );
    } finally {
      setIsGeneratingDemo(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <a className="brand" href="/" aria-label="AgenteAI inicio">
          <span className="brand-mark">A</span>
          <span>Agente<span className="brand-accent">AI</span></span>
        </a>
        <div className={`connection ${apiOnline ? "online" : "offline"}`}>
          <span className="connection-dot" />
          {apiOnline ? "Backend conectado" : "Backend desconectado"}
        </div>
      </header>
      <section className="auth-card">
        <div className="step-number">A</div>
        <p className="eyebrow">AGENTEAI · INVENTARIO</p>
        <h1>{isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}</h1>
        <p className="auth-copy">
          {isRegister
            ? "Guarda tus consultas y construye tu perfil de reabastecimiento."
            : "Inicia sesión para ver tus consultas y tu modelo personal."}
        </p>
        <form onSubmit={submit}>
          <label htmlFor="auth-username">Usuario</label>
          <input
            id="auth-username"
            autoComplete="username"
            minLength={3}
            maxLength={32}
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Tu usuario"
          />
          <label htmlFor="auth-password">Contraseña</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={6}
            maxLength={128}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Mínimo 6 caracteres"
          />
          {error && <div className="message error-message" role="alert">{error}</div>}
          <button
            className="submit-button auth-submit"
            type="submit"
            disabled={!apiOnline || isSending}
          >
            {isSending
              ? "Un momento…"
              : isRegister
                ? "Crear cuenta"
                : "Iniciar sesión"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "¿Ya tienes cuenta?" : "¿Primera vez aquí?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(isRegister ? "login" : "register");
              setError("");
            }}
          >
            {isRegister ? "Inicia sesión" : "Crea una cuenta"}
          </button>
        </p>
        {demoEnabled && (
          <section className="demo-accounts">
            <p>¿Solo quieres probar? Genera perfiles de demostración.</p>
            <button
              className="demo-generate-button"
              type="button"
              onClick={generateDemoAccounts}
              disabled={!apiOnline || isGeneratingDemo}
            >
              {isGeneratingDemo ? "Preparando modelos…" : "Generar usuarios demo"}
            </button>
            {demoAccounts.length > 0 && (
              <ul>
                {demoAccounts.map((account) => (
                  <li key={account.username}>
                    {account.status === "conflict"
                      ? `${account.username}: ya existe con otra contraseña`
                      : `${account.username} / ${account.password} · ${
                        account.plan === "premium" ? "Premium" : "Freemium"
                      }`}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        <p className="auth-disclaimer">
          Prototipo local: usa credenciales de prueba y no reutilices contraseñas
          importantes.
        </p>
      </section>
    </main>
  );
}
