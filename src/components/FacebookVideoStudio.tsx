import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Film,
  Pause,
  Play,
  RotateCcw,
  Video,
} from 'lucide-react';
import {
  ARCHITECTURE_RENDERS,
  PROPERTY_INFO,
  PropertyPhoto,
} from '../data/propertyData';

type AspectFormat = '9:16' | '1:1' | '16:9';
type StudioMode = 'antes_depois' | 'arquitetura' | 'atual';

interface VideoSlide {
  id: string;
  url: string;
  beforeUrl?: string;
  title: string;
  headline: string;
  subline: string;
  spec?: string;
}

interface FacebookVideoStudioProps {
  photos: PropertyPhoto[];
  customContact: string;
}

const SLIDE_CAPTIONS: Record<string, { headline: string; subline: string }> = {
  '01': {
    headline: 'Quinta com Moradia T3',
    subline: 'Feteira · Pussos São Pedro · Alvaiázere',
  },
  '03': {
    headline: 'Terreno com 1 600 m²',
    subline: 'Moradia de dois pisos (1937) + anexos',
  },
  '04': {
    headline: '108 m² de Área Habitacional',
    subline: 'Grande potencial de remodelação ao seu gosto',
  },
  '05': {
    headline: '3 Salas & 6 Divisões',
    subline: 'Espaços amplos e muita luz natural',
  },
  '07': {
    headline: 'Cozinha + Sala Open Space',
    subline: 'Rés do chão funcional com divisão extra ampla',
  },
  '10': {
    headline: '3 Quartos no 1.º Andar',
    subline: 'Com 2 casas de banho e arrecadação',
  },
  '14': {
    headline: 'Complexo de Anexos',
    subline: 'Garagem, arrumos amplos e antigos estábulos',
  },
  '18': {
    headline: 'Pomar e Árvores de Fruto',
    subline: 'Espaço exterior privado para horta e lazer',
  },
  '22': {
    headline: 'Natureza & Tranquilidade',
    subline: 'Ótimos acessos junto à IC3 e A13',
  },
  '24': {
    headline: 'A Minutos das Fragas de São Simão',
    subline: 'Perto do Casal de São Simão e Praia das Rocas',
  },
  '02': {
    headline: '130 000 € · Feteira, Alvaiázere',
    subline: 'Envie mensagem para agendar a sua visita',
  },
  '30': {
    headline: '2.ª Casa de Banho (R/C)',
    subline: 'WC social completo junto à cozinha',
  },
  '31': {
    headline: 'Divisão Ampla c/ Vigas (R/C)',
    subline: 'Espaço versátil para sala, escritório ou quarto térreo',
  },
  '32': {
    headline: 'Adega & Saída para o Pomar',
    subline: 'Acesso direto entre anexos e o terreno de 1 600 m²',
  },
  '33': {
    headline: 'Pátio Lateral & Garagem Fechada',
    subline: 'Escada exterior para o 1.º piso junto ao anexo garagem',
  },
};

const FORMAT_DIMENSIONS: Record<AspectFormat, { w: number; h: number; label: string }> = {
  '9:16': { w: 720, h: 1280, label: 'Instagram / Facebook Reels (9:16)' },
  '1:1': { w: 1080, h: 1080, label: 'Feed Quadrado (1:1)' },
  '16:9': { w: 1280, h: 720, label: 'Feed Paisagem (16:9)' },
};

const INSTAGRAM_SLIDER_ORDER = [
  'arch-facade',
  'arch-patio-escada',
  'arch-aerial',
  'arch-kitchen',
  'arch-rc-livre',
  'arch-wc-rc',
  'arch-entrada',
  'arch-living',
  'arch-bedroom',
  'arch-antecamara',
  'arch-wc',
  'arch-quarto2',
  'arch-garage',
  'arch-adega',
  'arch-annex-tech',
  'arch-annex',
];

