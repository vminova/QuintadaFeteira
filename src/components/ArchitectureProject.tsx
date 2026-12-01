import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  BatteryCharging,
  Calendar,
  Check,
  Compass,
  Download,
  Droplets,
  Euro,
  Expand,
  ExternalLink,
  Layers,
  MapPin,
  MoveHorizontal,
  Package,
  Sprout,
  Sun,
  ThermometerSun,
  X,
} from 'lucide-react';
import {
  ARCHITECTURE_RENDERS,
  ArchitectureRender,
  COST_ESTIMATE_ITEMS,
  PROPERTY_INFO,
  SELF_SUFFICIENCY_SYSTEMS,
  TIMELINE_PHASES,
} from '../data/propertyData';

type FloorPlanTab = 'piso0' | 'piso1' | 'implantacao';
type BudgetTier = 'essencial' | 'equilibrado' | 'maxima';
type ViewFilter = 'all' | 'Exterior' | 'Interior' | 'Anexos';

const MATERIALS = [
  {
    name: 'Reboco de Cal & ETICS Térmico',
    detail: 'Paredes em alvenaria rebocada (zero pedra) com isolamento contínuo e cal branca',
    swatch: 'bg-[#f4f1ea] border-zinc-300',
  },
  {
    name: 'Solar 6,4 kWp + Bateria 15 kWh',
    detail: '14 painéis integrados na cobertura, inversor híbrido e armazenamento LFP',
    swatch: 'bg-[#1e293b] border-zinc-700',
  },
  {
    name: 'Caixilharia Verde-Oliveira',
    detail: 'Janelas, portadas e portões com corte térmico e vidro duplo baixo-emissivo',
    swatch: 'bg-[#3d4a35] border-[#2e3828]',
  },
  {
    name: 'Cisterna 15 000 L & Rega Pluvial',
    detail: 'Captação dos telhados (~140 m²) para rega, lavagens, autoclismos e lavandaria',
    swatch: 'bg-[#0e7490] border-[#155e75]',
  },
];

const TIER_CONFIG: Record<
  BudgetTier,
  {
    label: string;
    subtitle: string;
    factor: number;
    includeBattery: boolean;
    includeRainwaterInterior: boolean;
    autonomyElectric: string;
    autonomyWater: string;
    annualSavings: number;
    durationMonths: string;
  }
> = {
  essencial: {
    label: 'Base Eficiente',
    subtitle: 'Reabilitação contida + Solar 4,5 kWp sem bateria + cisterna 5 000 L só para rega',
    factor: 0.9,
    includeBattery: false,
    includeRainwaterInterior: false,
    autonomyElectric: '55% – 65%',
    autonomyWater: '40% – 50%',
    annualSavings: 1320,
    durationMonths: '6 a 7 meses',
  },
  equilibrado: {
    label: 'Equilibrado',
    subtitle: 'Acabamentos médios + Solar 6,4 kWp c/ bateria 10 kWh + cisterna 10 000 L',
    factor: 1.0,
    includeBattery: true,
    includeRainwaterInterior: true,
    autonomyElectric: '78% – 85%',
    autonomyWater: '60% – 68%',
    annualSavings: 1850,
    durationMonths: '7 a 8 meses',
  },
  maxima: {
    label: 'Autossuficiência Máxima (Família 4)',
    subtitle: 'Conforto integral + 6,4 kWp + Bateria 15 kWh + Bomba AQS + Cisterna 15 000 L + Horta',
    factor: 1.08,
    includeBattery: true,
    includeRainwaterInterior: true,
    autonomyElectric: '85% – 92%',
    autonomyWater: '65% – 75%',
    annualSavings: 2180,
    durationMonths: '7 a 9 meses',
  },
};

function formatEuro(val: number): string {
  return `${Math.round(val).toLocaleString('pt-PT')} €`;
}

