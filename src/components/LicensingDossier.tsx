import { useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  Check,
  ClipboardCheck,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Package,
  Ruler,
} from 'lucide-react';
import {
  ARCH_MEMORIA_SECTIONS,
  CONTRACTOR_RFQ_EMAIL,
  LICENSING_CHECKLIST,
  MQL_ITEMS,
  SPECIALTIES_MEMORIA_SECTIONS,
} from '../data/licensingData';
import { PROPERTY_INFO } from '../data/propertyData';
import { CadDrawingId, generateCadDxf } from '../utils/dxfGenerator';

type DossierTab = 'memorias' | 'desenhos' | 'mql' | 'checklist';
type DrawingId =
  | 'implantacao'
  | 'piso0'
  | 'piso1'
  | 'alcado'
  | 'eletrica_solar'
  | 'hidraulica_aguas'
  | 'termica_estabilidade';

const DRAWING_TABS: { id: DrawingId; code: string; label: string; scale: string }[] = [
  { id: 'implantacao', code: 'DES. 01', label: 'Implantação 27×59m', scale: '1:200' },
  { id: 'piso0', code: 'DES. 02', label: 'Piso 0 + Anexos', scale: '1:100' },
  { id: 'piso1', code: 'DES. 03', label: 'Piso 1 · Suíte', scale: '1:100' },
  { id: 'alcado', code: 'DES. 04', label: 'Alçado & Corte', scale: '1:100' },
  { id: 'eletrica_solar', code: 'DES. 05', label: 'Esp. Elétrica & Solar', scale: '1:100' },
  { id: 'hidraulica_aguas', code: 'DES. 06', label: 'Esp. Águas & Esgotos', scale: '1:100' },
  { id: 'termica_estabilidade', code: 'DES. 07', label: 'Esp. Térmica & Estrut.', scale: '1:100' },
];

function buildMemoriaText(mode: 'all' | 'arch' | 'spec'): string {
  const header = [
    '====================================================================',
    'PROJETO DE ARQUITETURA E ESPECIALIDADES — QUINTA DA FETEIRA',
    `Localização: ${PROPERTY_INFO.address} (GPS: ${PROPERTY_INFO.coordinates})`,
    'Tipo: Moradia T3 (1937) em Alvenaria Rebocada (Sem Pedra) + Anexos',
    'Programa: Habitação para Família de 4 com Autossuficiência Solar e Hídrica',
    '====================================================================',
    '',
  ];

  const archLines = [
    'PARTE I — MEMÓRIA DESCRITIVA E JUSTIFICATIVA DE ARQUITETURA (RJUE)',
    '',
    ...ARCH_MEMORIA_SECTIONS.flatMap((s) => [s.heading, ...s.body, '']),
  ];

  const specLines = [
    'PARTE II — MEMÓRIA DESCRITIVA DAS ESPECIALIDADES & AUTOSSUFICIÊNCIA',
    '',
    ...SPECIALTIES_MEMORIA_SECTIONS.flatMap((s) => [s.heading, ...s.body, '']),
  ];

  if (mode === 'arch') return [...header, ...archLines].join('\n');
  if (mode === 'spec') return [...header, ...specLines].join('\n');
  return [...header, ...archLines, ...specLines].join('\n');
}

function buildMqlCsv(): string {
  const bom = '\uFEFF';
  const rows = [
    [
      'Código',
      'Capítulo',
      'Descrição Técnica do Artigo',
      'Un.',
      'Qtd. Estimada',
      'Preço Unit. (€ s/ IVA)',
      'Total Artigo (€ s/ IVA)',
      'Notas Técnicas / Referência',
    ],
    ...MQL_ITEMS.map((item) => [
      item.code,
      item.chapter,
      item.description,
      item.unit,
      String(item.quantity).replace('.', ','),
      '',
      '',
      item.notes,
    ]),
  ];
  return (
    bom +
    rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(';'),
      )
      .join('\n')
  );
}

