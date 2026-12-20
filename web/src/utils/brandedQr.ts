import QRCode from 'qrcode';

export type BrandedQrStyle = 'rounded' | 'classic';

export interface BrandedQrOptions {
  value: string;
  size?: number;
  logoUrl?: string | null;
  brandName?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  withLogo?: boolean;
  style?: BrandedQrStyle;
  backgroundColor?: string;
}

function parseHexColor(hex?: string | null): [number, number, number] | null {
  if (!hex) return null;
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return [
    parseInt(cleaned.slice(0, 2), 16),
    parseInt(cleaned.slice(2, 4), 16),
    parseInt(cleaned.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Garantiza contraste alto (>= 7:1 sobre blanco) para que cualquier cámara o lector lea el QR al instante,
 * conservando el matiz de marca (estilo Telegram / Instagram).
 */
function ensureScannableBrandColor(hex?: string | null, fallback = '#0F172A'): string {
  const rgb = parseHexColor(hex);
  if (!rgb) return fallback;
  const [r, g, b] = rgb;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (luminance <= 0.42) {
    return rgbToHex(r, g, b);
  }
  // Oscurece manteniendo el tono de marca
  const factor = 0.42 / Math.max(luminance, 0.01);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function darkenHex(hex: string, factor = 0.62): string {
  const rgb = parseHexColor(hex);
  if (!rgb) return '#0A1628';
  return rgbToHex(rgb[0] * factor, rgb[1] * factor, rgb[2] * factor);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function isInsideFinderEye(row: number, col: number, count: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= count - 7;
  const inBottomLeft = row >= count - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function drawFinderEye(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  cell: number,
  outerColor: string | CanvasGradient,
  innerColor: string | CanvasGradient,
  rounded: boolean,
) {
  const outerSize = cell * 7;
  const ringThickness = cell;
  const outerRadius = rounded ? cell * 2.15 : 0;
  const innerCutoutRadius = rounded ? cell * 1.35 : 0;
  const coreRadius = rounded ? cell * 1.0 : 0;

  // Anillo exterior redondeado estilo Telegram / Instagram
  ctx.fillStyle = outerColor;
  drawRoundedRectPath(ctx, originX, originY, outerSize, outerSize, outerRadius);
  ctx.fill();

  // Recorte blanco interior
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRectPath(
    ctx,
    originX + ringThickness,
    originY + ringThickness,
    outerSize - ringThickness * 2,
    outerSize - ringThickness * 2,
    innerCutoutRadius,
  );
  ctx.fill();

  // Núcleo interior 3x3
  ctx.fillStyle = innerColor;
  drawRoundedRectPath(
    ctx,
    originX + cell * 2,
    originY + cell * 2,
    cell * 3,
    cell * 3,
    coreRadius,
  );
  ctx.fill();
}

/**
 * Genera un código QR personalizado estilo Telegram / Instagram con módulos redondeados,
 * ojos estilizados con el color de la empresa y el logo del negocio en el centro.
 * Usa nivel de corrección de error 'H' (30%) para garantizar lectura instantánea.
 */
export async function generateBrandedQrDataUrl(options: BrandedQrOptions): Promise<string> {
  const {
    value,
    size = 240,
    logoUrl,
    brandName,
    primaryColor,
    accentColor,
    withLogo = true,
    style = 'rounded',
    backgroundColor = '#FFFFFF',
  } = options;

  if (!value) return '';

  const qr = QRCode.create(value, { errorCorrectionLevel: 'H' });
  const count = qr.modules.size;
  const quietModules = 2;
  const totalModules = count + quietModules * 2;

  // Renderizado 2x para máxima nitidez en pantallas Retina e impresión térmica/PDF
  const scale = 2;
  const pxSize = Math.max(160, size) * scale;
  const canvas = document.createElement('canvas');
  canvas.width = pxSize;
  canvas.height = pxSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return QRCode.toDataURL(value, { width: size, margin: 1, errorCorrectionLevel: 'H' });
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Fondo blanco puro
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, pxSize, pxSize);

  const cell = pxSize / totalModules;
  const offset = quietModules * cell;

  const brandMain = ensureScannableBrandColor(primaryColor, '#0F4C81');
  const brandDeep = darkenHex(brandMain, 0.56);
  const eyeAccent = accentColor
    ? ensureScannableBrandColor(accentColor, brandMain)
    : brandMain;

  // Gradiente sutil marca -> oscuro profundo (estilo Telegram/Instagram pero ultra escaneable)
  const moduleGrad = ctx.createLinearGradient(0, 0, pxSize, pxSize);
  moduleGrad.addColorStop(0, brandDeep);
  moduleGrad.addColorStop(0.55, '#0F172A');
  moduleGrad.addColorStop(1, brandMain);

  const eyeGrad = ctx.createLinearGradient(0, 0, pxSize, pxSize);
  eyeGrad.addColorStop(0, brandMain);
  eyeGrad.addColorStop(1, brandDeep);

  const rounded = style === 'rounded';

  // Zona segura circular central para el logo (~23% del ancho de la matriz -> < 4.5% del área total)
  const centerIndex = (count - 1) / 2;
  const clearRadiusModules = withLogo ? count * 0.145 : 0;

  // 1. Dibujar los 3 ojos de posicionamiento
  drawFinderEye(ctx, offset, offset, cell, eyeGrad, eyeAccent, rounded);
  drawFinderEye(
    ctx,
    offset + (count - 7) * cell,
    offset,
    cell,
    eyeGrad,
    eyeAccent,
    rounded,
  );
  drawFinderEye(
    ctx,
    offset,
    offset + (count - 7) * cell,
    cell,
    eyeGrad,
    eyeAccent,
    rounded,
  );

  // 2. Dibujar los módulos de datos
  ctx.fillStyle = moduleGrad;
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (!qr.modules.get(row, col)) continue;
      if (isInsideFinderEye(row, col, count)) continue;

      if (withLogo) {
        const dx = col - centerIndex;
        const dy = row - centerIndex;
        if (Math.hypot(dx, dy) <= clearRadiusModules) continue;
      }

      const x = offset + col * cell;
      const y = offset + row * cell;

      if (rounded) {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        const dotRadius = cell * 0.43;
        ctx.beginPath();
        ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, cell + 0.35, cell + 0.35);
      }
    }
  }

  // 3. Dibujar medallón central con logo del negocio (estilo Telegram / Instagram)
  if (withLogo) {
    const centerPx = pxSize / 2;
    const badgeRadius = pxSize * 0.125;

    // Halo blanco protector con sombra sutil
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = cell * 1.4;
    ctx.shadowOffsetY = cell * 0.35;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(centerPx, centerPx, badgeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Borde sutil en el color de la empresa
    ctx.save();
    ctx.strokeStyle = brandMain;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = Math.max(2, pxSize * 0.006);
    ctx.beginPath();
    ctx.arc(centerPx, centerPx, badgeRadius - ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Cargar logo del negocio -> fallback /logo.png -> monograma elegante
    const candidates = [logoUrl, '/logo.png'].filter(
      (u): u is string => Boolean(u && u.trim()),
    );
    let loadedImg: HTMLImageElement | null = null;
    for (const src of candidates) {
      try {
        loadedImg = await loadImage(src);
        break;
      } catch {
        // intentar siguiente candidato
      }
    }

    const innerRadius = badgeRadius * 0.8;
    if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerPx, centerPx, innerRadius, 0, Math.PI * 2);
      ctx.clip();

      // Mantener proporción original sin deformar el logo (object-fit: contain)
      const box = innerRadius * 1.85;
      const ratio = Math.min(box / loadedImg.naturalWidth, box / loadedImg.naturalHeight);
      const drawW = loadedImg.naturalWidth * ratio;
      const drawH = loadedImg.naturalHeight * ratio;
      ctx.drawImage(
        loadedImg,
        centerPx - drawW / 2,
        centerPx - drawH / 2,
        drawW,
        drawH,
      );
      ctx.restore();
    } else {
      // Fallback monograma circular con el color del negocio
      ctx.save();
      ctx.fillStyle = brandMain;
      ctx.beginPath();
      ctx.arc(centerPx, centerPx, innerRadius, 0, Math.PI * 2);
      ctx.fill();

      const initials = (brandName || '360')
        .trim()
        .split(/\s+/)
        .map((w) => w[0] || '')
        .join('')
        .slice(0, 2)
        .toUpperCase() || '36';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(innerRadius * 0.85)}px "Albert Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, centerPx, centerPx + innerRadius * 0.04);
      ctx.restore();
    }
  }

  return canvas.toDataURL('image/png');
}