const DEFAULT_SLIDE_ORDER = ['01', '03', '04', '05', '07', '10', '14', '18', '22', '24', '02'];
const ARCH_SLIDE_ORDER = [
  '03',
  'arch-aerial',
  'arch-facade',
  'arch-patio-escada',
  'arch-kitchen',
  'arch-rc-livre',
  'arch-wc-rc',
  'arch-entrada',
  'arch-living',
  'arch-bedroom',
  'arch-antecamara',
  'arch-wc',
  'arch-quarto2',
  'arch-garage',
  'arch-adega',
  'arch-annex-tech',
  'arch-annex',
  '22',
];

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  zoom: number,
  panX: number,
  panY: number,
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = w / h;
  let drawW: number;
  let drawH: number;
  if (imgRatio > canvasRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const excessX = drawW - w;
  const excessY = drawH - h;
  const x = -excessX * (0.5 + panX * 0.35);
  const y = -excessY * (0.5 + panY * 0.35);
  ctx.drawImage(img, x, y, drawW, drawH);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function FacebookVideoStudio({
  photos,
  customContact,
}: FacebookVideoStudioProps) {
  const [studioMode, setStudioMode] = useState<StudioMode>('antes_depois');
  const [format, setFormat] = useState<AspectFormat>('9:16');
  const [secondsPerSlide, setSecondsPerSlide] = useState<number>(3);
  const [activeIds, setActiveIds] = useState<string[]>(INSTAGRAM_SLIDER_ORDER);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordProgress, setRecordProgress] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});
  const [imagesReady, setImagesReady] = useState<boolean>(false);

  const allAvailableSlides: VideoSlide[] = useMemo(() => {
    const photoSlides: VideoSlide[] = photos.map((p) => {
      const cap = SLIDE_CAPTIONS[p.id] ?? {
        headline: p.title,
        subline: `${PROPERTY_INFO.subtitle} · ${PROPERTY_INFO.price}`,
      };
      return {
        id: p.id,
        url: p.url,
        title: p.title,
        headline: cap.headline,
        subline: cap.subline,
      };
    });

    const archSlides: VideoSlide[] = ARCHITECTURE_RENDERS.map((r) => ({
      id: r.id,
      url: r.afterUrl,
      beforeUrl: r.beforeUrl,
      title: r.title,
      headline: r.title,
      subline: r.roomLabel,
      spec: r.notes,
    }));

    return [...archSlides, ...photoSlides];
  }, [photos]);

  const currentOrder =
    studioMode === 'antes_depois'
      ? INSTAGRAM_SLIDER_ORDER
      : studioMode === 'arquitetura'
        ? ARCH_SLIDE_ORDER
        : DEFAULT_SLIDE_ORDER;

  const slides: VideoSlide[] = useMemo(() => {
    const map = new Map(allAvailableSlides.map((s) => [s.id, s]));
    return activeIds
      .map((id) => map.get(id) ?? null)
      .filter((s): s is VideoSlide => s !== null);
  }, [allAvailableSlides, activeIds]);

  const totalDuration = Math.max(secondsPerSlide, slides.length * secondsPerSlide);

  useEffect(() => {
    let cancelled = false;
    const toLoadMap = new Map<string, string>();
    allAvailableSlides.forEach((s) => {
      if (
        INSTAGRAM_SLIDER_ORDER.includes(s.id) ||
        DEFAULT_SLIDE_ORDER.includes(s.id) ||
        ARCH_SLIDE_ORDER.includes(s.id) ||
        activeIds.includes(s.id)
      ) {
        toLoadMap.set(s.id, s.url);
        if (s.beforeUrl) {
          toLoadMap.set(`${s.id}__before`, s.beforeUrl);
        }
      }
    });

    const entries = Array.from(toLoadMap.entries());
    let remaining = entries.length;
    if (remaining === 0) {
      setImagesReady(true);
      return;
    }
    entries.forEach(([key, url]) => {
      if (loadedImagesRef.current[key]?.complete) {
        remaining -= 1;
        if (remaining === 0 && !cancelled) setImagesReady(true);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImagesRef.current[key] = img;
        remaining -= 1;
        if (remaining === 0 && !cancelled) setImagesReady(true);
      };
      img.onerror = () => {
        remaining -= 1;
        if (remaining === 0 && !cancelled) setImagesReady(true);
      };
      img.src = url;
    });
    return () => {
      cancelled = true;
    };
  }, [allAvailableSlides, activeIds]);

  const renderFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas || slides.length === 0) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { w, h } = FORMAT_DIMENSIONS[format];
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const clamped = Math.max(0, Math.min(totalDuration - 0.001, timeSec));
      const slideIdx = Math.min(
        slides.length - 1,
        Math.floor(clamped / secondsPerSlide),
      );
      const localTime = clamped - slideIdx * secondsPerSlide;
      const progress = Math.min(1, localTime / secondsPerSlide);
      const fadeDur = Math.min(0.45, secondsPerSlide * 0.25);

      ctx.fillStyle = '#0c0c0d';
      ctx.fillRect(0, 0, w, h);

      if (studioMode === 'antes_depois') {
        const s = slides[slideIdx];
        const afterImg = loadedImagesRef.current[s.id];
        const beforeImg = loadedImagesRef.current[`${s.id}__before`];
        const isVert = format === '9:16';

        // Atmospheric darkened blurred background for vertical or square frame
        if (afterImg && afterImg.complete && afterImg.naturalWidth > 0) {
          ctx.save();
          ctx.filter = 'blur(26px) brightness(0.45) saturate(0.8)';
          drawCoverImage(ctx, afterImg, w, h, 1.15, 0, 0);
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(9, 12, 10, 0.42)';
        ctx.fillRect(0, 0, w, h);

        // Viewport for comparison
        const vx = 0;
        const vy = isVert ? Math.round(h * 0.203) : 0;
        const vw = w;
        const vh = isVert ? w : h;

        const drawBoxCover = (img: HTMLImageElement) => {
          const imgRatio = img.naturalWidth / img.naturalHeight;
          const boxRatio = vw / vh;
          let dw: number;
          let dh: number;
          if (imgRatio > boxRatio) {
            dh = vh;
            dw = dh * imgRatio;
          } else {
            dw = vw;
            dh = dw / imgRatio;
          }
          ctx.drawImage(img, vx + (vw - dw) / 2, vy + (vh - dh) / 2, dw, dh);
        };

        // Eased sweep left-to-right per slide (14% -> 94%)
        const u = Math.max(0, Math.min(1, (progress - 0.14) / 0.48));
        const ease = 0.5 * (1 - Math.cos(Math.PI * u));
        const splitX = Math.round(vx + vw * (0.14 + 0.80 * ease));

        // 1. Draw BEFORE on comparison box
        ctx.save();
        ctx.beginPath();
        ctx.rect(vx, vy, vw, vh);
        ctx.clip();
        if (beforeImg && beforeImg.complete && beforeImg.naturalWidth > 0) {
          drawBoxCover(beforeImg);
        }
        // ANTES badge top-right inside box
        const badgeFs = Math.round(w * 0.019);
        ctx.font = `700 ${badgeFs}px "Plus Jakarta Sans", sans-serif`;
        const antesLabel = 'ANTES · ORIGINAL';
        const antesW = ctx.measureText(antesLabel).width + Math.round(w * 0.036);
        const badgeH = Math.round(w * 0.044);
        const badgePad = Math.round(w * 0.026);
        ctx.fillStyle = 'rgba(18, 18, 22, 0.90)';
        ctx.beginPath();
        ctx.roundRect(vx + vw - antesW - badgePad, vy + badgePad, antesW, badgeH, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(antesLabel, vx + vw - antesW - badgePad + Math.round(w * 0.018), vy + badgePad + badgeH * 0.67);
        ctx.restore();

        // 2. Draw AFTER clipped [vx .. splitX]
        ctx.save();
        ctx.beginPath();
        ctx.rect(vx, vy, splitX - vx, vh);
        ctx.clip();
        if (afterImg && afterImg.complete && afterImg.naturalWidth > 0) {
          drawBoxCover(afterImg);
        }
        const depoisLabel = 'DEPOIS · RECUPERADA';
        ctx.font = `700 ${badgeFs}px "Plus Jakarta Sans", sans-serif`;
        const depoisW = ctx.measureText(depoisLabel).width + Math.round(w * 0.036);
        ctx.fillStyle = 'rgba(20, 83, 45, 0.95)';
        ctx.beginPath();
        ctx.roundRect(vx + badgePad, vy + badgePad, depoisW, badgeH, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(depoisLabel, vx + badgePad + Math.round(w * 0.018), vy + badgePad + badgeH * 0.67);
        ctx.restore();

        // 3. Divider vertical line & circular drag handle
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(splitX - 2, vy, 4, vh);
        const hr = Math.round(w * 0.035);
        const hy = vy + vh / 2;
        ctx.beginPath();
        ctx.arc(splitX, hy, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Handle chevrons < >
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = Math.max(2, Math.round(w * 0.004));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const cOff = Math.round(hr * 0.32);
        const cH = Math.round(hr * 0.28);
        ctx.beginPath();
        ctx.moveTo(splitX - cOff + 4, hy - cH);
        ctx.lineTo(splitX - cOff - 4, hy);
        ctx.lineTo(splitX - cOff + 4, hy + cH);
        ctx.moveTo(splitX + cOff - 4, hy - cH);
        ctx.lineTo(splitX + cOff + 4, hy);
        ctx.lineTo(splitX + cOff - 4, hy + cH);
        ctx.stroke();

        // 4. Typography (Instagram safe margins for 9:16, scrims for 1:1 / 16:9)
        const pad = Math.round(w * 0.052);
        if (!isVert) {
          const topG = ctx.createLinearGradient(0, 0, 0, h * 0.22);
          topG.addColorStop(0, 'rgba(0,0,0,0.72)');
          topG.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = topG;
          ctx.fillRect(0, 0, w, h * 0.22);
          const botG = ctx.createLinearGradient(0, h * 0.72, 0, h);
          botG.addColorStop(0, 'rgba(0,0,0,0)');
          botG.addColorStop(1, 'rgba(0,0,0,0.86)');
          ctx.fillStyle = botG;
          ctx.fillRect(0, h * 0.72, w, h * 0.28);
        }

        const headerTop = isVert ? Math.round(h * 0.088) : Math.round(h * 0.055);
        ctx.fillStyle = '#d1fae5';
        ctx.font = `700 ${Math.round(w * 0.022)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText('ANTES / DEPOIS · FETEIRA, ALVAIÁZERE', pad, headerTop);

        const countText = `${String(slideIdx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
        const cw = ctx.measureText(countText).width;
        ctx.fillText(countText, w - pad - cw, headerTop);

        const titleFs = isVert ? Math.round(w * 0.044) : Math.round(w * 0.036);
        ctx.font = `700 ${titleFs}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(s.headline, pad, headerTop + Math.round(titleFs * 1.25), w - pad * 2);

        const subFs = isVert ? Math.round(w * 0.025) : Math.round(w * 0.02);
        ctx.font = `400 ${subFs}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#e4e4e7';
        ctx.fillText(s.subline, pad, headerTop + Math.round(titleFs * 1.25 + subFs * 1.45), w - pad * 2);

        const botY = isVert ? Math.round(h * 0.79) : Math.round(h * 0.875);
        ctx.font = `600 ${Math.round(w * 0.022)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#ffffff';
        const noteText =
          isVert && s.spec
            ? s.spec.slice(0, 72) + (s.spec.length > 72 ? '…' : '')
            : 'Alvenaria rebocada (sem pedra) · Solar 6,4 kWp · Cisterna 15 000 L';
        ctx.fillText(noteText, pad, botY, w - pad * 2);

        ctx.font = `400 ${Math.round(w * 0.019)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#d4d4d8';
        ctx.fillText('108 m² Moradia em L + Anexos · Família de 4 · 1 600 m²', pad, botY + Math.round(w * 0.036), w - pad * 2);

        const barY = isVert ? Math.round(h * 0.848) : h - 6;
        const barW = isVert ? w - pad * 2 : w;
        const barX = isVert ? pad : 0;
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(barX, barY, barW, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(barX, barY, barW * (clamped / totalDuration), 5);
        return;
      }

      const drawSlideImage = (idx: number, prog: number, alpha: number) => {
        const s = slides[idx];
        const img = loadedImagesRef.current[s.id];
        if (!img || !img.complete || img.naturalWidth === 0) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        const zoom = 1.04 + prog * 0.09;
        const dir = idx % 2 === 0 ? 1 : -1;
        const panX = dir * (prog - 0.5) * 0.6;
        const panY = (0.5 - prog) * 0.25;
        drawCoverImage(ctx, img, w, h, zoom, panX, panY);
        ctx.restore();
      };

      // Crossfade from previous slide at the start of each slide
      if (slideIdx > 0 && localTime < fadeDur) {
        const blend = localTime / fadeDur;
        drawSlideImage(slideIdx - 1, 1, 1);
        drawSlideImage(slideIdx, progress, blend);
      } else {
        drawSlideImage(slideIdx, progress, 1);
      }

      // Top & bottom contrast scrims for legible Facebook playback
      const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.24);
      topGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
      topGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, h * 0.24);

      const botGrad = ctx.createLinearGradient(0, h * 0.48, 0, h);
      botGrad.addColorStop(0, 'rgba(0,0,0,0)');
      botGrad.addColorStop(0.55, 'rgba(0,0,0,0.62)');
      botGrad.addColorStop(1, 'rgba(0,0,0,0.88)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, h * 0.48, w, h * 0.52);

      const pad = Math.round(w * 0.065);
      const isVertical = format === '9:16';
      const topY = isVertical ? Math.round(h * 0.065) : Math.round(h * 0.06);

      // Top bar: Location & Price (Clean, no IAD)
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `600 ${Math.round(w * 0.028)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('FETEIRA · ALVAIÁZERE', pad, topY);

      const priceText = PROPERTY_INFO.price;
      ctx.font = `700 ${Math.round(w * 0.036)}px "JetBrains Mono", monospace`;
      const priceW = ctx.measureText(priceText).width;
      const boxPadX = Math.round(w * 0.025);
      const boxH = Math.round(w * 0.058);
      const boxX = w - pad - priceW - boxPadX * 2;
      const boxY = topY - boxH * 0.72;
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, priceW + boxPadX * 2, boxH, 8);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(priceText, boxX + boxPadX, topY);

      // Bottom slide text with subtle fade-in
      const textAlpha = Math.min(1, localTime / 0.35);
      ctx.save();
      ctx.globalAlpha = textAlpha;
      const slide = slides[slideIdx];
      const isOutro = slideIdx === slides.length - 1;
      const headlineSize = isVertical ? Math.round(w * 0.062) : Math.round(w * 0.048);
      const subSize = isVertical ? Math.round(w * 0.034) : Math.round(w * 0.026);

      ctx.font = `600 ${headlineSize}px "Fraunces", Georgia, serif`;
      const headlineLines = wrapText(ctx, slide.headline, w - pad * 2);

      const bottomBase = h - (isVertical ? Math.round(h * 0.085) : Math.round(h * 0.09));
      const subText =
        isOutro && customContact.trim()
          ? `${slide.subline} · ${customContact.trim()}`
          : slide.subline;

      ctx.font = `500 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      const subLines = wrapText(ctx, subText, w - pad * 2);

      const lineHHead = headlineSize * 1.15;
      const lineHSub = subSize * 1.35;
      const subBlockH = subLines.length * lineHSub;
      const headBlockH = headlineLines.length * lineHHead;
      const headStartY = bottomBase - subBlockH - headBlockH - Math.round(h * 0.012);

      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${headlineSize}px "Fraunces", Georgia, serif`;
      headlineLines.forEach((line, i) => {
        ctx.fillText(line, pad, headStartY + (i + 1) * lineHHead);
      });

      ctx.fillStyle = 'rgba(244,244,245,0.92)';
      ctx.font = `500 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      const subStartY = headStartY + headBlockH + Math.round(h * 0.018);
      subLines.forEach((line, i) => {
        ctx.fillText(line, pad, subStartY + (i + 1) * lineHSub);
      });

      // Specs strip on first & last slide
      if (slideIdx === 0 || isOutro) {
        const specSize = Math.round(w * 0.024);
        ctx.font = `500 ${specSize}px "JetBrains Mono", monospace`;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillText(
          studioMode === 'arquitetura'
            ? 'Família 4 · Solar 6,4 kWp · Cisterna 15 000 L · 1 600 m²'
            : '108 m² Moradia · 1 600 m² Terreno · T3 · 1937',
          pad,
          headStartY - Math.round(h * 0.008),
        );
      }
      ctx.restore();

      // Clean progress bar along the bottom
      const totalProg = clamped / totalDuration;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, h - 5, w, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, h - 5, w * totalProg, 5);
    },
    [format, slides, secondsPerSlide, totalDuration, customContact, studioMode],
  );

  // Playback loop
  useEffect(() => {
    if (!imagesReady) return;
    renderFrame(currentTime);
  }, [imagesReady, currentTime, renderFrame]);

  useEffect(() => {
    if (!isPlaying || isRecording || !imagesReady) return;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        return next >= totalDuration ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isRecording, imagesReady, totalDuration]);

  const handleRecordCustomVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || slides.length === 0 || isRecording) return;

    setIsRecording(true);
    setIsPlaying(false);
    setRecordProgress(0);

    const mimeTypes = [
      'video/mp4;codecs=avc1',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const supportedMime =
      mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

    const stream = canvas.captureStream(30);
    const recorder = supportedMime
      ? new MediaRecorder(stream, {
          mimeType: supportedMime,
          videoBitsPerSecond: 6_000_000,
        })
      : new MediaRecorder(stream);

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const done = new Promise<void>((resolve) => {
      recorder.onstop = () => {
        const ext = supportedMime.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(chunks, {
          type: supportedMime || 'video/webm',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `video-${studioMode === 'antes_depois' ? 'instagram-antes-depois' : 'facebook-feteira'}-${format.replace(':', 'x')}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        resolve();
      };
    });

    recorder.start(100);
    const startTs = performance.now();
    const durationMs = totalDuration * 1000;

    await new Promise<void>((resolveLoop) => {
      const step = (now: number) => {
        const elapsed = now - startTs;
        const sec = Math.min(totalDuration - 0.001, elapsed / 1000);
        renderFrame(sec);
        setCurrentTime(sec);
        setRecordProgress(Math.min(100, Math.round((elapsed / durationMs) * 100)));
        if (elapsed < durationMs) {
          requestAnimationFrame(step);
        } else {
          resolveLoop();
        }
      };
      requestAnimationFrame(step);
    });

    recorder.stop();
    await done;
    setIsRecording(false);
    setRecordProgress(0);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const toggleSlide = (id: string) => {
    setActiveIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
    setCurrentTime(0);
  };

  const currentSlideIdx = Math.min(
    Math.max(0, slides.length - 1),
    Math.floor(currentTime / secondsPerSlide),
  );

  const previewFrameClass =
    format === '9:16'
      ? 'aspect-[9/16] max-h-[560px]'
      : format === '1:1'
        ? 'aspect-square max-h-[520px]'
        : 'aspect-video w-full';

  return (
    <section id="video" className="py-16 border-t border-zinc-200">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-medium text-emerald-900 tracking-wide mb-2">
            03. Estúdio de Vídeo (Instagram Slider, Facebook &amp; Arquitetura)
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Vídeo Instagram Antes/Depois &amp; Tour Facebook
          </h2>
          <p className="text-sm text-zinc-600 mt-2">
            Descarregue o Reel vertical 9:16 com animação slider Antes/Depois de todas as divisões e fachada, ou alterne para o vídeo do projeto e estado atual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/video-drone-interior-aereo.mp4"
            download="video-drone-interior-aereo-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            MP4 Drone Interior → Aéreo
          </a>
          <a
            href="/video-instagram-antes-depois-slider.mp4"
            download="video-instagram-antes-depois-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            MP4 Instagram Slider (9:16)
          </a>
          <a
            href="/video-arquitetura-interior-aereo.mp4"
            download="video-arquitetura-interior-aereo-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            MP4 Arquitetura (16:9)
          </a>
          <a
            href="/video-facebook-reels-9x16.mp4"
            download="video-facebook-reels-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            MP4 Facebook (9:16)
          </a>
          <a
            href="/video-facebook-feed-1x1.mp4"
            download="video-facebook-feed-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            MP4 Feed (1:1)
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Canvas Video Player */}
        <div className="lg:col-span-6 bg-zinc-950 rounded-2xl p-5 md:p-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between text-xs text-zinc-400 mb-4">
            <span className="flex items-center gap-2 font-medium text-zinc-200">
              <Video className="w-4 h-4 text-emerald-400" />
              {FORMAT_DIMENSIONS[format].label}
            </span>
            <span className="font-mono-tabular">
              {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
            </span>
          </div>

          <div
            className={`${previewFrameClass} mx-auto rounded-xl overflow-hidden bg-black shadow-2xl flex items-center justify-center`}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain block"
            />
          </div>

          <div className="w-full mt-5 space-y-3">
            <input
              type="range"
              min={0}
              max={Math.max(0.1, totalDuration - 0.05)}
              step={0.05}
              value={currentTime}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentTime(parseFloat(e.target.value));
              }}
              aria-label="Posição do vídeo"
              className="w-full accent-emerald-500 cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-950 bg-white rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Reproduzir
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => {
                    setCurrentTime(0);
                    setIsPlaying(true);
                  }}
                  aria-label="Reiniciar vídeo"
                  className="p-2 text-zinc-300 hover:text-white bg-zinc-800 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isRecording || !imagesReady}
                onClick={handleRecordCustomVideo}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Film className="w-3.5 h-3.5" />
                {isRecording
                  ? `A gravar... ${recordProgress}%`
                  : `Exportar Personalizado (${format})`}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Mode, Format & Storyboard Controls */}
        <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-2xl p-6 md:p-7 space-y-6">
          <div>
            <p className="text-xs font-semibold text-zinc-900 mb-2.5">
              Guião do Vídeo
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-zinc-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setStudioMode('antes_depois');
                  setFormat('9:16');
                  setActiveIds(INSTAGRAM_SLIDER_ORDER);
                  setCurrentTime(0);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  studioMode === 'antes_depois'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Antes/Depois (IG Slider)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioMode('arquitetura');
                  setFormat('16:9');
                  setActiveIds(ARCH_SLIDE_ORDER);
                  setCurrentTime(0);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  studioMode === 'arquitetura'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Projeto Recuperado
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioMode('atual');
                  setFormat('9:16');
                  setActiveIds(DEFAULT_SLIDE_ORDER);
                  setCurrentTime(0);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  studioMode === 'atual'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Estado Atual (FB)
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-zinc-900 mb-2.5">
              Formato do Vídeo
            </p>
            <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-100 rounded-xl">
              {(['9:16', '1:1', '16:9'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    format === fmt
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {fmt === '9:16'
                    ? 'Reels 9:16'
                    : fmt === '1:1'
                      ? 'Feed 1:1'
                      : 'Paisagem 16:9'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-zinc-900 mb-2.5">
              Ritmo por Fotografia
            </p>
            <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-100 rounded-xl">
              {[2.5, 3, 4].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setSecondsPerSlide(sec);
                    setCurrentTime(0);
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors font-mono-tabular ${
                    secondsPerSlide === sec
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {sec}s / foto
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-zinc-900">
                Sequência de Planos ({slides.length} selecionados ·{' '}
                <span className="font-mono-tabular">{totalDuration}s</span>)
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveIds(currentOrder);
                  setCurrentTime(0);
                }}
                className="text-xs text-emerald-900 hover:underline font-medium"
              >
                Repor ordem sugerida
              </button>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {currentOrder.map((id) => {
                const item = allAvailableSlides.find((s) => s.id === id);
                if (!item) return null;
                const included = activeIds.includes(id);
                const slidePos = slides.findIndex((s) => s.id === id);
                const isActiveNow = included && slidePos === currentSlideIdx;

                return (
                  <div
                    key={id}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                      isActiveNow
                        ? 'border-emerald-800 bg-emerald-50/60'
                        : 'border-zinc-200 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSlide(id)}
                      aria-label={
                        included
                          ? `Remover ${item.title} do vídeo`
                          : `Incluir ${item.title} no vídeo`
                      }
                      className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 transition-colors ${
                        included
                          ? 'bg-emerald-900 border-emerald-900 text-white'
                          : 'bg-zinc-50 border-zinc-300 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!included) return;
                        setIsPlaying(false);
                        setCurrentTime(slidePos * secondsPerSlide + 0.5);
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <img
                        src={item.url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-14 h-10 object-cover rounded-md shrink-0 bg-zinc-100"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 truncate">
                          {item.headline}
                        </p>
                        <p className="text-xs text-zinc-500 truncate mt-0.5">
                          {item.subline}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
