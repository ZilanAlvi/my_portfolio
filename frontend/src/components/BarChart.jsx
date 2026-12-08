import { useState } from "react";

// Horizontal grouped bar chart in plain HTML/CSS (no chart library).
// data: { title, unit, max, series: [{ name, color }], rows: [{ label, values: [..] }], note }
// Values are labelled at the bar end; each row also shows the change between the
// first and last series. Hover or focus a bar for a tooltip.
export default function BarChart({ data }) {
  const [tip, setTip] = useState(null);
  const max = data.max ?? 100;
  const unit = data.unit ?? "";
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const decimals = data.decimals ?? 1;
  const fmt = (v) => `${Number(v).toFixed(decimals)}${unit}`;
  const single = data.series.length === 1;
  const tickFmt = (t) => (max < 10 ? t.toFixed(2) : Math.round(t));

  return (
    <figure className="bchart">
      <div className="bchart__head">
        {data.title && <figcaption className="bchart__title">{data.title}</figcaption>}
        {!single && (
        <ul className="bchart__legend" aria-label="Legend">
          {data.series.map((s) => (
            <li key={s.name}>
              <span className="bchart__swatch" style={{ background: s.color }} />
              {s.name}
            </li>
          ))}
        </ul>
        )}
      </div>

      <div className="bchart__plot" onMouseLeave={() => setTip(null)}>
        <div className="bchart__grid" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ left: `${(t / max) * 100}%` }}>
              <em>
                {tickFmt(t)}
                {unit}
              </em>
            </span>
          ))}
        </div>

        {data.rows.map((row) => {
          const first = row.values[0];
          const last = row.values[row.values.length - 1];
          const delta = last - first;
          return (
            <div className="bchart__row" key={row.label}>
              <div className="bchart__label">
                <strong>{row.label}</strong>
                {row.values.length > 1 && data.showDelta !== false && (
                  <span className={`bchart__delta ${delta >= 0 ? "is-up" : "is-down"}`}>
                    {delta >= 0 ? "+" : "−"}
                    {Math.abs(delta).toFixed(1)} pts
                  </span>
                )}
              </div>
              <div className="bchart__bars">
                {row.values.map((v, i) => {
                  const s = data.series[i];
                  const id = `${row.label}-${i}`;
                  return (
                    <div className="bchart__track" key={id}>
                      <button
                        type="button"
                        className="bchart__bar"
                        style={{ width: `${(v / max) * 100}%`, background: s.color }}
                        aria-label={`${row.label}, ${s.name}: ${fmt(v)}`}
                        onMouseEnter={() => setTip({ id, row: row.label, s: s.name, v })}
                        onFocus={() => setTip({ id, row: row.label, s: s.name, v })}
                        onBlur={() => setTip(null)}
                      />
                      <span className="bchart__value">{fmt(v)}</span>
                      {tip?.id === id && (
                        <span className="bchart__tip" role="tooltip">
                          <b>{tip.row}</b>
                          <span>
                            <i style={{ background: s.color }} />
                            {tip.s}: {fmt(tip.v)}
                          </span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {data.note && <p className="bchart__note">{data.note}</p>}
    </figure>
  );
}
