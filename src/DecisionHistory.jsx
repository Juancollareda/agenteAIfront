function formatDate(value) {
  return new Date(value).toLocaleString("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function DecisionHistory({
  decisions,
  total,
  isPremium,
  isOpen,
  search,
  filter,
  isLoading,
  onToggle,
  onSearchChange,
  onFilterChange,
  onLoadMore,
}) {
  return (
    <section className="panel decision-history-panel">
      <button
        className="decision-history-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="decision-history-content"
        onClick={() => onToggle(!isOpen)}
      >
        <span className="step-number">04</span>
        <span className="decision-heading-copy">
          <span className="decision-eyebrow">APRENDIZAJE PERSONAL</span>
          <span className="decision-heading-title">Historial de decisiones</span>
        </span>
        <span className="decision-toggle-label">
          {isOpen ? "Ocultar historial" : "Ver historial y filtros"}
        </span>
        <span className="decision-toggle-icon" aria-hidden="true">
          {isOpen ? "−" : "+"}
        </span>
      </button>

      <div
        id="decision-history-content"
        className="decision-history-content"
        hidden={!isOpen}
      >
        <p className="decision-result-count">
          {isLoading && total === 0
            ? "Cargando historial…"
            : `Mostrando ${decisions.length} de ${total} decisiones`}
        </p>
        {isPremium ? (
          <div className="decision-toolbar">
            <input
              type="search"
              value={search}
              maxLength={100}
              placeholder="Buscar producto o consulta"
              aria-label="Buscar en el historial de decisiones"
              onChange={(event) => onSearchChange(event.target.value)}
            />
            <select
              value={filter}
              aria-label="Filtrar por decisión"
              onChange={(event) => onFilterChange(event.target.value)}
            >
              <option value="all">Todas las decisiones</option>
              <option value="reponer">Reponer</option>
              <option value="no_reponer">No reponer</option>
            </select>
          </div>
        ) : (
          <div className="decision-premium-prompt">
            <strong>Funciones Premium</strong>
            <span>Busca, filtra y consulta el historial completo con Premium.</span>
          </div>
        )}
        {isLoading && decisions.length > 0 && (
          <p className="decision-loading" role="status">Actualizando resultados…</p>
        )}
        {decisions.length === 0 && isLoading ? (
          <p className="history-empty" role="status">Cargando decisiones…</p>
        ) : decisions.length === 0 ? (
          <p className="history-empty">
            {search || filter !== "all"
              ? "No encontramos decisiones que coincidan con esos filtros."
              : "Las decisiones que guardes como feedback aparecerán aquí con su fecha."}
          </p>
        ) : (
          <>
            <div className="decision-list" aria-live="polite">
              {decisions.map((decision) => (
                <article className="decision-item" key={decision.id}>
                  <div className="decision-main">
                    <strong>{decision.producto}</strong>
                    <span>
                      Stock {decision.stock_actual} · Ventas{" "}
                      {decision.ventas_ultimos_7_dias} / 7 días
                    </span>
                    <span className="decision-question">{decision.question}</span>
                  </div>
                  <div className="decision-result">
                    <span
                      className={`decision-badge ${
                        decision.should_restock ? "restock" : "no-restock"
                      }`}
                    >
                      {decision.should_restock ? "Decidiste reponer" : "Decidiste no reponer"}
                    </span>
                    {decision.should_restock && (
                      <strong>{decision.cantidad_reponer} unidades</strong>
                    )}
                    <time dateTime={decision.created_at}>
                      {formatDate(decision.created_at)}
                    </time>
                  </div>
                </article>
              ))}
            </div>
            {isPremium && decisions.length < total && (
              <button
                className="decision-load-more"
                type="button"
                disabled={isLoading}
                onClick={onLoadMore}
              >
                {isLoading ? "Cargando…" : "Cargar más decisiones"}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
