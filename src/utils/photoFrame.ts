import { PhotoCaptureOptions } from '../types';

function drawCornerDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.5, r * 0.16);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fill();
  ctx.restore();
}

export function drawPhotoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: PhotoCaptureOptions
): void {
  if (opts.frame === 'clean') return;

  const minSide = Math.min(width, height);
  const fullLabel = `${opts.studentName} · ${opts.grade}-sinf · ${opts.level}-daraja · ${opts.dateLabel}`;

  if (opts.frame === 'school') {
    const pad = Math.max(10, Math.round(minSide * 0.018));
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(4, Math.round(minSide * 0.008));
    ctx.strokeRect(pad / 2, pad / 2, width - pad, height - pad);

    // Bottom royal-blue ribbon
    const ribbonH = Math.max(54, Math.round(height * 0.11));
    const grad = ctx.createLinearGradient(0, height - ribbonH, width, height);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.9)');
    grad.addColorStop(0.5, 'rgba(30, 58, 138, 0.92)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.9)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, height - ribbonH, width, ribbonH);

    // Crisp gold accent rule
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, height - ribbonH, width, Math.max(3, Math.round(ribbonH * 0.055)));

    // Text left & right
    const leftX = Math.round(minSide * 0.045);
    const titleSize = Math.max(16, Math.round(ribbonH * 0.34));
    const subSize = Math.max(12, Math.round(ribbonH * 0.24));

    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde68a';
    ctx.font = `800 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText('3D BILIMLAR MAKTABI', leftX, height - ribbonH * 0.68);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${titleSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const maxTextW = width - leftX * 2;
    ctx.fillText(fullLabel, leftX, height - ribbonH * 0.32, maxTextW);
    ctx.restore();
    return;
  }

  // 'gold' ornamental Uzbek gold border
  const outerPad = Math.max(14, Math.round(minSide * 0.025));
  const innerPad = outerPad + Math.max(10, Math.round(minSide * 0.018));
  const goldGrad = ctx.createLinearGradient(0, 0, width, height);
  goldGrad.addColorStop(0, '#fde68a');
  goldGrad.addColorStop(0.35, '#d97706');
  goldGrad.addColorStop(0.65, '#f59e0b');
  goldGrad.addColorStop(1, '#b45309');

  ctx.save();
  // Soft royal-navy outer vignette frame
  const outerBorder = Math.max(8, Math.round(minSide * 0.016));
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = outerBorder * 2;
  ctx.strokeRect(0, 0, width, height);

  // Double gold rules
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = Math.max(4, Math.round(minSide * 0.008));
  ctx.strokeRect(outerPad, outerPad, width - outerPad * 2, height - outerPad * 2);

  ctx.strokeStyle = 'rgba(253, 230, 138, 0.9)';
  ctx.lineWidth = Math.max(1.5, Math.round(minSide * 0.003));
  ctx.strokeRect(innerPad, innerPad, width - innerPad * 2, height - innerPad * 2);

  // Four ornamental corner medallions
  const cr = Math.max(12, Math.round(minSide * 0.026));
  drawCornerDiamond(ctx, outerPad, outerPad, cr, '#f59e0b', '#1e3a8a');
  drawCornerDiamond(ctx, width - outerPad, outerPad, cr, '#f59e0b', '#1e3a8a');
  drawCornerDiamond(ctx, outerPad, height - outerPad, cr, '#f59e0b', '#1e3a8a');
  drawCornerDiamond(ctx, width - outerPad, height - outerPad, cr, '#f59e0b', '#1e3a8a');

  // Floating subtle bottom caption plate
  const plateW = Math.min(width - innerPad * 3, Math.max(300, Math.round(width * 0.72)));
  const plateH = Math.max(40, Math.round(height * 0.075));
  const plateX = (width - plateW) / 2;
  const plateY = height - innerPad - plateH - Math.max(6, Math.round(minSide * 0.01));

  ctx.fillStyle = 'rgba(30, 58, 138, 0.88)';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(2, Math.round(minSide * 0.0035));
  ctx.beginPath();
  ctx.roundRect(plateX, plateY, plateW, plateH, plateH / 2);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef3c7';
  const fontSize = Math.max(13, Math.round(plateH * 0.4));
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(fullLabel, width / 2, plateY + plateH / 2, plateW - 28);
  ctx.restore();
}
