// charts.js — plain-canvas charts for Hearth & Ledger. No libraries, no network.
// Every chart draws from the numbers it is handed and scales to its canvas.

export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const size = 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 6;
  const inner = outer - 34;
  let angle = -Math.PI / 2;

  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.arc(cx, cy, inner, Math.PI * 2, 0, true);
    ctx.fillStyle = '#e4dccb';
    ctx.fill();
  } else {
    for (const slice of slices) {
      const sweep = (slice.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outer, angle, angle + sweep);
      ctx.arc(cx, cy, inner, angle + sweep, angle, true);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      angle += sweep;
    }
  }

  // Centre label: the total, so the donut reads at a glance.
  ctx.fillStyle = '#143527';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 8);
  ctx.fillStyle = '#5c6b62';
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('spent this month', cx, cy + 14);
}

export function drawBars(canvas, bars, options = {}) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = options.width || 560;
  const height = options.height || 240;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const padLeft = 52;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...bars.map((b) => b.value), 1);

  // Gridlines and y labels.
  ctx.strokeStyle = '#e4dccb';
  ctx.fillStyle = '#5c6b62';
  ctx.font = '11px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = padTop + (plotH * i) / 4;
    const value = max * (1 - i / 4);
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value).toLocaleString('en-US'), padLeft - 8, y);
  }

  // Bars.
  const slot = plotW / bars.length;
  const barW = Math.min(44, slot * 0.6);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  bars.forEach((bar, i) => {
    const h = (bar.value / max) * plotH;
    const x = padLeft + slot * i + (slot - barW) / 2;
    const y = padTop + plotH - h;
    ctx.fillStyle = bar.color || '#1e4d3b';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#22302a';
    ctx.font = '700 11px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('$' + Math.round(bar.value).toLocaleString('en-US'), x + barW / 2, y - 16);
    ctx.fillStyle = '#5c6b62';
    ctx.font = '11px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(bar.label, x + barW / 2, padTop + plotH + 8);
  });
}

export function drawGroupedBars(canvas, groups) {
  // Two series per month: income (green) and spending (terracotta).
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = 560;
  const height = 260;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const padLeft = 52;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...groups.flatMap((g) => [g.income, g.spent]), 1);

  ctx.strokeStyle = '#e4dccb';
  ctx.fillStyle = '#5c6b62';
  ctx.font = '11px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = padTop + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(max * (1 - i / 4)).toLocaleString('en-US'), padLeft - 8, y);
  }

  const slot = plotW / groups.length;
  const barW = Math.min(30, slot * 0.28);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  groups.forEach((group, i) => {
    const cx = padLeft + slot * i + slot / 2;
    const pairs = [
      { value: group.income, color: '#1e4d3b' },
      { value: group.spent, color: '#c96f3f' },
    ];
    pairs.forEach((bar, j) => {
      const h = (bar.value / max) * plotH;
      const x = cx + (j === 0 ? -barW - 3 : 3);
      ctx.fillStyle = bar.color;
      ctx.beginPath();
      ctx.roundRect(x, padTop + plotH - h, barW, h, [3, 3, 0, 0]);
      ctx.fill();
    });
    ctx.fillStyle = '#5c6b62';
    ctx.font = '11px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(group.label, cx, padTop + plotH + 8);
  });
}