function downloadBlob(content: BlobPart, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function LicensingDossier({ customContact }: { customContact: string }) {
  const [activeTab, setActiveTab] = useState<DossierTab>('memorias');
  const [drawingTab, setDrawingTab] = useState<DrawingId>('piso0');
  const [checkedDocs, setCheckedDocs] = useState<Set<string>>(() => new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState<boolean>(false);

  const svgRefs = {
    implantacao: useRef<SVGSVGElement | null>(null),
    piso0: useRef<SVGSVGElement | null>(null),
    piso1: useRef<SVGSVGElement | null>(null),
    alcado: useRef<SVGSVGElement | null>(null),
    eletrica_solar: useRef<SVGSVGElement | null>(null),
    hidraulica_aguas: useRef<SVGSVGElement | null>(null),
    termica_estabilidade: useRef<SVGSVGElement | null>(null),
  };

  const mqlChapters = useMemo(() => {
    const grouped = new Map<string, typeof MQL_ITEMS>();
    for (const item of MQL_ITEMS) {
      const list = grouped.get(item.chapter) ?? [];
      list.push(item);
      grouped.set(item.chapter, list);
    }
    return Array.from(grouped.entries());
  }, []);

  const rfqText = useMemo(() => {
    if (!customContact.trim()) return CONTRACTOR_RFQ_EMAIL;
    return CONTRACTOR_RFQ_EMAIL.replace(
      '[Seu Telefone / Email]',
      customContact.trim(),
    );
  }, [customContact]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDownloadDxf = (id: CadDrawingId) => {
    const dxfContent = generateCadDxf(id);
    const nameMap: Record<CadDrawingId, string> = {
      implantacao: 'feteira_01_implantacao_1_200.dxf',
      piso0: 'feteira_02_piso0_1_100.dxf',
      piso1: 'feteira_03_piso1_1_100.dxf',
      alcado: 'feteira_04_alcado_corte_1_100.dxf',
      eletrica_solar: 'feteira_05_esp_eletrica_solar_1_100.dxf',
      hidraulica_aguas: 'feteira_06_esp_hidraulica_aguas_1_100.dxf',
      termica_estabilidade: 'feteira_07_esp_termica_estabilidade_1_100.dxf',
      completo: 'feteira_COMPLETO_arquitetura_e_especialidades_CAD.dxf',
    };
    downloadBlob(dxfContent, nameMap[id], 'application/dxf;charset=utf-8');
  };

  const handleDownloadSvg = (id: DrawingId) => {
    const svgEl = svgRefs[id].current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(svgEl)}`;
    downloadBlob(
      source,
      `feteira_${id}.svg`,
      'image/svg+xml;charset=utf-8',
    );
  };

  const handleDownloadCompleteZip = async () => {
    if (zipBusy) return;
    setZipBusy(true);
    try {
      const zip = new JSZip();
      const root = zip.folder('dossie-licenciamento-orcamentos-feteira');
      if (root) {
        root.file(
          '01_Memoria_Descritiva_Arquitetura_RJUE.txt',
          buildMemoriaText('arch'),
        );
        root.file(
          '02_Memoria_Descritiva_Especialidades_Solar_Aguas.txt',
          buildMemoriaText('spec'),
        );
        root.file(
          '03_Mapa_Quantidades_Orcamentos_Empreiteiros.csv',
          buildMqlCsv(),
        );
        root.file('04_Pedido_Orcamento_Email_Empreiteiros.txt', rfqText);

        const checklistTxt = [
          'CHECKLIST DE DOCUMENTAÇÃO — CM ALVAIÁZERE & PEDIDOS DE ORÇAMENTO',
          `Imóvel: ${PROPERTY_INFO.address} (${PROPERTY_INFO.coordinates})`,
          '',
          ...LICENSING_CHECKLIST.map(
            (c) =>
              `[${checkedDocs.has(c.id) ? 'x' : ' '}] ${c.groupLabel} — ${c.title}\n    ${c.detail} (Uso: ${c.mandatoryFor})`,
          ),
        ].join('\n\n');
        root.file('05_Checklist_Licenciamento_CM_Alvaiazere.txt', checklistTxt);

        // Include printable Word-ready HTML dossier (opens cleanly in Word / Browser -> Save PDF)
        const htmlDossier = `<!doctype html>
<html lang="pt">
<head>
<meta charset="utf-8" />
<title>Dossiê Licenciamento e Orçamentos — Quinta da Feteira (EN356 123)</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #18181b; max-width: 960px; margin: 32px auto; padding: 0 24px; line-height: 1.5; }
  h1 { font-size: 22px; border-bottom: 2px solid #14532d; padding-bottom: 8px; }
  h2 { font-size: 16px; color: #14532d; margin-top: 28px; border-bottom: 1px solid #e4e4e7; padding-bottom: 4px; }
  h3 { font-size: 13px; margin-top: 16px; }
  p, li { font-size: 12px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11px; }
  th, td { border: 1px solid #d4d4d8; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f4f4f5; }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
  <h1>Dossiê Técnico de Reabilitação, Licenciamento e Orçamentos</h1>
  <p><strong>Imóvel:</strong> ${PROPERTY_INFO.address} · GPS ${PROPERTY_INFO.coordinates} · Ano 1937 · 108 m² habitação + 65 m² anexos/garagem · Lote 1 600 m² · Alvenaria rebocada (zero pedra).</p>
  <h2>Parte I — Memória Descritiva de Arquitetura (RJUE)</h2>
  ${ARCH_MEMORIA_SECTIONS.map((s) => `<h3>${s.heading}</h3>${s.body.map((b) => `<p>${b}</p>`).join('')}`).join('')}
  <h2>Parte II — Especialidades, Solar (6,4 kWp + 15 kWh) &amp; Águas Pluviais (15 000 L)</h2>
  ${SPECIALTIES_MEMORIA_SECTIONS.map((s) => `<h3>${s.heading}</h3>${s.body.map((b) => `<p>${b}</p>`).join('')}`).join('')}
  <h2>Parte III — Mapa de Quantidades para Pedidos de Orçamento</h2>
  <table>
    <thead><tr><th>Código</th><th>Descrição Técnica</th><th>Un.</th><th>Qtd.</th><th>P. Unit (€)</th><th>Total (€)</th></tr></thead>
    <tbody>
      ${MQL_ITEMS.map((m) => `<tr><td>${m.code}</td><td><strong>${m.chapter}</strong><br/>${m.description}</td><td>${m.unit}</td><td>${m.quantity}</td><td></td><td></td></tr>`).join('')}
    </tbody>
  </table>
</body>
</html>`;
        root.file('00_Dossie_Imprimivel_PDF_ou_Word.html', htmlDossier);

        // Add all mounted SVG drawings
        const drawingsFolder = root.folder('06_Pecas_Desenhadas_SVG');
        if (drawingsFolder) {
          const serializer = new XMLSerializer();
          (Object.keys(svgRefs) as DrawingId[]).forEach((k) => {
            const el = svgRefs[k].current;
            if (el) {
              drawingsFolder.file(
                `feteira_${k}.svg`,
                `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(el)}`,
              );
            }
          });
        }

        // Add all 8 AutoCAD DXF CAD drawings (Arquitetura + Especialidades)
        const cadFolder = root.folder('07_Plantas_CAD_DXF');
        if (cadFolder) {
          cadFolder.file(
            '00_COMPLETO_Arquitetura_Especialidades_ModelSpace.dxf',
            generateCadDxf('completo'),
          );
          cadFolder.file(
            '01_Implantacao_27x59m_1_200.dxf',
            generateCadDxf('implantacao'),
          );
          cadFolder.file('02_Piso0_1_100.dxf', generateCadDxf('piso0'));
          cadFolder.file('03_Piso1_1_100.dxf', generateCadDxf('piso1'));
          cadFolder.file('04_Alcado_Corte_1_100.dxf', generateCadDxf('alcado'));
          cadFolder.file(
            '05_Especialidade_Eletrica_Solar_VE_1_100.dxf',
            generateCadDxf('eletrica_solar'),
          );
          cadFolder.file(
            '06_Especialidade_Hidraulica_Pluviais_Esgotos_1_100.dxf',
            generateCadDxf('hidraulica_aguas'),
          );
          cadFolder.file(
            '07_Especialidade_Termica_AVAC_Estabilidade_1_100.dxf',
            generateCadDxf('termica_estabilidade'),
          );
        }
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(
        blob,
        'dossie-licenciamento-orcamentos-feteira.zip',
        'application/zip',
      );
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <section id="licenciamento" className="py-16 border-t border-zinc-200">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium text-emerald-900 tracking-wide mb-2">
            02. Dossiê Técnico para Licenciamento &amp; Orçamentos
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Memórias Descritivas, Peças Desenhadas &amp; Mapa de Quantidades
          </h2>
          <p className="text-sm text-zinc-600 mt-2 max-w-3xl">
            Documentação técnica estruturada segundo o RJUE / Simplex Urbanístico (DL 10/2024) para entregar ao seu arquiteto/CM Alvaiázere e enviar diretamente aos empreiteiros para orçamentação comparável.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleDownloadDxf('completo')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Ruler className="w-4 h-4 text-emerald-800" />
            Plantas CAD (.DXF)
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                buildMqlCsv(),
                'mapa-quantidades-orcamentos-feteira.csv',
                'text/csv;charset=utf-8',
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-800" />
            Mapa Orçamentos (.CSV)
          </button>
          <button
            type="button"
            disabled={zipBusy}
            onClick={handleDownloadCompleteZip}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Package className="w-4 h-4" />
            {zipBusy ? 'A preparar dossiê...' : 'Dossiê Completo (.ZIP)'}
          </button>
        </div>
      </div>

      {/* Main Dossier Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-zinc-100 rounded-xl w-fit mb-8">
        {(
          [
            ['memorias', 'Memórias Descritivas', FileText],
            ['desenhos', 'Peças Desenhadas (Plantas, Alçado & Corte)', Ruler],
            ['mql', 'Mapa de Quantidades (26 Artigos)', FileSpreadsheet],
            ['checklist', 'Checklist CM Alvaiázere & Empreiteiros', ClipboardCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === id
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: MEMÓRIAS DESCRITIVAS */}
      {activeTab === 'memorias' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-2xl p-6 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-zinc-100">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">
                    Memória Descritiva de Arquitetura (RJUE)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Enquadramento legal, programa familiar T3 e alvenaria rebocada
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(buildMemoriaText('arch'), 'arch')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                  >
                    {copiedKey === 'arch' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === 'arch' ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        buildMemoriaText('arch'),
                        '01_Memoria_Descritiva_Arquitetura_Feteira.txt',
                        'text/plain;charset=utf-8',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    .TXT
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                {ARCH_MEMORIA_SECTIONS.map((sec) => (
                  <div key={sec.heading} className="space-y-1.5">
                    <h4 className="text-sm font-semibold text-emerald-950">
                      {sec.heading}
                    </h4>
                    {sec.body.map((line, i) => (
                      <p
                        key={i}
                        className="text-xs leading-relaxed text-zinc-700"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-2xl p-6 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-zinc-100">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">
                    Memória de Especialidades (Solar, AQS &amp; Águas Pluviais)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Dimensionamento UPAC 6,4 kWp, bateria 15 kWh e cisterna 15 000 L
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(buildMemoriaText('spec'), 'spec')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                  >
                    {copiedKey === 'spec' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === 'spec' ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        buildMemoriaText('spec'),
                        '02_Memoria_Especialidades_Solar_Aguas_Feteira.txt',
                        'text/plain;charset=utf-8',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    .TXT
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                {SPECIALTIES_MEMORIA_SECTIONS.map((sec) => (
                  <div key={sec.heading} className="space-y-1.5">
                    <h4 className="text-sm font-semibold text-emerald-950">
                      {sec.heading}
                    </h4>
                    {sec.body.map((line, i) => (
                      <p
                        key={i}
                        className="text-xs leading-relaxed text-zinc-700"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PEÇAS DESENHADAS TÉCNICAS COTADAS */}
      <div className={activeTab === 'desenhos' ? 'block' : 'hidden'}>
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-100">
            <div>
              <h3 className="text-xl font-semibold text-zinc-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-900" />
                Peças Desenhadas CAD (.DXF) &amp; Vetorial (.SVG)
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Compatível com AutoCAD, BricsCAD, ArchiCAD, LibreCAD e QCAD em metros reais (1 unidade = 1 m) com layers separados (Paredes, Vãos, Cotas, Solar e Pluviais)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1 p-1 bg-zinc-100 rounded-xl">
                {DRAWING_TABS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDrawingTab(d.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      drawingTab === d.id
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {d.code} · {d.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleDownloadDxf(drawingTab)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                CAD (.DXF)
              </button>
              <button
                type="button"
                onClick={() => handleDownloadDxf('completo')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                CAD Completo
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSvg(drawingTab)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                .SVG
              </button>
            </div>
          </div>

          {/* All 4 SVGs stay mounted in DOM (hidden when inactive) so ZIP export always captures all 4 */}
          <div className="bg-[#fcfbf8] border border-zinc-300 rounded-xl p-4 overflow-x-auto">
            {/* DES. 01 IMPLANTAÇÃO */}
            <svg
              ref={svgRefs.implantacao}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'implantacao' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 01 · PLANTA DE IMPLANTAÇÃO VALIDADA (ESCALA REF. 1:200) — QUINTA DA FETEIRA
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                Moradia em L (108 m²) + Anexo 1 Garagem Fechada (24 m²) + Anexo 2 Técnica/Lavandaria (41 m²) | Lote 1 600 m²
              </text>
              <text x="970" y="542" textAnchor="end" fontSize="12" fontWeight="700" fill="#14532d" fontFamily="monospace">
                GPS: 39.802180, -8.371668
              </text>

              <polygon points="220,420 235,45 735,45 765,420" fill="#f7faf5" stroke="#14532d" strokeWidth="2.5" strokeDasharray="10 5" />
              <line x1="235" y1="30" x2="735" y2="30" stroke="#71717a" strokeWidth="1" />
              <text x="485" y="24" textAnchor="middle" fontSize="11" fill="#3f3f46" fontFamily="monospace">~ 27,00 m Frente/Largura Média Interpolada</text>
              <line x1="185" y1="45" x2="185" y2="420" stroke="#71717a" strokeWidth="1" />
              <text x="176" y="232" textAnchor="middle" fontSize="11" fill="#3f3f46" fontFamily="monospace" transform="rotate(-90 176 232)">~ 59,00 m Profundidade (~1 593 m²)</text>

              {/* Existing Internal N-S Garden Wall */}
              <line x1="575" y1="45" x2="575" y2="235" stroke="#52525b" strokeWidth="2" strokeDasharray="5 3" />
              <text x="566" y="138" textAnchor="middle" fontSize="9.5" fill="#52525b" fontFamily="Arial" transform="rotate(-90 566 138)">Muro Divisório Interior</text>

              <text x="395" y="75" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d" fontFamily="Arial">
                POMAR &amp; HORTA (~1 150 m²)
              </text>
              <rect x="595" y="95" width="52" height="20" fill="#d6c5a9" stroke="#785e3a" strokeWidth="1.2" />
              <rect x="658" y="95" width="52" height="20" fill="#d6c5a9" stroke="#785e3a" strokeWidth="1.2" />
              <rect x="595" y="122" width="52" height="20" fill="#d6c5a9" stroke="#785e3a" strokeWidth="1.2" />
              <rect x="658" y="122" width="52" height="20" fill="#d6c5a9" stroke="#785e3a" strokeWidth="1.2" />
              <rect x="595" y="149" width="52" height="20" fill="#d6c5a9" stroke="#785e3a" strokeWidth="1.2" />
              <rect x="658" y="149" width="52" height="20" fill="#d6c5a9" stroke="#785e3a" strokeWidth="1.2" />
              <text x="652" y="185" textAnchor="middle" fontSize="9.5" fill="#52525b" fontFamily="Arial">6 Canteiros (Rega Pluvial)</text>

              <circle cx="300" cy="130" r="22" fill="#d9e7d2" stroke="#14532d" strokeWidth="1.2" />
              <circle cx="385" cy="120" r="25" fill="#d9e7d2" stroke="#14532d" strokeWidth="1.2" />
              <circle cx="465" cy="145" r="21" fill="#d9e7d2" stroke="#14532d" strokeWidth="1.2" />
              <text x="385" y="180" textAnchor="middle" fontSize="10" fill="#14532d" fontFamily="Arial">Olival &amp; Citrinos</text>

              {/* Underground Cistern */}
              <rect x="435" y="218" width="115" height="58" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" strokeDasharray="5 3" />
              <text x="492" y="244" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0c4a6e" fontFamily="Arial">CISTERNA 15 000 L</text>
              <text x="492" y="261" textAnchor="middle" fontSize="9.5" fill="#0369a1" fontFamily="monospace">Filtro Vórtice</text>

              {/* Compact Pergola next to Annex 2 + Open East Grass Strip */}
              <rect x="435" y="284" width="95" height="72" fill="#f4f1ea" stroke="#78716c" strokeWidth="1.5" />
              <text x="482" y="317" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181b" fontFamily="Arial">PÉRGOLA (16)</text>
              <text x="482" y="334" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">Junto Anexo 2</text>

              <rect x="575" y="218" width="165" height="190" fill="#ecf3e6" stroke="#84a975" strokeWidth="1" strokeDasharray="4 4" />
              <text x="657" y="310" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#14532d" fontFamily="Arial">FAIXA RELVADO NASCENTE</text>
              <text x="657" y="328" textAnchor="middle" fontSize="9" fill="#3f3f46" fontFamily="monospace">~12,60 m frente c/ Portão (02)</text>

              {/* Annex 2 directly north of L-House rear wing */}
              <rect x="330" y="220" width="95" height="82" fill="#e7e5e4" stroke="#18181b" strokeWidth="2" />
              <text x="377" y="256" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181b" fontFamily="Arial">ANEXO 2 (41 m²)</text>
              <text x="377" y="274" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="Arial">Adega + Técnica</text>

              {/* Main House L-Shape (9.60 x 4.25m + rear 4.20 x 5.20m) */}
              <polygon
                points="232,420 422,420 422,308 330,308 330,358 232,358"
                fill="#f4f1ea"
                stroke="#18181b"
                strokeWidth="2.5"
              />
              <rect x="342" y="316" width="66" height="44" fill="#0f172a" />
              <text x="310" y="395" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181b" fontFamily="Arial">MORADIA L (108 m²)</text>
              <text x="310" y="411" textAnchor="middle" fontSize="9" fill="#14532d" fontFamily="monospace">Solar Próprio 6,4 kWp</text>

              {/* ANNEX 1: Garagem Fechada */}
              <rect x="435" y="362" width="110" height="58" fill="#e7e5e4" stroke="#18181b" strokeWidth="2" strokeDasharray="6 3" />
              <rect x="448" y="368" width="84" height="16" fill="#0f172a" />
              <text x="490" y="399" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#18181b" fontFamily="Arial">ANEXO 1 GARAGEM</text>
              <text x="490" y="413" textAnchor="middle" fontSize="8.5" fill="#52525b" fontFamily="monospace">24 m² · 4 Módulos + VE</text>

              <path d="M422,315 L435,250" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="4 2" />
              <path d="M550,245 L620,245 L620,170" stroke="#0284c7" strokeWidth="2" fill="none" />

              <rect x="60" y="438" width="880" height="44" fill="#3f3f46" />
              <line x1="60" y1="460" x2="940" y2="460" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="16 12" />
              <text x="500" y="465" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff" fontFamily="Arial">
                ESTRADA NACIONAL EN356 · N.º 123 (~27,00 m DE FRENTE REAL)
              </text>

              <rect x="770" y="218" width="205" height="190" fill="#fafafa" stroke="#d4d4d8" strokeWidth="1" />
              <text x="782" y="242" fontSize="10.5" fontWeight="700" fill="#18181b" fontFamily="Arial">QUADRO DE ÁREAS REAIS</text>
              <text x="782" y="264" fontSize="9.5" fill="#3f3f46" fontFamily="monospace">Lote: 27×59m (1 593 m²)</text>
              <text x="782" y="284" fontSize="9.5" fill="#3f3f46" fontFamily="monospace">Moradia L:    108,0 m²</text>
              <text x="782" y="304" fontSize="9.5" fill="#3f3f46" fontFamily="monospace">Anexo 1 Gar.:  24,0 m²</text>
              <text x="782" y="324" fontSize="9.5" fill="#3f3f46" fontFamily="monospace">Anexo 2 Téc.:  41,0 m²</text>
              <text x="782" y="344" fontSize="9.5" fill="#0369a1" fontFamily="monospace">Coberturas:  ~140,0 m²</text>
              <text x="782" y="364" fontSize="9.5" fill="#14532d" fontFamily="monospace">Solar UPAC:   6,4 kWp</text>
              <text x="782" y="384" fontSize="9.5" fill="#14532d" fontFamily="monospace">Cisterna:    15 000 L</text>

              <g transform="translate(925, 85)">
                <circle cx="0" cy="0" r="24" fill="#ffffff" stroke="#18181b" strokeWidth="1.5" />
                <path d="M0,-16 L6,4 L0,0 L-6,4 Z" fill="#14532d" />
                <text x="0" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181b">N</text>
              </g>
            </svg>

            {/* DES. 02 PISO 0 */}
            <svg
              ref={svgRefs.piso0}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'piso0' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 02 · PLANTA PISO 0 — MORADIA EM L (54 m²) + ANEXO 1 GARAGEM (24 m²) + ANEXO 2 (41 m²)
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                Validado s/ Fotos 01, 03, 07, 08, 14, 15, 16, 17 | Garagem Fechada assinalada como Anexo 1 | Alvenaria Rebocada (Zero Pedra)
              </text>

              <line x1="50" y1="68" x2="430" y2="68" stroke="#71717a" strokeWidth="1" />
              <text x="240" y="60" textAnchor="middle" fontSize="11" fill="#18181b" fontFamily="monospace">9,60 m Frente Moradia L</text>
              <line x1="445" y1="68" x2="635" y2="68" stroke="#71717a" strokeWidth="1" />
              <text x="540" y="60" textAnchor="middle" fontSize="11" fill="#18181b" fontFamily="monospace">4,80 m Anexo Garagem</text>
              <line x1="660" y1="68" x2="940" y2="68" stroke="#71717a" strokeWidth="1" />
              <text x="800" y="60" textAnchor="middle" fontSize="11" fill="#18181b" fontFamily="monospace">Pátio &amp; Faixa Nascente (~12,60 m)</text>

              {/* Rear Wing Kitchen + WC */}
              <rect x="235" y="85" width="195" height="135" fill="#f2f7f2" stroke="#18181b" strokeWidth="4" />
              <text x="332" y="142" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#14532d" fontFamily="Arial">
                COZINHA + WC R/C (30)
              </text>
              <text x="332" y="162" textAnchor="middle" fontSize="10" fill="#3f3f46" fontFamily="monospace">
                Fotos 07/08/30 · Lareira + Arco
              </text>

              {/* Street Wing Open Space Dining + Free Room */}
              <rect x="50" y="220" width="185" height="165" fill="#f2f7f2" stroke="#18181b" strokeWidth="4" />
              <text x="142" y="295" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#14532d" fontFamily="Arial">
                SALA REFEIÇÕES OPEN SPACE
              </text>
              <text x="142" y="315" textAnchor="middle" fontSize="10.5" fill="#52525b" fontFamily="monospace">
                24,50 m² c/ Cozinha · Indução
              </text>

              <rect x="235" y="220" width="195" height="165" fill="#fafafa" stroke="#18181b" strokeWidth="4" />
              <text x="332" y="295" textAnchor="middle" fontSize="12" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DIVISÃO LIVRE VIGAS (31)
              </text>
              <text x="332" y="315" textAnchor="middle" fontSize="10" fill="#52525b" fontFamily="monospace">
                16,00 m² + Escada Ext. (33)
              </text>

              {/* ANNEX 1: Garagem Fechada */}
              <rect x="445" y="215" width="190" height="170" fill="#f4f1ea" stroke="#18181b" strokeWidth="3" strokeDasharray="8 4" />
              <text x="540" y="288" textAnchor="middle" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                ANEXO 1 · GARAGEM FECHADA
              </text>
              <text x="540" y="308" textAnchor="middle" fontSize="10" fill="#52525b" fontFamily="monospace">
                Fotos 17/33 · 24,0 m² · Pátio
              </text>
              <text x="540" y="328" textAnchor="middle" fontSize="10" fill="#14532d" fontFamily="Arial">
                Portão Verde + Wallbox Solar VE
              </text>

              {/* ANNEX 2: Adega + Technical + Laundry */}
              <rect x="445" y="85" width="215" height="120" fill="#ebe5d8" stroke="#18181b" strokeWidth="3" />
              <text x="552" y="132" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#18181b" fontFamily="Arial">
                ANEXO 2 · ADEGA &amp; TÉCNICA (32)
              </text>
              <text x="552" y="152" textAnchor="middle" fontSize="9.5" fill="#0c4a6e" fontFamily="monospace">
                Saída Pomar · Inversor 6kW · 15kWh
              </text>
              <text x="552" y="170" textAnchor="middle" fontSize="9.5" fill="#3f3f46" fontFamily="Arial">
                Bomba Calor AQS 270L · Filtro Pluvial
              </text>

              {/* Pergola & Cistern */}
              <rect x="675" y="85" width="265" height="225" fill="#e7efe5" stroke="#14532d" strokeWidth="2" strokeDasharray="6 4" />
              <text x="807" y="160" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#14532d" fontFamily="Arial">
                PÁTIO &amp; PÉRGOLA SUL (Foto 16)
              </text>
              <rect x="720" y="195" width="175" height="65" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
              <text x="807" y="232" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0c4a6e" fontFamily="monospace">
                CISTERNA 15 000 L
              </text>

              <line x1="28" y1="85" x2="28" y2="385" stroke="#71717a" strokeWidth="1" />
              <text x="22" y="235" textAnchor="middle" fontSize="11" fill="#18181b" fontFamily="monospace" transform="rotate(-90 22 235)">8,60 m Corpo L</text>

              <line x1="50" y1="425" x2="940" y2="425" stroke="#52525b" strokeWidth="2" />
              <text x="495" y="452" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#3f3f46" fontFamily="Arial">
                PASSEIO &amp; ESTRADA EN356, N.º 123 (3 Portas Casa + Portão Anexo 1 Garagem)
              </text>
            </svg>

            {/* DES. 03 PISO 1 */}
            <svg
              ref={svgRefs.piso1}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'piso1' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 03 · PLANTA DO PISO 1 — SUÍTE PRINCIPAL C/ CLOSET &amp; DIVISÕES (54,00 m² · 1:100)
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                Fotos 04–13 | Suíte Principal (Quarto + Closet Walk-in + WC Suíte) + 2 Quartos + Sala 2 Janelas + Entrada/Corredor
              </text>

              <line x1="110" y1="62" x2="880" y2="62" stroke="#71717a" strokeWidth="1" />
              <text x="495" y="54" textAnchor="middle" fontSize="11.5" fill="#18181b" fontFamily="monospace">9,60 m Frente EN356 × 9,45 m Lote em L (54,0 m²)</text>

              {/* Rear Wing L: WC Suite (13), Closet Suite (09), Suite Principal (10/11), Quarto 2 (12) */}
              <rect x="330" y="85" width="160" height="165" fill="#e0f2fe" stroke="#18181b" strokeWidth="3.5" />
              <text x="410" y="160" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0c4a6e" fontFamily="Arial">WC DA SUÍTE (13)</text>
              <text x="410" y="182" textAnchor="middle" fontSize="10.5" fill="#0369a1" fontFamily="monospace">5,0 m² · Privativo + Pluvial</text>

              <rect x="490" y="85" width="130" height="165" fill="#fef3c7" stroke="#18181b" strokeWidth="3" />
              <text x="555" y="160" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#78350f" fontFamily="Arial">CLOSET SUÍTE (09)</text>
              <text x="555" y="182" textAnchor="middle" fontSize="10" fill="#92400e" fontFamily="monospace">Walk-in · 6,5 m²</text>

              <rect x="620" y="85" width="140" height="165" fill="#dcfce7" stroke="#18181b" strokeWidth="3.5" />
              <text x="690" y="160" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d" fontFamily="Arial">SUÍTE PRINCIPAL</text>
              <text x="690" y="182" textAnchor="middle" fontSize="10" fill="#166534" fontFamily="monospace">(10/11) · 12,5 m²</text>

              <rect x="760" y="85" width="120" height="165" fill="#f2f7f2" stroke="#18181b" strokeWidth="3.5" />
              <text x="820" y="160" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d" fontFamily="Arial">QUARTO 2 (12)</text>
              <text x="820" y="182" textAnchor="middle" fontSize="10" fill="#52525b" fontFamily="monospace">10,0 m² · Janela Verde</text>

              {/* Street Front Wing */}
              <rect x="110" y="250" width="265" height="180" fill="#f2f7f2" stroke="#18181b" strokeWidth="3.5" />
              <text x="242" y="335" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#14532d" fontFamily="Arial">SALA DE ESTAR (Foto 05)</text>
              <text x="242" y="358" textAnchor="middle" fontSize="11" fill="#52525b" fontFamily="monospace">13,50 m² · 2 Janelas EN356</text>

              <rect x="375" y="250" width="215" height="180" fill="#fafafa" stroke="#18181b" strokeWidth="3" />
              <text x="482" y="335" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#18181b" fontFamily="Arial">ENTRADA &amp; CORREDOR</text>
              <text x="482" y="358" textAnchor="middle" fontSize="10.5" fill="#52525b" fontFamily="monospace">Fotos 04 &amp; 06 · Porta Verde</text>

              <rect x="590" y="250" width="290" height="180" fill="#f2f7f2" stroke="#18181b" strokeWidth="3.5" />
              <text x="735" y="335" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#14532d" fontFamily="Arial">QUARTO 3 (Janela Larga)</text>
              <text x="735" y="358" textAnchor="middle" fontSize="11" fill="#52525b" fontFamily="monospace">10,00 m² · Frente EN356</text>

              <text x="495" y="472" textAnchor="middle" fontSize="11" fill="#52525b" fontFamily="Arial">
                Ala traseira configurada como Suíte Principal completa (Quarto 10/11 + Closet Walk-in 09 + WC Privativo 13).
              </text>
            </svg>

            {/* DES. 04 ALÇADO & CORTE */}
            <svg
              ref={svgRefs.alcado}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'alcado' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 04 · ALÇADO EN356 (MORADIA + ANEXO 1 GARAGEM) &amp; CORTE A-A’ (1:100)
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                Fiel à Foto 01: 3 Portas R/C, 2 Janelas Verticais + 1 Janela Horizontal Piso 1, Anexo Garagem Contíguo à Direita
              </text>

              <text x="295" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d" fontFamily="Arial">
                ALÇADO PRINCIPAL EN356 (VALIDADO PELA FOTO 01)
              </text>

              <line x1="40" y1="430" x2="560" y2="430" stroke="#18181b" strokeWidth="2.5" />

              {/* Main 2-story house */}
              <rect x="75" y="170" width="300" height="260" fill="#f7f5f0" stroke="#18181b" strokeWidth="2" />
              <polygon points="65,170 225,100 385,170" fill="#c26a4a" stroke="#18181b" strokeWidth="2" />
              <rect x="100" y="125" width="245" height="28" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
              <text x="225" y="90" textAnchor="middle" fontSize="10" fill="#0f172a" fontFamily="monospace">Painéis Solares Coplanares (6,4 kWp c/ Garagem)</text>

              <line x1="65" y1="173" x2="385" y2="173" stroke="#3d4a35" strokeWidth="4" />
              <line x1="78" y1="173" x2="78" y2="430" stroke="#3d4a35" strokeWidth="3" />

              {/* Windows P1 matching Photo 01: 2 narrow left + 1 wide horizontal right */}
              <rect x="110" y="210" width="36" height="54" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />
              <rect x="195" y="210" width="36" height="54" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />
              <rect x="275" y="212" width="70" height="46" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />

              {/* 3 Doors R/C + small canopy right */}
              <rect x="108" y="335" width="42" height="95" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />
              <rect x="193" y="335" width="42" height="95" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />
              <rect x="278" y="335" width="42" height="95" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />
              <line x1="270" y1="322" x2="375" y2="322" stroke="#c26a4a" strokeWidth="5" />

              {/* Garage Annex right */}
              <rect x="375" y="295" width="155" height="135" fill="#f7f5f0" stroke="#18181b" strokeWidth="2" />
              <polygon points="375,295 452,262 538,295" fill="#c26a4a" stroke="#18181b" strokeWidth="2" />
              <rect x="395" y="274" width="110" height="14" fill="#0f172a" />
              <rect x="408" y="325" width="90" height="105" fill="#3d4a35" stroke="#18181b" strokeWidth="1.5" />
              <text x="452" y="452" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181b" fontFamily="Arial">ANEXO 1 · Garagem</text>

              <line x1="48" y1="100" x2="48" y2="430" stroke="#71717a" strokeWidth="1" />
              <text x="42" y="265" textAnchor="middle" fontSize="10.5" fill="#18181b" fontFamily="monospace" transform="rotate(-90 42 265)">+7,50 m Cumeeira</text>

              {/* Cross-Section */}
              <text x="770" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d" fontFamily="Arial">
                CORTE ESQUEMÁTICO A-A’ (ISOLAMENTO + CISTERNA)
              </text>
              <line x1="590" y1="430" x2="965" y2="430" stroke="#18181b" strokeWidth="2.5" />
              <rect x="615" y="170" width="165" height="260" fill="#ffffff" stroke="#18181b" strokeWidth="3" />
              <polygon points="605,170 697,105 790,170" fill="#f4f1ea" stroke="#18181b" strokeWidth="2.5" />
              <line x1="612" y1="170" x2="612" y2="430" stroke="#eab308" strokeWidth="3" />
              <line x1="608" y1="168" x2="697" y2="102" stroke="#eab308" strokeWidth="3" />
              <rect x="615" y="295" width="165" height="14" fill="#d4d4d8" stroke="#18181b" strokeWidth="1.5" />
              <text x="697" y="240" textAnchor="middle" fontSize="11" fontWeight="600" fill="#18181b" fontFamily="Arial">PISO 1 (h = 2,60 m)</text>
              <text x="697" y="370" textAnchor="middle" fontSize="11" fontWeight="600" fill="#18181b" fontFamily="Arial">PISO 0 (h = 2,65 m)</text>

              <rect x="815" y="438" width="125" height="58" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
              <text x="877" y="465" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0c4a6e" fontFamily="Arial">CISTERNA 15 000 L</text>
              <text x="877" y="481" textAnchor="middle" fontSize="9" fill="#0369a1" fontFamily="monospace">Sob Pátio Pavimentado</text>
              <path d="M790,170 L815,170 L815,438" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 2" fill="none" />
            </svg>

            {/* DES. 05 ESPECIALIDADE ELÉTRICA, SOLAR 6,4 kWp, BATERIA 15 kWh & VE */}
            <svg
              ref={svgRefs.eletrica_solar}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'eletrica_solar' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 05 · ESPECIALIDADE ELÉTRICA, UPAC SOLAR (6,4 kWp), BATERIA 15 kWh &amp; WALLBOX VE (1:100)
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                2 Strings DC (10 mód. Moradia + 4 mód. Garagem) → Inversor Híbrido 6 kW + Bateria 15 kWh (Anexo 2) → QGBT + Backup + VE 7,4 kW
              </text>

              {/* House & Annex Base */}
              <polygon points="60,440 370,440 370,220 220,220 220,310 60,310" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
              <rect x="395" y="340" width="165" height="100" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
              <rect x="220" y="70" width="170" height="130" fill="#f0fdf4" stroke="#14532d" strokeWidth="2.5" />

              {/* 10 PV Panels House + 4 PV Panels Garage */}
              <rect x="240" y="238" width="110" height="58" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="295" y="264" textAnchor="middle" fontSize="10" fontWeight="700" fill="#38bdf8" fontFamily="monospace">STRING 1</text>
              <text x="295" y="280" textAnchor="middle" fontSize="9.5" fill="#ffffff" fontFamily="monospace">10×455Wp (4,55 kWp)</text>

              <rect x="415" y="358" width="125" height="44" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="477" y="378" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#38bdf8" fontFamily="monospace">STRING 2 · GARAGEM</text>
              <text x="477" y="393" textAnchor="middle" fontSize="9" fill="#ffffff" fontFamily="monospace">4×455Wp (1,82 kWp)</text>

              {/* DC Cables to Annex 2 Inverter */}
              <path d="M295,238 L295,180" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="6 3" fill="none" />
              <path d="M477,358 L477,135 L390,135" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="6 3" fill="none" />

              {/* Hybrid Inverter + 15kWh LFP */}
              <rect x="235" y="88" width="140" height="84" fill="#14532d" rx="4" />
              <text x="305" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff" fontFamily="Arial">INVERSOR HÍBRIDO 6 kW</text>
              <text x="305" y="138" textAnchor="middle" fontSize="10" fill="#bbf7d0" fontFamily="monospace">BATERIA LFP 15,0 kWh</text>
              <text x="305" y="156" textAnchor="middle" fontSize="9" fill="#d1fae5" fontFamily="Arial">Anexo 2 · Saída Backup</text>

              {/* AC Feed to QGBT in House Entry */}
              <rect x="245" y="345" width="95" height="42" fill="#dc2626" rx="3" />
              <text x="292" y="365" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff" fontFamily="Arial">QGBT + ITED</text>
              <text x="292" y="379" textAnchor="middle" fontSize="9" fill="#fee2e2" fontFamily="monospace">Dif. 30mA + SCIE</text>
              <path d="M255,172 L255,345" stroke="#dc2626" strokeWidth="2.8" fill="none" />

              {/* Sub-circuits: Induction, Wallbox VE, AQS, Lighting */}
              <path d="M245,366 L140,366" stroke="#dc2626" strokeWidth="2.2" fill="none" />
              <circle cx="122" cy="366" r="18" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
              <text x="122" y="370" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">32A</text>
              <text x="122" y="400" textAnchor="middle" fontSize="10" fontWeight="600" fill="#18181b">Cozinha Indução 7,2 kW</text>

              <path d="M340,366 L510,418" stroke="#dc2626" strokeWidth="2.2" fill="none" />
              <rect x="485" y="410" width="68" height="24" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" rx="3" />
              <text x="519" y="426" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">VE 7,4 kW</text>

              {/* Single-Line Diagram Right Panel */}
              <rect x="595" y="45" width="365" height="430" fill="#fafafa" stroke="#d4d4d8" strokeWidth="1.5" rx="6" />
              <text x="777" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="#18181b" fontFamily="Arial">
                ESQUEMA UNIFILAR ELÉTRICO &amp; UPAC
              </text>
              {[
                { y: 100, bg: '#0f172a', fg: '#ffffff', t: '14 × 455 Wp Módulos (6,37 kWp · 2 Strings MPPT)' },
                { y: 158, bg: '#e0f2fe', fg: '#0c4a6e', t: 'Caixa Proteções DC (Seccionador + DPS Tipo I+II)' },
                { y: 216, bg: '#14532d', fg: '#ffffff', t: 'Inversor Híbrido 6,0 kW + Bateria LFP 15,0 kWh' },
                { y: 274, bg: '#fee2e2', fg: '#991b1b', t: 'QGBT R/C · Corte Geral SCIE + Contador Bidirecional' },
                { y: 332, bg: '#ffffff', fg: '#18181b', t: 'C1 LED (10A) · C2 Tomadas (16A) · C3 ITED Fibra' },
                { y: 390, bg: '#ffffff', fg: '#18181b', t: 'C4 Indução 32A · C5 AQS 270L · C6 Wallbox VE 32A' },
              ].map((b, i) => (
                <g key={b.t}>
                  {i > 0 && <line x1="777" y1={b.y - 16} x2="777" y2={b.y} stroke="#52525b" strokeWidth="2" />}
                  <rect x="618" y={b.y} width="318" height="42" rx="4" fill={b.bg} stroke="#cbd5e1" strokeWidth="1.2" />
                  <text x="777" y={b.y + 25} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={b.fg} fontFamily="Arial">
                    {b.t}
                  </text>
                </g>
              ))}
            </svg>

            {/* DES. 06 ESPECIALIDADE HIDRÁULICA: ÁGUAS FRIA/QUENTE, PLUVIAIS 15 000 L & ESGOTOS */}
            <svg
              ref={svgRefs.hidraulica_aguas}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'hidraulica_aguas' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 06 · ESPECIALIDADE HIDRÁULICA: REDE DUPLA PLUVIAL (15 000 L), AQS 270 L &amp; ESGOTOS (1:100)
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                Captação ~140 m² → Filtro Vórtice/First-Flush → Cisterna 15 000 L → Hidropressor AA/AB → WCs, Lavandaria &amp; Rega + Coletor DN110
              </text>

              {/* Building shells */}
              <polygon points="60,415 350,415 350,210 215,210 215,300 60,300" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
              <rect x="375" y="325" width="145" height="90" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
              <rect x="215" y="75" width="150" height="120" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />

              {/* Rainwater catchment gutters (blue) */}
              <polygon points="56,419 354,419 354,206 211,206 211,296 56,296" fill="none" stroke="#0284c7" strokeWidth="3.5" />
              <rect x="371" y="321" width="153" height="98" fill="none" stroke="#0284c7" strokeWidth="3" />

              {/* Underground Cistern */}
              <rect x="405" y="135" width="145" height="75" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" rx="5" />
              <text x="477" y="168" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0c4a6e" fontFamily="Arial">CISTERNA 15 000 L</text>
              <text x="477" y="186" textAnchor="middle" fontSize="9.5" fill="#0369a1" fontFamily="monospace">First-Flush + Vórtice Inox</text>

              {/* Collector Pipes -> Cistern -> Irrigation & Hydropressor */}
              <path d="M354,225 L405,172" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="5 3" fill="none" />
              <path d="M520,321 L520,210" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="5 3" fill="none" />
              <path d="M477,135 L477,65" stroke="#0284c7" strokeWidth="2.8" fill="none" />
              <text x="477" y="54" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">REGA HORTA &amp; POMAR</text>

              {/* Hydropressor + AQS 270L in Annex 2 */}
              <rect x="230" y="92" width="120" height="44" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.5" rx="3" />
              <text x="290" y="112" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0c4a6e">HIDROPRESSOR AA/AB</text>
              <text x="290" y="127" textAnchor="middle" fontSize="8.5" fill="#0369a1">Rede Dupla Pluvial (Rox/Az)</text>
              <line x1="405" y1="158" x2="350" y2="114" stroke="#0284c7" strokeWidth="2.2" />

              <rect x="230" y="144" width="120" height="38" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.5" rx="3" />
              <text x="290" y="167" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9a3412">BOMBA CALOR AQS 270 L</text>
              <path d="M290,182 L290,260 L235,260" stroke="#ea580c" strokeWidth="2.2" fill="none" />
              <path d="M290,136 L290,242 L235,242" stroke="#7c3aed" strokeWidth="2" strokeDasharray="4 2" fill="none" />

              {/* Domestic Wastewater Sewage Separative DN110 (Magenta) */}
              <path d="M235,225 L362,225 L362,455 L90,455" stroke="#c026d3" strokeWidth="3" strokeDasharray="8 4" fill="none" />
              <circle cx="362" cy="225" r="6" fill="#fae8ff" stroke="#c026d3" strokeWidth="2" />
              <circle cx="362" cy="455" r="6" fill="#fae8ff" stroke="#c026d3" strokeWidth="2" />
              <text x="225" y="476" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#a21caf">
                COLETOR ESGOTOS SEPARATIVO PVC Ø110 → RAMAL EN356
              </text>

              {/* Hydraulic Balance Legend */}
              <rect x="595" y="45" width="365" height="430" fill="#fafafa" stroke="#d4d4d8" strokeWidth="1.5" rx="6" />
              <text x="777" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="#18181b" fontFamily="Arial">
                BALANÇO HÍDRICO &amp; REDES SEPARATIVAS
              </text>
              {[
                { c: '#0284c7', t: 'Água Pluvial Bruta (Coberturas ~140 m²)', d: 'Caleiras lacadas + Pré-filtro First-Flush → 106 400 L/ano captáveis' },
                { c: '#7c3aed', t: 'Rede Dupla Não-Potável (EN 1717 AA/AB)', d: '2 Autoclismos (WC R/C + Suíte), Máquina Roupa & Lavagens pátio/garagem' },
                { c: '#ea580c', t: 'Água Quente Sanitária (AQS 270 L)', d: 'Bomba Calor SG-Ready ligada ao pico solar · ~200 L/dia a 55 °C' },
                { c: '#16a34a', t: 'Água Fria Potável (Rede Pública)', d: 'Cozinha, Lavatórios, Duches + Comutador automático de segurança' },
                { c: '#c026d3', t: 'Águas Residuais Domésticas (Ø90 / Ø110)', d: 'Separação total de pluviais · Caixa de gorduras na Cozinha + Caixas Visita' },
              ].map((item, i) => (
                <g key={item.t} transform={`translate(618, ${102 + i * 72})`}>
                  <rect x="0" y="0" width="14" height="14" rx="3" fill={item.c} />
                  <text x="24" y="12" fontSize="11" fontWeight="700" fill="#18181b" fontFamily="Arial">{item.t}</text>
                  <text x="24" y="32" fontSize="9.5" fill="#52525b" fontFamily="Arial">{item.d}</text>
                </g>
              ))}
            </svg>

            {/* DES. 07 ESPECIALIDADE TÉRMICA, AVAC A+++ & ESTABILIDADE */}
            <svg
              ref={svgRefs.termica_estabilidade}
              viewBox="0 0 1000 580"
              className={`w-full min-w-[700px] h-auto ${drawingTab === 'termica_estabilidade' ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="10" y="10" width="980" height="560" fill="#ffffff" stroke="#18181b" strokeWidth="2" />
              <line x1="10" y1="505" x2="990" y2="505" stroke="#18181b" strokeWidth="1.5" />
              <text x="26" y="530" fontSize="13" fontWeight="700" fill="#18181b" fontFamily="Arial">
                DES. 07 · ESPECIALIDADE TÉRMICA (ETICS/REH CLASSE A+), AVAC A+++ &amp; ESTABILIDADE ESTRUTURAL (1:100)
              </text>
              <text x="26" y="552" fontSize="11" fill="#52525b" fontFamily="Arial">
                Alvenaria Rebocada + ETICS 60 mm · Cobertura XPS 80 mm · Viga Reforço HEA 160 Open Space · Barrotes Madeira Tratados · 4× Multi-Split A+++
              </text>

              {/* Continuous ETICS 60mm jacket (Orange) around Structural Walls (Red) */}
              <polygon points="62,438 398,438 398,172 222,172 222,282 62,282" fill="#fffbeb" stroke="#ea580c" strokeWidth="6" />
              <polygon points="70,430 390,430 390,180 230,180 230,290 70,290" fill="#ffffff" stroke="#dc2626" strokeWidth="3.5" />

              {/* Timber joists R/C & Piso 1 */}
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <line key={idx} x1="82" y1={312 + idx * 18} x2="220" y2={312 + idx * 18} stroke="#dc2626" strokeWidth="1.8" strokeDasharray="4 2" />
              ))}
              <text x="150" y="362" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991b1b">BARROTES PINHO TRATADOS</text>

              {/* HEA 160 / Betão Armado Lintel */}
              <line x1="230" y1="290" x2="390" y2="290" stroke="#dc2626" strokeWidth="6" />
              <text x="310" y="278" textAnchor="middle" fontSize="10" fontWeight="700" fill="#dc2626">VIGA HEA 160 OPEN SPACE</text>

              {/* Multi-Split AVAC A+++ Outdoor Unit + 4 Indoor Splits */}
              <rect x="410" y="210" width="80" height="42" fill="#1e293b" rx="4" />
              <text x="450" y="229" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">U. EXTERIOR</text>
              <text x="450" y="243" textAnchor="middle" fontSize="8.5" fill="#38bdf8">INVERTER A+++</text>

              {[
                { x: 115, y: 298, t: 'Split Sala P1' },
                { x: 300, y: 398, t: 'Split R/C' },
                { x: 325, y: 205, t: 'Split Suíte' },
                { x: 245, y: 205, t: 'Split Q2' },
              ].map((u) => (
                <g key={u.t}>
                  <line x1="410" y1="231" x2={u.x + 25} y2={u.y + 8} stroke="#0284c7" strokeWidth="1.8" strokeDasharray="3 3" />
                  <rect x={u.x} y={u.y} width="54" height="16" rx="2" fill="#0284c7" />
                  <text x={u.x + 27} y={u.y + 27} textAnchor="middle" fontSize="9" fontWeight="600" fill="#0c4a6e">{u.t}</text>
                </g>
              ))}

              {/* Technical Thermal & Stability Matrix Right */}
              <rect x="535" y="45" width="425" height="430" fill="#fafafa" stroke="#d4d4d8" strokeWidth="1.5" rx="6" />
              <text x="747" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="#18181b" fontFamily="Arial">
                QUADRO TÉRMICO (SCE CLASSE A+) &amp; ESTABILIDADE
              </text>
              {[
                ['Paredes Exteriores (Zero Pedra)', 'Alvenaria rebocada + ETICS 60 mm · U = 0,34 W/m²K'],
                ['Cobertura Inclinada', 'Telha Lusa + Subtelha + XPS 80 mm · U = 0,27 W/m²K'],
                ['Pavimento R/C', 'Betonilha + XPS 40 mm + Microcimento/Cerâmico'],
                ['Caixilharia Verde-Oliveira', 'Corte Térmico + Vidro 4/16/4 Árgon · Ug = 1,1 W/m²K'],
                ['Climatização & Recuperador', 'Multi-Split Inverter A+++ (4 un.) + Recuperador Calor'],
                ['Estabilidade Estrutural', 'Lintel HEA 160 Open Space + Cinta Coroamento + Fungicida'],
              ].map(([k, v], i) => (
                <g key={k} transform={`translate(555, ${102 + i * 58})`}>
                  <text x="0" y="12" fontSize="10.5" fontWeight="700" fill={i === 5 ? '#991b1b' : '#14532d'} fontFamily="Arial">
                    {k}
                  </text>
                  <text x="0" y="30" fontSize="10" fill="#3f3f46" fontFamily="monospace">
                    {v}
                  </text>
                  <line x1="0" y1="42" x2="385" y2="42" stroke="#e4e4e7" strokeWidth="1" />
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* TAB 3: MAPA DE QUANTIDADES PARA PEDIR ORÇAMENTOS */}
      {activeTab === 'mql' && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-100">
            <div>
              <h3 className="text-xl font-semibold text-zinc-900">
                Mapa de Quantidades &amp; Trabalhos (MQL) para Empreiteiros
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                26 artigos medidos divididos em 10 capítulos (sem obra de pedra) — exporte em CSV para que vários empreiteiros preencham preços unitários comparáveis
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  buildMqlCsv(),
                  'mapa-quantidades-orcamentos-feteira.csv',
                  'text/csv;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Exportar Excel / CSV
            </button>
          </div>

          <div className="space-y-6">
            {mqlChapters.map(([chapter, items]) => (
              <div
                key={chapter}
                className="border border-zinc-200 rounded-xl overflow-hidden"
              >
                <div className="bg-zinc-50 px-4 py-3 border-b border-zinc-200">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-950">
                    {chapter}
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 text-[11px] text-zinc-500">
                        <th className="py-2.5 px-4 font-semibold w-20">Código</th>
                        <th className="py-2.5 px-4 font-semibold">Descrição Técnica do Trabalho</th>
                        <th className="py-2.5 px-4 font-semibold w-16 text-center">Un.</th>
                        <th className="py-2.5 px-4 font-semibold w-24 text-right">Qtd.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {items.map((item) => (
                        <tr key={item.code} className="hover:bg-zinc-50/70">
                          <td className="py-3 px-4 font-mono-tabular font-semibold text-zinc-700">
                            {item.code}
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-zinc-900 font-medium leading-relaxed">
                              {item.description}
                            </p>
                            <p className="text-[11px] text-zinc-500 mt-0.5">
                              Nota: {item.notes}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-center font-mono-tabular text-zinc-600">
                            {item.unit}
                          </td>
                          <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-zinc-900">
                            {item.quantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CHECKLIST CM ALVAIÁZERE & EMAIL PEDIDO ORÇAMENTO */}
      {activeTab === 'checklist' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 md:p-7 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-100">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900">
                  Lista de Documentos — CM Alvaiázere &amp; Obra
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Marque os documentos já reunidos antes de avançar para pedido formal
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-emerald-900">
                {checkedDocs.size} / {LICENSING_CHECKLIST.length} prontos
              </span>
            </div>

            <div className="space-y-3">
              {LICENSING_CHECKLIST.map((item) => {
                const done = checkedDocs.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
                    className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                      done
                        ? 'border-emerald-800 bg-emerald-50/40'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                        done
                          ? 'bg-emerald-900 border-emerald-900 text-white'
                          : 'bg-white border-zinc-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-emerald-900">
                        {item.groupLabel}
                      </p>
                      <p className="text-sm font-semibold text-zinc-900 mt-0.5">
                        {item.title}
                      </p>
                      <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Exigido para: {item.mandatoryFor}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-100">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900">
                  Email Tipo para Pedir Orçamentos
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Envie com o ficheiro CSV + ZIP em anexo a 3 empreiteiros
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(rfqText, 'rfq')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copiedKey === 'rfq' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedKey === 'rfq' ? 'Copiado' : 'Copiar Email'}
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-700 bg-zinc-50 border border-zinc-200/80 rounded-xl p-4">
              {rfqText}
            </pre>

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
              <strong>Nota Legal (Portugal / RJUE):</strong> Este dossiê inclui as peças base de projeto, memórias descritivas e mapa de quantidades para consulta de empreiteiros. Para submissão oficial na CM Alvaiázere (caso altere vãos exteriores, cobertura ou uso dos anexos), as peças devem ser validadas e subscritas com Termo de Responsabilidade por arquiteto e engenheiros inscritos nas respetivas Ordens Profissionais, acompanhadas do levantamento topográfico local.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
