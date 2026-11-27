// Lightweight pure-SVG chart renderers for cash flow, category mix, and debt payoff.

export function renderCashflowChart(series) {
  const width = 560;
  const height = 196;
  const padL = 44;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(9000, ...series.map((d) => d.income)) * 1.08;
  const step = plotW / series.length;
  const barW = Math.min(20, step * 0.25);

  const gridLines = [0, 3000, 6000, 9000].map((v) => {
    const y = padT + plotH - (v / maxVal) * plotH;
    const label = v === 0 ? '$0' : `$${v / 1000}k`;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e6dfd3" stroke-width="1"/>
      <text x="${padL - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#6c7974">${label}</text>
    `;
  }).join('');

  const bars = series.map((d, i) => {
    const cx = padL + i * step + step / 2;
    const hInc = (d.income / maxVal) * plotH;
    const hSp = (d.spent / maxVal) * plotH;
    const hSav = (d.saved / maxVal) * plotH;
    const yInc = padT + plotH - hInc;
    const ySp = padT + plotH - hSp;
    const ySav = padT + plotH - hSav;
    const isCurrent = i === series.length - 1;
    return `
      <g>
        <rect x="${(cx - barW * 1.55).toFixed(1)}" y="${yInc.toFixed(1)}" width="${barW}" height="${hInc.toFixed(1)}" rx="3" fill="#1b4d42" opacity="${isCurrent ? '1' : '0.82'}"/>
        <rect x="${(cx - barW * 0.45).toFixed(1)}" y="${ySp.toFixed(1)}" width="${barW}" height="${hSp.toFixed(1)}" rx="3" fill="#c87a19" opacity="${isCurrent ? '1' : '0.84'}"/>
        <rect x="${(cx + barW * 0.65).toFixed(1)}" y="${ySav.toFixed(1)}" width="${barW}" height="${hSav.toFixed(1)}" rx="3" fill="#257a5b" opacity="${isCurrent ? '1' : '0.82'}"/>
        <text x="${cx.toFixed(1)}" y="${height - 9}" text-anchor="middle" font-size="11.5" font-weight="${isCurrent ? '700' : '600'}" fill="${isCurrent ? '#1a2421' : '#5b6863'}">${d.label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Six month household cash flow chart">
      ${gridLines}
      ${bars}
    </svg>
  `;
}

export function renderSpendingDonut(slices, totalLabel) {
  const size = 136;
  const cx = 68;
  const cy = 68;
  const r = 50;
  const circ = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0;

  const arcs = slices.map((slice) => {
    const frac = slice.value / total;
    const len = Math.max(0, frac * circ - 1.5);
    const strokeDasharray = `${len.toFixed(2)} ${(circ - len).toFixed(2)}`;
    const strokeDashoffset = (-offset).toFixed(2);
    offset += frac * circ;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${slice.color}" stroke-width="18" stroke-dasharray="${strokeDasharray}" stroke-dashoffset="${strokeDashoffset}" transform="rotate(-90 ${cx} ${cy})"/>`;
  }).join('');

  return `
    <svg class="chart-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="Monthly spending breakdown donut chart">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#efeae0" stroke-width="18"/>
      ${arcs}
      <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="15.5" font-weight="700" font-family="P052, Georgia, serif" fill="#1a2421">${totalLabel}</text>
      <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="10" font-weight="700" fill="#6c7974">SPENT</text>
    </svg>
  `;
}
