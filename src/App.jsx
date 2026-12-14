import { useEffect, useRef, useState } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000"
).replace(/\/+$/, "");
const DEFAULT_QUESTION = "¿Qué productos debería reabastecer?";

export default function App() {
  const fileInput = useRef(null);
  const [clienteId, setClienteId] = useState("demo");
  const [fileName, setFileName] = useState("");
  const [inventory, setInventory] = useState([]);
  const [question, setQuestion] = useState(DEFAULT_QUESTION);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/respuesta`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend no disponible");
        }
        if (active) setApiOnline(true);
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleFile(file) {
    if (!file) return;
    setError("");
    setAnswer("");
    setIsLoadingFile(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const response = await fetch(`${API_BASE_URL}/inventario/validar`, {
        method: "POST",
        body: formData,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || `Error del servidor (${response.status}).`);
      }
      setInventory(payload.inventario);
      setFileName(file.name);
      setApiOnline(true);
    } catch (reason) {
      setInventory([]);
      setFileName("");
      setApiOnline(false);
      setError(reason instanceof Error ? reason.message : "No se pudo leer el archivo.");
    } finally {
      setIsLoadingFile(false);
    }
  }

  async function loadDemo() {
    try {
      const response = await fetch("/examples/inventario-demo-100.csv");
      if (!response.ok) {
        throw new Error("No se pudo cargar el archivo de demostración.");
      }
      const file = new File(
        [await response.blob()],
        "inventario-demo-100.csv",
        { type: "text/csv" },
      );
      await handleFile(file);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo cargar la demo.");
    }
  }

  function clearInventory() {
    setInventory([]);
    setFileName("");
    setAnswer("");
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function submitQuestion(event) {
    event.preventDefault();
    setError("");
    setAnswer("");
    if (!inventory.length) {
      setError("Primero carga un inventario CSV o XLSX.");
      return;
    }
    if (!clienteId.trim()) {
      setError("Ingresa el identificador del cliente.");
      return;
    }
    if (!question.trim()) {
      setError("Escribe una pregunta para el agente.");
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/preguntar/${encodeURIComponent(clienteId.trim())}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pregunta: question.trim(),
            inventario: inventory,
          }),
        },
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || `Error del servidor (${response.status}).`);
      }
      setAnswer(payload.respuesta || "El agente no devolvió una respuesta.");
      setApiOnline(true);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo conectar con el backend.",
      );
      setApiOnline(false);
    } finally {
      setIsSending(false);
    }
  }

  const suggestedCount = inventory.filter(
    (item) => item.stock_actual < item.ventas_ultimos_7_dias,
  ).length;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="AgenteAI inicio">
          <span className="brand-mark">A</span>
          <span>Agente<span className="brand-accent">AI</span></span>
        </a>
        <div className={`connection ${apiOnline ? "online" : "offline"}`}>
          <span className="connection-dot" />
          {apiOnline ? "Backend conectado" : "Backend desconectado"}
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">ASISTENTE DE INVENTARIO</p>
          <h1>Decisiones de stock, <span>más simples.</span></h1>
          <p className="hero-copy">
            Carga tu inventario y conversa con el agente para encontrar qué
            reponer y por qué.
          </p>
        </div>
        <div className="hero-badge" aria-hidden="true">
          <span className="badge-orbit orbit-one" />
          <span className="badge-orbit orbit-two" />
          <span className="badge-icon">↗</span>
          <span className="badge-caption">STOCK<br />INTELIGENTE</span>
        </div>
      </section>

      <div className="workspace">
        <section className="panel inventory-panel">
          <div className="panel-heading">
            <div className="step-number">01</div>
            <div>
              <p className="eyebrow">TU INVENTARIO</p>
              <h2>Carga los datos</h2>
            </div>
          </div>

          <div className="client-field">
            <label htmlFor="client-id">Identificador del cliente</label>
            <input
              id="client-id"
              value={clienteId}
              onChange={(event) => setClienteId(event.target.value)}
              placeholder="ej. tienda-central"
              maxLength={64}
            />
          </div>

          <button
            className={`dropzone ${inventory.length ? "has-file" : ""}`}
            type="button"
            onClick={() => fileInput.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFile(event.dataTransfer.files[0]);
            }}
            disabled={isLoadingFile}
          >
            <input
              ref={fileInput}
              className="visually-hidden"
              type="file"
              accept=".csv,.xlsx"
              onChange={(event) => handleFile(event.target.files[0])}
            />
            <span className="upload-icon">{inventory.length ? "✓" : "↑"}</span>
            <strong>
              {isLoadingFile
                ? "Leyendo archivo…"
                : fileName || "Selecciona o arrastra un archivo"}
            </strong>
            <span className="dropzone-hint">CSV o Excel (.xlsx) · hasta 1000 filas</span>
          </button>

          <div className="schema-note">
            <span className="note-icon">i</span>
            <p>
              Columnas requeridas:
              <code>producto</code>, <code>stock_actual</code> y{" "}
              <code>ventas_ultimos_7_dias</code>.
            </p>
          </div>

          <div className="file-actions">
            <button className="text-button" type="button" onClick={loadDemo}>
              Cargar demo · 100 productos
            </button>
            <div className="example-links">
              <a className="text-button" href="/examples/inventario-demo-100.csv" download>
                CSV ejemplo
              </a>
              <a className="text-button" href="/examples/inventario-demo-100.xlsx" download>
                XLSX ejemplo
              </a>
            </div>
            {inventory.length > 0 && (
              <button className="text-button remove-button" type="button" onClick={clearInventory}>
                Quitar archivo
              </button>
            )}
          </div>

          {inventory.length > 0 && (
            <div className="inventory-summary">
              <div>
                <span className="summary-value">{inventory.length}</span>
                <span className="summary-label">productos cargados</span>
              </div>
              <div>
                <span className="summary-value">{suggestedCount}</span>
                <span className="summary-label">bajo stock</span>
              </div>
            </div>
          )}

          {inventory.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Stock</th>
                    <th>Ventas / 7 días</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.slice(0, 5).map((item, index) => (
                    <tr key={`${item.producto}-${index}`}>
                      <td>{item.producto}</td>
                      <td>{item.stock_actual}</td>
                      <td>{item.ventas_ultimos_7_dias}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {inventory.length > 5 && (
                <p className="table-footer">Mostrando 5 de {inventory.length} productos</p>
              )}
            </div>
          )}
        </section>

        <section className="panel agent-panel">
          <div className="panel-heading">
            <div className="step-number">02</div>
            <div>
              <p className="eyebrow">AGENTE DE STOCK</p>
              <h2>Haz una consulta</h2>
            </div>
          </div>

          <div className="agent-intro">
            <div className="agent-avatar">A</div>
            <div>
              <strong>Tu asesor de inventario</strong>
              <span>Analiza los datos que cargaste</span>
            </div>
            <span className="active-label"><i /> LISTO</span>
          </div>

          <form onSubmit={submitQuestion}>
            <label htmlFor="question">¿Qué quieres saber?</label>
            <textarea
              id="question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Ej. ¿Qué productos debo reponer primero?"
            />
            <div className="question-footer">
              <span>El agente usará el inventario cargado en esta sesión.</span>
              <span>{question.length}/1000</span>
            </div>
            <button
              className="submit-button"
              type="submit"
              disabled={isSending || isLoadingFile}
            >
              {isSending ? "Consultando al agente…" : "Consultar al agente"}
              {!isSending && <span aria-hidden="true">→</span>}
            </button>
          </form>

          {error && (
            <div className="message error-message" role="alert">
              <span>!</span>{error}
            </div>
          )}
          {answer && (
            <div className="answer-card" aria-live="polite">
              <div className="answer-heading">
                <span className="answer-spark">✦</span>
                <strong>Respuesta del agente</strong>
              </div>
              <p>{answer}</p>
            </div>
          )}

          {!answer && !error && (
            <div className="empty-answer">
              <span className="empty-spark">✦</span>
              <p>Tu análisis aparecerá aquí</p>
              <span>Carga tu inventario y envía una pregunta para comenzar.</span>
            </div>
          )}
        </section>
      </div>

      <footer className="footer">
        <span>AGENTEAI <span>·</span> GESTIÓN INTELIGENTE DE STOCK</span>
        <span>Los archivos se procesan en memoria y no se guardan en el servidor.</span>
      </footer>
    </main>
  );
}
