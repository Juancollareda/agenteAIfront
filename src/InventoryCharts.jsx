import { useState } from "react";

const CHARTS = {
  pie: "Pastel",
  scatter: "Dispersión",
};

function PieChart({ inventory, lowStockCount }) {
  const sufficientStockCount = inventory.length - lowStockCount;
  const lowStockPercentage = (lowStockCount / inventory.length) * 100;
  const percentageLabel = (count) =>
    `${Math.round((count / inventory.length) * 100)}%`;

  return (
    <div className="inventory-chart-content">
      <p className="chart-description">
        Productos con stock menor que sus ventas de los últimos 7 días.
      </p>
      <div className="pie-chart-layout">
        <div
          className="pie-chart"
          role="img"
          aria-label={`${lowStockCount} productos con bajo stock y ${sufficientStockCount} con stock suficiente`}
          style={{ "--low-stock-share": `${lowStockPercentage}%` }}
        >
          <div className="pie-chart-center">
            <strong>{inventory.length}</strong>
            <span>productos</span>
          </div>
        </div>
        <ul className="chart-legend">
          <li>
            <span className="legend-dot low-stock-dot" />
            <span>Bajo stock</span>
            <strong>{lowStockCount} · {percentageLabel(lowStockCount)}</strong>
          </li>
          <li>
            <span className="legend-dot sufficient-stock-dot" />
            <span>Stock suficiente</span>
            <strong>
              {sufficientStockCount} · {percentageLabel(sufficientStockCount)}
            </strong>
          </li>
        </ul>
      </div>
    </div>
  );
}

function ScatterChart({ inventory }) {
  const width = 340;
  const height = 250;
  const left = 43;
  const right = 16;
  const top = 14;
  const bottom = 38;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maxValue = Math.max(
    1,
    ...inventory.flatMap((item) => [
      item.stock_actual,
      item.ventas_ultimos_7_dias,
    ]),
  );
  const ticks = [0, maxValue / 2, maxValue];
  const x = (value) => left + (value / maxValue) * plotWidth;
  const y = (value) => top + plotHeight - (value / maxValue) * plotHeight;

  return (
    <div className="inventory-chart-content">
      <p className="chart-description">
        Cada punto es un producto. Por encima de la diagonal, las ventas superan el stock.
      </p>
      <div className="scatter-chart-wrap">
        <svg
          className="scatter-chart"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Gráfico de dispersión: stock actual en el eje horizontal y ventas semanales en el eje vertical"
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={left}
                x2={width - right}
                y1={y(tick)}
                y2={y(tick)}
                className="chart-grid-line"
              />
              <line
                x1={x(tick)}
                x2={x(tick)}
                y1={top}
                y2={height - bottom}
                className="chart-grid-line"
              />
              <text
                x={left - 7}
                y={y(tick) + 3}
                className="chart-tick"
                textAnchor="end"
              >
                {Math.round(tick)}
              </text>
              <text
                x={x(tick)}
                y={height - bottom + 15}
                className="chart-tick"
                textAnchor="middle"
              >
                {Math.round(tick)}
              </text>
            </g>
          ))}
          <line
            x1={left}
            y1={height - bottom}
            x2={width - right}
            y2={top}
            className="scatter-threshold-line"
          />
          {inventory.map((item, index) => {
            const lowStock = item.stock_actual < item.ventas_ultimos_7_dias;
            return (
              <circle
                key={`${item.producto}-${index}`}
                cx={x(item.stock_actual)}
                cy={y(item.ventas_ultimos_7_dias)}
                r="4.5"
                className={lowStock ? "scatter-point low-stock-point" : "scatter-point sufficient-stock-point"}
              >
                <title>
                  {`${item.producto}: stock ${item.stock_actual}, ventas semanales ${item.ventas_ultimos_7_dias}`}
                </title>
              </circle>
            );
          })}
          <text
            x={left + plotWidth / 2}
            y={height - 5}
            className="chart-axis-label"
            textAnchor="middle"
          >
            Stock actual
          </text>
          <text
            x="12"
            y={top + plotHeight / 2}
            className="chart-axis-label"
            textAnchor="middle"
            transform={`rotate(-90 12 ${top + plotHeight / 2})`}
          >
            Ventas / 7 días
          </text>
        </svg>
        <div className="scatter-legend">
          <span><i className="legend-dot low-stock-dot" /> Bajo stock</span>
          <span><i className="legend-dot sufficient-stock-dot" /> Stock suficiente</span>
        </div>
      </div>
    </div>
  );
}

export default function InventoryCharts({ inventory }) {
  const [chartType, setChartType] = useState("pie");
  const lowStockCount = inventory.filter(
    (item) => item.stock_actual < item.ventas_ultimos_7_dias,
  ).length;

  return (
    <section className="inventory-charts" aria-label="Gráficos del inventario">
      <div className="chart-heading">
        <div>
          <strong>Visualización</strong>
          <span>Resumen del inventario cargado</span>
        </div>
        <div className="chart-switch" role="group" aria-label="Tipo de gráfico">
          {Object.entries(CHARTS).map(([type, label]) => (
            <button
              key={type}
              type="button"
              aria-pressed={chartType === type}
              className={chartType === type ? "active" : ""}
              onClick={() => setChartType(type)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {chartType === "pie" ? (
        <PieChart inventory={inventory} lowStockCount={lowStockCount} />
      ) : (
        <ScatterChart inventory={inventory} />
      )}
      <p className="chart-footnote">
        Clasificación orientativa por stock y ventas; no representa la predicción del modelo.
      </p>
    </section>
  );
}