export function ArchitectureProject() {
  const [selectedId, setSelectedId] = useState<string>(ARCHITECTURE_RENDERS[0].id);
  const [sliderPos, setSliderPos] = useState<number>(62);
  const [planTab, setPlanTab] = useState<FloorPlanTab>('implantacao');
  const [viewFilter, setViewFilter] = useState<ViewFilter>('all');
  const [lightboxRender, setLightboxRender] = useState<ArchitectureRender | null>(null);
  const [selectedRenderIds, setSelectedRenderIds] = useState<Set<string>>(
    () => new Set(ARCHITECTURE_RENDERS.map((r) => r.id)),
  );
  const [rendersZipBusy, setRendersZipBusy] = useState<boolean>(false);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('maxima');
  const [applyIncentives, setApplyIncentives] = useState<boolean>(true);
  const [includeEvCharging, setIncludeEvCharging] = useState<boolean>(false);
  const [projectVideoMode, setProjectVideoMode] = useState<'drone' | 'showcase'>('drone');

  const toggleRenderSelect = (id: string) => {
    setSelectedRenderIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDownloadSingleRender = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(objUrl);
    } catch {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
    }
  };

  const handleDownloadNewPhotosZip = async () => {
    if (rendersZipBusy) return;
    if (selectedRenderIds.size === ARCHITECTURE_RENDERS.length) {
      const a = document.createElement('a');
      a.href = '/projeto-arquitetura-feteira.zip';
      a.download = 'fotos-novas-arquitetura-feteira.zip';
      a.click();
      return;
    }
    const targets = ARCHITECTURE_RENDERS.filter((r) => selectedRenderIds.has(r.id));
    if (targets.length === 0) return;

    setRendersZipBusy(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('fotos-novas-feteira-arquitetura');
      if (folder) {
        await Promise.all(
          targets.map(async (render) => {
            const res = await fetch(render.afterUrl);
            const blob = await res.blob();
            folder.file(render.filename, blob);
          }),
        );
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = `fotos-novas-feteira-${targets.length}.zip`;
      a.click();
      URL.revokeObjectURL(objUrl);
    } finally {
      setRendersZipBusy(false);
    }
  };

  const filteredRenders = useMemo(() => {
    if (viewFilter === 'all') return ARCHITECTURE_RENDERS;
    if (viewFilter === 'Exterior') {
      return ARCHITECTURE_RENDERS.filter(
        (r) => r.viewpoint === 'Exterior' || r.viewpoint === 'Aéreo',
      );
    }
    return ARCHITECTURE_RENDERS.filter((r) => r.viewpoint === viewFilter);
  }, [viewFilter]);

  const activeRender =
    ARCHITECTURE_RENDERS.find((r) => r.id === selectedId) ?? ARCHITECTURE_RENDERS[0];

  const budgetSummary = useMemo(() => {
    const cfg = TIER_CONFIG[budgetTier];
    const items = COST_ESTIMATE_ITEMS.map((item) => {
      let min = item.minCost * cfg.factor;
      let max = item.maxCost * cfg.factor;
      if (item.id === 'solar-pack' && !cfg.includeBattery) {
        min = 5200;
        max = 6500;
      }
      if (item.id === 'rainwater-pack' && !cfg.includeRainwaterInterior) {
        min = 2600;
        max = 3400;
      }
      return {
        ...item,
        estMin: Math.round(min / 100) * 100,
        estMax: Math.round(max / 100) * 100,
        estMid: Math.round(((min + max) / 2) / 100) * 100,
      };
    });

    const civilMid = items
      .filter((i) => i.category === 'civil')
      .reduce((acc, i) => acc + i.estMid, 0);
    const selfSuffRaw = items
      .filter((i) => i.category === 'autossuficiencia')
      .reduce((acc, i) => acc + i.estMid, 0);
    const techMid = items
      .filter((i) => i.category === 'tecnico')
      .reduce((acc, i) => acc + i.estMid, 0);

    const incentiveDiscount = applyIncentives ? (cfg.includeBattery ? 3400 : 1800) : 0;
    const selfSuffNet = Math.max(0, selfSuffRaw - incentiveDiscount);
    const totalRenoMin =
      items.reduce((acc, i) => acc + i.estMin, 0) - incentiveDiscount;
    const totalRenoMax =
      items.reduce((acc, i) => acc + i.estMax, 0) - incentiveDiscount;
    const totalRenoMid = civilMid + selfSuffNet + techMid;
    const globalMid = PROPERTY_INFO.priceNumeric + totalRenoMid;

    const annualSavings = cfg.annualSavings + (includeEvCharging ? 650 : 0);
    const paybackYears = selfSuffNet / annualSavings;

    return {
      cfg,
      items,
      civilMid,
      selfSuffRaw,
      selfSuffNet,
      incentiveDiscount,
      techMid,
      totalRenoMin,
      totalRenoMax,
      totalRenoMid,
      globalMid,
      annualSavings,
      paybackYears,
    };
  }, [budgetTier, applyIncentives, includeEvCharging]);

  return (
    <section id="arquitetura" className="py-16 border-t border-zinc-200">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium text-emerald-900 tracking-wide mb-2">
            01. Projeto de Recuperação, Autossuficiência &amp; Orçamento
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Vivenda Recuperada para Família de 4 — Solar, Águas &amp; Custo
          </h2>
          <p className="text-sm text-zinc-600 mt-2 flex flex-wrap items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-900 shrink-0" />
            <span>{PROPERTY_INFO.address}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{PROPERTY_INFO.coordinatesDms}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={PROPERTY_INFO.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Google Maps (Satélite)
          </a>
          <a
            href="/video-drone-interior-aereo.mp4"
            download="video-drone-interior-aereo-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            MP4 Drone Interior → Aéreo
          </a>
          <a
            href="/video-arquitetura-interior-aereo.mp4"
            download="video-arquitetura-interior-aereo-feteira.mp4"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            MP4 Projeto HD
          </a>
          <a
            href="/projeto-arquitetura-feteira.zip"
            download="projeto-arquitetura-feteira.zip"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Package className="w-3.5 h-3.5" />
            ZIP Arquitetura
          </a>
        </div>
      </div>

      {/* Dedicated MP4 Architectural Walkthrough Video (Drone Walkthrough + Aerial Finale) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14">
        <div className="lg:col-span-7 bg-zinc-950 rounded-2xl p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 mb-3">
            <span className="font-medium text-zinc-200">
              {projectVideoMode === 'drone'
                ? 'Voo Drone Contínuo · Fachada → Todas as Divisões → Anexos → Aéreo'
                : 'Apresentação do Projeto · Exterior & Interiores Recuperados'}
            </span>
            <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setProjectVideoMode('drone')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  projectVideoMode === 'drone'
                    ? 'bg-emerald-800 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Drone Walkthrough
              </button>
              <button
                type="button"
                onClick={() => setProjectVideoMode('showcase')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  projectVideoMode === 'showcase'
                    ? 'bg-emerald-800 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Resumo Projeto
              </button>
            </div>
          </div>
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
            <video
              key={projectVideoMode}
              controls
              playsInline
              preload="metadata"
              poster={ARCHITECTURE_RENDERS[1].afterUrl}
              src={
                projectVideoMode === 'drone'
                  ? '/video-drone-interior-aereo.mp4'
                  : '/video-arquitetura-interior-aereo.mp4'
              }
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 md:p-7 space-y-5">
          <div>
            <p className="text-xs font-medium text-emerald-900 mb-1">
              Programa Familiar &amp; Autossuficiência
            </p>
            <h3 className="text-xl font-semibold text-zinc-900">
              Alvenaria Rebocada com Energia Solar e Captação Pluvial
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed mt-2">
              Reabilitação integral pensada para uma família de 4 pessoas (3 quartos, cozinha/sala em open space e anexos técnicos), combinando isolamento térmico, 6,4 kWp solares com bateria de 15 kWh e cisterna subterrânea de 15 000 L para rega e lavagens.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-100">
            <div>
              <p className="text-xs text-zinc-500">Autonomia Elétrica</p>
              <p className="font-mono-tabular text-base font-semibold text-emerald-900 mt-0.5">
                85% – 92%
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Captação Pluvial/Ano</p>
              <p className="font-mono-tabular text-base font-semibold text-cyan-800 mt-0.5">
                ~105 000 L
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Tempo Estimado Obra</p>
              <p className="font-mono-tabular text-base font-semibold text-zinc-900 mt-0.5">
                7 – 9 meses
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Poupança Anual Est.</p>
              <p className="font-mono-tabular text-base font-semibold text-zinc-900 mt-0.5">
                ~2 180 €/ano
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 space-y-2.5">
            <p className="text-xs font-semibold text-zinc-900">
              Sistemas &amp; Materialidade
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MATERIALS.map((mat) => (
                <div key={mat.name} className="flex items-start gap-2.5">
                  <span
                    className={`w-5 h-5 rounded-md border shrink-0 mt-0.5 ${mat.swatch}`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-900 leading-tight">
                      {mat.name}
                    </p>
                    <p className="text-[11px] text-zinc-500 leading-snug mt-0.5">
                      {mat.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Self-Sufficiency Breakdown (Family of 4) */}
      <div className="mb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-emerald-900 mb-1">
              Autossuficiência Energética &amp; Hídrica
            </p>
            <h3 className="text-2xl font-semibold text-zinc-900">
              Dimensionamento para Vivenda de Família de 4 Pessoas
            </h3>
          </div>
          <p className="text-xs text-zinc-500">
            Cálculo para ~140 m² de coberturas úteis em Alvaiázere (~950 mm chuva/ano · 1 600 m² de lote)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {SELF_SUFFICIENCY_SYSTEMS.map((sys) => {
            const Icon =
              sys.id === 'solar'
                ? Sun
                : sys.id === 'aqs'
                  ? ThermometerSun
                  : sys.id === 'rainwater'
                    ? Droplets
                    : Sprout;
            return (
              <div
                key={sys.id}
                className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono-tabular text-[11px] font-medium text-emerald-900">
                      {sys.autonomy}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-zinc-900">
                    {sys.title}
                  </h4>
                  <p className="font-mono-tabular text-xs font-medium text-zinc-800">
                    {sys.capacity}
                  </p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {sys.summary}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-zinc-500 pt-3 border-t border-zinc-100">
                  {sys.annualYield}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Before / After Architectural Slider */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 md:p-8 mb-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-semibold text-zinc-900">
              Comparação Antes (Original) e Refeita ({ARCHITECTURE_RENDERS.length} Divisões &amp; Exteriores)
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Selecione qualquer divisão, pátio ou anexo e deslize o cursor para comparar com a foto ou vídeo original
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/video-instagram-antes-depois-slider.mp4"
              download="video-instagram-antes-depois-feteira.mp4"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              MP4 Instagram Slider (9:16)
            </a>
            <label htmlFor="render-select" className="sr-only">
              Selecionar divisão
            </label>
            <select
              id="render-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3.5 py-2 text-xs font-medium text-zinc-900 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-800/30"
            >
              {ARCHITECTURE_RENDERS.map((render, idx) => (
                <option key={render.id} value={render.id}>
                  {String(idx + 1).padStart(2, '0')}. {render.viewpoint} — {render.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative aspect-[16/9] w-full max-h-[560px] rounded-xl overflow-hidden bg-zinc-900 select-none">
          <img
            src={activeRender.beforeUrl}
            alt={`Estado atual — ${activeRender.title}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />

          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={activeRender.afterUrl}
              alt={`Projeto recuperado — ${activeRender.title}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-zinc-900 shadow-md flex items-center justify-center border border-zinc-200">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="Comparar antes e depois"
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />

          <span className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-emerald-950/85 text-white text-xs font-medium pointer-events-none">
            Projeto Recuperado + Solar
          </span>
          <span className="absolute top-4 right-4 px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs font-medium pointer-events-none">
            Estado Atual (1937)
          </span>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-zinc-100">
          <div>
            <p className="text-sm font-semibold text-zinc-900">
              {activeRender.title}
            </p>
            <p className="text-xs text-zinc-600 mt-0.5">{activeRender.notes}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              handleDownloadSingleRender(activeRender.afterUrl, activeRender.filename)
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            Descarregar Foto Nova
          </button>
        </div>
      </div>

      {/* 16 Restored Architectural Photos Grid with Selection & Download Controls */}
      <div className="mb-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-semibold text-zinc-900">
              Fotos Novas · Todas as Divisões, Anexos &amp; Exteriores Refeitos ({ARCHITECTURE_RENDERS.length} Vistas)
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Validado pelas fotos e pelo vídeo completo: alvenaria rebocada (zero pedra), Suíte c/ Closet, 2 WCs, escada exterior, adega e Garagem Anexo 1
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setSelectedRenderIds(new Set(ARCHITECTURE_RENDERS.map((r) => r.id)))
              }
              className="px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap"
            >
              Todas ({ARCHITECTURE_RENDERS.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedRenderIds(new Set())}
              className="px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap"
            >
              Limpar
            </button>
            <button
              type="button"
              disabled={rendersZipBusy || selectedRenderIds.size === 0}
              onClick={handleDownloadNewPhotosZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Package className="w-3.5 h-3.5" />
              {rendersZipBusy
                ? 'A gerar ZIP...'
                : `Descarregar ZIP Fotos Novas (${selectedRenderIds.size})`}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-zinc-100 rounded-xl w-fit mb-6">
          {(
            [
              ['all', `Todas (${ARCHITECTURE_RENDERS.length})`],
              ['Exterior', 'Exteriores & Aéreo (3)'],
              ['Interior', 'Divisões Interiores (9)'],
              ['Anexos', 'Anexos, Adega & Garagem (4)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setViewFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                viewFilter === key
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRenders.map((render) => {
            const isChecked = selectedRenderIds.has(render.id);
            return (
              <article
                key={render.id}
                className="group bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-zinc-100 overflow-hidden">
                  <img
                    src={render.afterUrl}
                    alt={render.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxRender(render)}
                    aria-label={`Ampliar ${render.title}`}
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs font-medium">
                      <Expand className="w-3.5 h-3.5" />
                      Ampliar
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleRenderSelect(render.id);
                    }}
                    aria-label={
                      isChecked
                        ? `Remover ${render.title} do ZIP`
                        : `Incluir ${render.title} no ZIP`
                    }
                    className={`absolute top-3 left-3 w-7 h-7 rounded-lg flex items-center justify-center transition-colors border ${
                      isChecked
                        ? 'bg-emerald-900 border-emerald-900 text-white'
                        : 'bg-white/90 border-zinc-300 text-zinc-600 hover:bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {render.title}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1.5">
                      <span>{render.viewpoint}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{render.roomLabel}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(render.id);
                        document
                          .getElementById('render-select')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="px-2 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-50 rounded-md transition-colors"
                    >
                      Antes/Depois
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadSingleRender(render.afterUrl, render.filename)
                      }
                      aria-label={`Descarregar ${render.filename}`}
                      title={`Descarregar ${render.filename}`}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-950 bg-zinc-100 hover:bg-zinc-200 rounded-md transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Guardar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Architectural Floor Plans & Aerial Zoning Blueprint */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 md:p-8 mb-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-zinc-100">
          <div>
            <h3 className="text-xl font-semibold text-zinc-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-900" />
              Plantas de Arquitetura, Rede Solar &amp; Cisterna Pluvial
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Distribuição proposta para família de 4 pessoas com zona técnica solar, cisterna de 15 000 L e rega do pomar
            </p>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-zinc-100 rounded-xl w-fit">
            {(
              [
                ['implantacao', 'Implantação Aérea'],
                ['piso0', 'Piso 0 · Rés do Chão'],
                ['piso1', 'Piso 1 · 1.º Andar'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPlanTab(key)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  planTab === key
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 bg-[#f7f5f0] border border-zinc-200 rounded-xl p-4 md:p-6">
            {planTab === 'piso0' && (
              <svg
                viewBox="0 0 800 420"
                className="w-full h-auto"
                role="img"
                aria-label="Planta esquemática do Rés do Chão validada"
              >
                <rect x="20" y="20" width="760" height="380" fill="#fcfbf8" stroke="#d4d4d8" strokeWidth="1" />
                <text x="40" y="48" fontSize="13" fontWeight="600" fill="#18181b">
                  PISO 0 · MORADIA EM L (54 m²) + ANEXO 1 GARAGEM (24 m²) + ANEXO 2 TÉCNICO (41 m²)
                </text>

                {/* Main House L-Shape Rear Wing */}
                <rect x="205" y="75" width="165" height="115" fill="#eef3ee" stroke="#14532d" strokeWidth="3" />
                <text x="287" y="128" textAnchor="middle" fontSize="12" fontWeight="600" fill="#14532d">
                  Cozinha + WC R/C (30)
                </text>
                <text x="287" y="146" textAnchor="middle" fontSize="10" fill="#52525b">
                  Fotos 07/08/30 · Lareira + Arco
                </text>

                {/* Main House Street Wing */}
                <rect x="45" y="190" width="160" height="125" fill="#eef3ee" stroke="#14532d" strokeWidth="3" />
                <text x="125" y="248" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#14532d">
                  Refeições Open Space
                </text>
                <text x="125" y="266" textAnchor="middle" fontSize="10" fill="#52525b">
                  24,5 m² total · Indução
                </text>

                <rect x="205" y="190" width="165" height="125" fill="#f8faf8" stroke="#14532d" strokeWidth="3" />
                <text x="287" y="245" textAnchor="middle" fontSize="12" fontWeight="600" fill="#18181b">
                  Divisão Livre c/ Vigas (31)
                </text>
                <text x="287" y="264" textAnchor="middle" fontSize="10" fill="#52525b">
                  16,0 m² + Escada Ext. (33)
                </text>

                {/* ANNEX 1: Garagem Fechada (independent annex on patio/EN356) */}
                <rect x="385" y="205" width="150" height="110" fill="#f4f1ea" stroke="#78716c" strokeWidth="2.5" strokeDasharray="6 3" />
                <text x="460" y="253" textAnchor="middle" fontSize="12" fontWeight="700" fill="#18181b">
                  ANEXO 1 · Garagem
                </text>
                <text x="460" y="272" textAnchor="middle" fontSize="10" fill="#0369a1">
                  Fotos 17/33 · 24 m² · Wallbox VE
                </text>

                {/* ANNEX 2: Adega + Technical/Laundry & Pergola */}
                <rect x="385" y="75" width="175" height="115" fill="#ebe5d8" stroke="#78716c" strokeWidth="2.5" />
                <text x="472" y="124" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#18181b">
                  ANEXO 2 · Adega &amp; Técnica
                </text>
                <text x="472" y="143" textAnchor="middle" fontSize="9.5" fill="#0c4a6e">
                  Fotos 14/15/32 · Bateria · AQS
                </text>

                <rect x="575" y="75" width="175" height="155" fill="#e7efe5" stroke="#14532d" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x="662" y="135" textAnchor="middle" fontSize="12" fontWeight="600" fill="#14532d">
                  Pátio &amp; Pérgola Sul
                </text>
                <text x="662" y="155" textAnchor="middle" fontSize="9.5" fill="#0369a1">
                  Foto 16 · Cisterna 15 000 L sob pátio
                </text>

                <line x1="45" y1="345" x2="750" y2="345" stroke="#71717a" strokeWidth="2" />
                <text x="397" y="370" textAnchor="middle" fontSize="11" fontWeight="500" fill="#52525b">
                  FRENTE DE ESTRADA EN356, N.º 123 (3 Portas Casa + Portão Anexo Garagem)
                </text>
              </svg>
            )}

            {planTab === 'piso1' && (
              <svg
                viewBox="0 0 800 420"
                className="w-full h-auto"
                role="img"
                aria-label="Planta esquemática do 1.º Andar validada"
              >
                <rect x="20" y="20" width="760" height="380" fill="#fcfbf8" stroke="#d4d4d8" strokeWidth="1" />
                <text x="40" y="48" fontSize="13" fontWeight="600" fill="#18181b">
                  PISO 1 · SUÍTE PRINCIPAL C/ CLOSET &amp; DIVISÕES ORIGINAIS (54 m²)
                </text>

                {/* L-Shape Piso 1 */}
                <rect x="75" y="195" width="215" height="145" fill="#eef3ee" stroke="#14532d" strokeWidth="3" />
                <text x="182" y="262" textAnchor="middle" fontSize="13" fontWeight="600" fill="#14532d">
                  Sala de Estar (Foto 05)
                </text>
                <text x="182" y="282" textAnchor="middle" fontSize="10" fill="#52525b">
                  2 Janelas EN356 · Soalho Pinho
                </text>

                <rect x="290" y="195" width="160" height="145" fill="#f8faf8" stroke="#14532d" strokeWidth="3" />
                <text x="370" y="262" textAnchor="middle" fontSize="12" fontWeight="600" fill="#18181b">
                  Entrada &amp; Corredor
                </text>
                <text x="370" y="282" textAnchor="middle" fontSize="10" fill="#52525b">
                  Fotos 04 &amp; 06 · Porta Verde
                </text>

                <rect x="450" y="195" width="220" height="145" fill="#eef3ee" stroke="#14532d" strokeWidth="3" />
                <text x="560" y="262" textAnchor="middle" fontSize="13" fontWeight="600" fill="#14532d">
                  Quarto 3 (Janela Larga)
                </text>
                <text x="560" y="282" textAnchor="middle" fontSize="10" fill="#52525b">
                  10,0 m² · Frente EN356
                </text>

                {/* Rear L wing Master Suite Wing: WC Suite (13) + Closet (09) + Suite Principal (10/11) + Quarto 2 (12) */}
                <rect x="330" y="75" width="130" height="120" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />
                <text x="395" y="132" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#78350f">
                  Closet Suíte (09)
                </text>
                <text x="395" y="150" textAnchor="middle" fontSize="9.5" fill="#92400e">
                  Walk-in Carvalho · 6,5 m²
                </text>

                <rect x="460" y="75" width="145" height="120" fill="#dcfce7" stroke="#14532d" strokeWidth="2.5" />
                <text x="532" y="132" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">
                  Suíte Principal (10/11)
                </text>
                <text x="532" y="150" textAnchor="middle" fontSize="9.5" fill="#166534">
                  Quarto Casal · 12,5 m²
                </text>

                <rect x="605" y="75" width="120" height="120" fill="#eef3ee" stroke="#14532d" strokeWidth="2.5" />
                <text x="665" y="132" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#14532d">
                  Quarto 2 (12)
                </text>
                <text x="665" y="150" textAnchor="middle" fontSize="9.5" fill="#52525b">
                  Janela Verde
                </text>

                <rect x="200" y="75" width="130" height="120" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
                <text x="265" y="132" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0c4a6e">
                  WC da Suíte (13)
                </text>
                <text x="265" y="150" textAnchor="middle" fontSize="9.5" fill="#0369a1">
                  Privativo · Rede Pluvial
                </text>
              </svg>
            )}

            {planTab === 'implantacao' && (
              <svg
                viewBox="0 0 800 400"
                className="w-full h-auto"
                role="img"
                aria-label="Planta de implantação aérea real interpolada 27 por 59 metros"
              >
                <rect x="20" y="20" width="760" height="360" fill="#eef2ea" stroke="#d4d4d8" strokeWidth="1" />
                <text x="40" y="46" fontSize="12.5" fontWeight="600" fill="#18181b">
                  IMPLANTAÇÃO REAL INTERPOLADA (27 × 59 m · ~1 593 m²) · MORADIA EM L + ANEXOS
                </text>

                {/* Narrow Real Plot Polygon (27m frontage x 59m depth) */}
                <polygon
                  points="190,322 205,60 580,60 605,322"
                  fill="#e4ecd9"
                  stroke="#14532d"
                  strokeWidth="2.5"
                  strokeDasharray="8 5"
                />

                {/* Internal N-S dividing wall observed in photo 03 */}
                <line x1="455" y1="60" x2="455" y2="195" stroke="#52525b" strokeWidth="1.5" strokeDasharray="4 3" />

                {/* Orchard West + 6 Raised beds NE */}
                <text x="330" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill="#14532d">
                  POMAR &amp; HORTA (~1 150 m²)
                </text>
                <circle cx="255" cy="122" r="16" fill="#8fa882" />
                <circle cx="320" cy="132" r="18" fill="#a3b899" />
                <circle cx="385" cy="115" r="15" fill="#8fa882" />
                <rect x="470" y="92" width="44" height="15" rx="2" fill="#8b6f47" />
                <rect x="522" y="92" width="44" height="15" rx="2" fill="#8b6f47" />
                <rect x="470" y="114" width="44" height="15" rx="2" fill="#8b6f47" />
                <rect x="522" y="114" width="44" height="15" rx="2" fill="#8b6f47" />
                <rect x="470" y="136" width="44" height="15" rx="2" fill="#8b6f47" />
                <rect x="522" y="136" width="44" height="15" rx="2" fill="#8b6f47" />

                {/* Underground Cistern */}
                <rect x="358" y="176" width="88" height="44" rx="4" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" strokeDasharray="4 3" />
                <text x="402" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0c4a6e">
                  Cisterna
                </text>
                <text x="402" y="210" textAnchor="middle" fontSize="8.5" fill="#0369a1">
                  15 000 L
                </text>

                {/* Compact Pergola next to Annex 2 + Open East Grass Strip */}
                <rect x="358" y="226" width="82" height="50" fill="#f4f1ea" stroke="#78716c" strokeWidth="1.5" />
                <text x="399" y="254" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#27272a">
                  Pérgola (16)
                </text>

                <rect x="455" y="176" width="132" height="138" fill="#dbe7d0" stroke="#84a975" strokeWidth="1" strokeDasharray="3 3" />
                <text x="521" y="242" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#14532d">
                  Relvado Nascente
                </text>
                <text x="521" y="256" textAnchor="middle" fontSize="8.5" fill="#3f3f46">
                  ~12,6m c/ Portão (02)
                </text>

                {/* Annex 2 north of L-House rear wing */}
                <rect x="276" y="176" width="74" height="62" fill="#e7e2d8" stroke="#52525b" strokeWidth="2" />
                <text x="313" y="205" textAnchor="middle" fontSize="9" fontWeight="600" fill="#18181b">
                  Anexo 2
                </text>
                <text x="313" y="218" textAnchor="middle" fontSize="8" fill="#52525b">
                  41 m² Técnica
                </text>

                {/* Main House L-Shape (polygon) */}
                <polygon
                  points="198,320 350,320 350,242 276,242 276,278 198,278"
                  fill="#c26a4a"
                  stroke="#18181b"
                  strokeWidth="2"
                />
                <rect x="284" y="248" width="58" height="34" fill="#0f172a" rx="1" />
                <text x="274" y="305" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#ffffff">
                  Moradia L (108 m²)
                </text>

                {/* ANNEX 1: Garagem Fechada */}
                <rect x="358" y="280" width="84" height="40" fill="#78716c" stroke="#18181b" strokeWidth="2" />
                <rect x="368" y="284" width="64" height="12" fill="#0f172a" rx="1" />
                <text x="400" y="311" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#ffffff">
                  Garagem 24 m²
                </text>

                {/* Rainwater pipe line */}
                <path d="M350,248 L358,198" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="3 2" />
                <path d="M446,198 L492,198 L492,155" stroke="#0284c7" strokeWidth="2" fill="none" />

                {/* EN356 Road */}
                <rect x="40" y="335" width="720" height="28" fill="#52525b" rx="4" />
                <text x="400" y="353" textAnchor="middle" fontSize="11" fontWeight="600" fill="#ffffff">
                  ESTRADA EN356 · Nº 123 (FRENTE REAL ~27,00 m)
                </text>

                {/* North Compass */}
                <g transform="translate(715, 90)">
                  <circle cx="0" cy="0" r="22" fill="#ffffff" stroke="#d4d4d8" />
                  <path d="M0,-14 L5,4 L0,0 L-5,4 Z" fill="#14532d" />
                  <text x="0" y="16" textAnchor="middle" fontSize="9" fontWeight="700" fill="#18181b">
                    N
                  </text>
                </g>
              </svg>
            )}
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
              <Compass className="w-4 h-4 text-emerald-900" />
              <span>Coberturas a Sul/Poente · Captação Integral 140 m²</span>
            </div>

            {planTab === 'implantacao' && (
              <div className="space-y-3 text-sm text-zinc-700">
                <h4 className="font-semibold text-zinc-900">
                  Ciclo Fechado de Energia &amp; Água no Lote
                </h4>
                <p className="leading-relaxed">
                  Os telhados da moradia, garagem e anexos somam ~140 m² orientados para captação pluvial para a cisterna subterrânea de 15 000 L, alimentando a rega gota-a-gota dos canteiros e pomar e as lavagens/autoclismos da casa.
                </p>
                <p className="leading-relaxed">
                  Os 14 módulos fotovoltaicos (6,4 kWp) abastecem o inversor híbrido e a bateria LFP de 15 kWh instalada na zona técnica do anexo.
                </p>
              </div>
            )}

            {planTab === 'piso0' && (
              <div className="space-y-3 text-sm text-zinc-700">
                <h4 className="font-semibold text-zinc-900">
                  Rés do Chão (L) + Escada Ext. + Anexo 1 Garagem &amp; Anexo 2
                </h4>
                <p className="leading-relaxed">
                  Moradia em L com cozinha elétrica e sala em open space (arco e lareira das fotos 07/08), divisão ampla com vigas de madeira (foto 31) e WC social do R/C com rede dupla pluvial (foto 30), além da escada exterior lateral de acesso ao 1.º piso (foto 33).
                </p>
                <p className="leading-relaxed">
                  Contígua à direita, a Garagem Fechada atua como Anexo 1 autónomo (24 m² com Wallbox solar), enquanto o Anexo 2 e adega posterior com saída direta para o pomar (fotos 14/15/32) alojam bateria 15 kWh, inversor 6 kW, AQS 270 L e lavandaria.
                </p>
              </div>
            )}

            {planTab === 'piso1' && (
              <div className="space-y-3 text-sm text-zinc-700">
                <h4 className="font-semibold text-zinc-900">
                  1.º Andar — Suíte Principal c/ Closet + 2 Quartos
                </h4>
                <p className="leading-relaxed">
                  A partir da Sala de Entrada com alpendre da escada exterior (foto 04) distribuem-se as duas portas verdes: à direita o Quarto 2 (foto 12) e ao centro o corredor (foto 06) para o Closet Walk-in (foto 09), Suíte Principal (fotos 10/11) e WC privativo (foto 13).
                </p>
                <p className="leading-relaxed">
                  Na frente da EN356 mantêm-se a Sala de Estar de 2+1 janelas (foto 05) e o Quarto 3 com janela horizontal ampla sobre a estrada.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cost Estimate & Payback / Renovation Timeline */}
      <div id="orcamento" className="space-y-10">
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-zinc-100">
            <div>
              <p className="text-xs font-medium text-emerald-900 mb-1">
                Estimativa Financeira &amp; Amortização
              </p>
              <h3 className="text-2xl font-semibold text-zinc-900">
                Orçamento de Recuperação, Autossuficiência &amp; Retorno
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Valores estimados de mercado para o Centro de Portugal (Alvaiázere) em alvenaria rebocada (sem obra de pedra)
              </p>
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-zinc-100 rounded-xl w-fit">
              {(Object.keys(TIER_CONFIG) as BudgetTier[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setBudgetTier(tier)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    budgetTier === tier
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {TIER_CONFIG[tier].label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Modifiers + KPI Cards */}
          <div className="py-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#fafaf8] border border-zinc-200 rounded-xl px-4 py-3">
              <p className="text-xs text-zinc-700">{budgetSummary.cfg.subtitle}</p>
              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyIncentives}
                    onChange={(e) => setApplyIncentives(e.target.checked)}
                    className="accent-emerald-900 w-4 h-4 rounded"
                  />
                  Apoios / IVA 6% Solar (-{formatEuro(budgetSummary.incentiveDiscount)})
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeEvCharging}
                    onChange={(e) => setIncludeEvCharging(e.target.checked)}
                    className="accent-emerald-900 w-4 h-4 rounded"
                  />
                  Carro Elétrico carregado em casa (+650 €/ano poupança)
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-zinc-200 rounded-xl p-4 bg-white">
                <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <Euro className="w-3.5 h-3.5 text-emerald-900" />
                  Custo Estimado de Obra (Total)
                </p>
                <p className="font-mono-tabular text-2xl font-semibold text-zinc-900 mt-1.5">
                  {formatEuro(budgetSummary.totalRenoMid)}
                </p>
                <p className="font-mono-tabular text-[11px] text-zinc-500 mt-1">
                  Intervalo: {formatEuro(budgetSummary.totalRenoMin)} – {formatEuro(budgetSummary.totalRenoMax)}
                </p>
              </div>

              <div className="border border-zinc-200 rounded-xl p-4 bg-white">
                <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <BatteryCharging className="w-3.5 h-3.5 text-emerald-900" />
                  Solar + Águas (Líquido)
                </p>
                <p className="font-mono-tabular text-2xl font-semibold text-emerald-900 mt-1.5">
                  {formatEuro(budgetSummary.selfSuffNet)}
                </p>
                <p className="font-mono-tabular text-[11px] text-zinc-500 mt-1">
                  Autonomia: {budgetSummary.cfg.autonomyElectric} luz · {budgetSummary.cfg.autonomyWater} água
                </p>
              </div>

              <div className="border border-zinc-200 rounded-xl p-4 bg-white">
                <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-900" />
                  Tempo de Obra da Recuperação
                </p>
                <p className="font-mono-tabular text-2xl font-semibold text-zinc-900 mt-1.5">
                  {budgetSummary.cfg.durationMonths}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Inclui projeto, obra civil, solar e cisterna
                </p>
              </div>

              <div className="border border-zinc-200 rounded-xl p-4 bg-emerald-950 text-white">
                <p className="text-xs text-emerald-200">
                  Retorno Sistemas Solar &amp; Águas
                </p>
                <p className="font-mono-tabular text-2xl font-semibold mt-1.5">
                  ~{budgetSummary.paybackYears.toFixed(1).replace('.', ',')} anos
                </p>
                <p className="font-mono-tabular text-[11px] text-emerald-200/90 mt-1">
                  Poupança ~{formatEuro(budgetSummary.annualSavings)}/ano · Casa + Obra: {formatEuro(budgetSummary.globalMid)}
                </p>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="overflow-x-auto border border-zinc-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase tracking-wider text-zinc-500">
                    <th className="py-3 px-4 font-semibold">Rubrica</th>
                    <th className="py-3 px-4 font-semibold">Categoria</th>
                    <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">
                      Estimativa (Mín – Máx)
                    </th>
                    <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">
                      Valor Médio
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {budgetSummary.items.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/70">
                      <td className="py-3 px-4">
                        <p className="font-medium text-zinc-900">{item.title}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">{item.detail}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-zinc-600">
                        {item.categoryLabel}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-zinc-600 whitespace-nowrap">
                        {formatEuro(item.estMin)} – {formatEuro(item.estMax)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-zinc-900 whitespace-nowrap">
                        {formatEuro(item.estMid)}
                      </td>
                    </tr>
                  ))}
                  {applyIncentives && (
                    <tr className="bg-emerald-50/50">
                      <td className="py-3 px-4 font-medium text-emerald-900" colSpan={2}>
                        Dedução estimada · Apoios Eficiência Energética / IVA 6% Solar
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-emerald-900 whitespace-nowrap">
                        —
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-900 whitespace-nowrap">
                        -{formatEuro(budgetSummary.incentiveDiscount)}
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-zinc-900 text-white text-xs">
                    <td className="py-3.5 px-4 font-semibold" colSpan={2}>
                      Total Estimado de Reabilitação + Autossuficiência (Exclui compra de 130 000 €)
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-300 whitespace-nowrap">
                      {formatEuro(budgetSummary.totalRenoMin)} – {formatEuro(budgetSummary.totalRenoMax)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold whitespace-nowrap">
                      {formatEuro(budgetSummary.totalRenoMid)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Construction Timeline */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 md:p-8">
          <div className="mb-6">
            <p className="text-xs font-medium text-emerald-900 mb-1">
              Cronograma de Execução
            </p>
            <h3 className="text-2xl font-semibold text-zinc-900">
              Tempo de Recuperação da Vivenda — 4 Fases (~7 a 9 Meses)
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Sequência recomendada desde o projeto técnico até à entrada da família com autonomia solar e hídrica operacional
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {TIMELINE_PHASES.map((step) => (
              <div
                key={step.phase}
                className="border border-zinc-200 rounded-xl p-5 bg-[#fafaf8] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-900">
                      {step.phase} · {step.months}
                    </span>
                    <span className="font-mono-tabular text-zinc-500">
                      {step.durationWeeks}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-zinc-900">
                    {step.title}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-zinc-600 list-disc pl-4">
                    {step.tasks.map((t) => (
                      <li key={t} className="leading-relaxed">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {lightboxRender && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col justify-between p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxRender.title}
        >
          <div className="flex items-center justify-between gap-4 text-white">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{lightboxRender.title}</p>
              <p className="text-xs text-zinc-400 mt-0.5">
                {lightboxRender.viewpoint} · {lightboxRender.roomLabel}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleDownloadSingleRender(
                    lightboxRender.afterUrl,
                    lightboxRender.filename,
                  )
                }
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Descarregar Foto Nova
              </button>
              <button
                type="button"
                onClick={() => setLightboxRender(null)}
                aria-label="Fechar"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center my-4 min-h-0">
            <img
              src={lightboxRender.afterUrl}
              alt={lightboxRender.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </section>
  );
}
