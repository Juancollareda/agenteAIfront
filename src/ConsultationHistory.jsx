function formatDate(value) {
  return new Date(value).toLocaleString("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ConsultationHistory({ consultations }) {
  return (
    <section className="panel history-panel">
      <div className="panel-heading">
        <div className="step-number">03</div>
        <div>
          <p className="eyebrow">TU ACTIVIDAD</p>
          <h2>Consultas anteriores</h2>
        </div>
        <span className="history-count">{consultations.length} recientes</span>
      </div>
      {consultations.length === 0 ? (
        <p className="history-empty">Tus consultas guardadas aparecerán aquí.</p>
      ) : (
        <div className="history-list">
          {consultations.map((consultation) => (
            <details className="history-item" key={consultation.id}>
              <summary>
                <span className="history-question">{consultation.question}</span>
                <span className="history-date">{formatDate(consultation.created_at)}</span>
              </summary>
              <p>{consultation.answer}</p>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
