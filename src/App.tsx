import { useState } from 'react';
import JSZip from 'jszip';
import { Download, Package, Play } from 'lucide-react';
import { ArchitectureProject } from './components/ArchitectureProject';
import { DescriptionPanel } from './components/DescriptionPanel';
import { FacebookVideoStudio } from './components/FacebookVideoStudio';
import { LicensingDossier } from './components/LicensingDossier';
import { PhotoGallery } from './components/PhotoGallery';
import {
  ARCHITECTURE_RENDERS,
  CLEAN_DESCRIPTION_PARAGRAPHS,
  FACEBOOK_POST_TEMPLATE,
  PROPERTY_COMPOSITION,
  PROPERTY_INFO,
  PROPERTY_PHOTOS,
} from './data/propertyData';

export default function App() {
  const [customContact, setCustomContact] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(PROPERTY_PHOTOS.map((p) => p.id)),
  );
  const [zipBusy, setZipBusy] = useState<boolean>(false);

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectGroup = (mode: 'all' | 'house' | 'none') => {
    if (mode === 'all') {
      setSelectedIds(new Set(PROPERTY_PHOTOS.map((p) => p.id)));
    } else if (mode === 'house') {
      setSelectedIds(
        new Set(
          PROPERTY_PHOTOS.filter((p) => p.category !== 'envolvente').map(
            (p) => p.id,
          ),
        ),
      );
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleDownloadZip = async (mode: 'selected' | 'all') => {
    if (zipBusy) return;
    if (mode === 'all' && !customContact.trim()) {
      const link = document.createElement('a');
      link.href = '/fotos-feteira-alvaiazere.zip';
      link.download = 'fotos-feteira-alvaiazere.zip';
      link.click();
      return;
    }

    const targets =
      mode === 'all'
        ? PROPERTY_PHOTOS
        : PROPERTY_PHOTOS.filter((p) => selectedIds.has(p.id));
    if (targets.length === 0) return;

    setZipBusy(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('fotos-quinta-feteira-alvaiazere');
      if (folder) {
        await Promise.all(
          targets.map(async (photo) => {
            const res = await fetch(photo.url);
            const blob = await res.blob();
            folder.file(photo.filename, blob);
          }),
        );

        const fbText = customContact.trim()
          ? `${FACEBOOK_POST_TEMPLATE}\n📞 Contacto: ${customContact.trim()}`
          : FACEBOOK_POST_TEMPLATE;

        const txtContent = [
          `${PROPERTY_INFO.title} — ${PROPERTY_INFO.subtitle}`,
          `Preço: ${PROPERTY_INFO.price}`,
          '',
          ...CLEAN_DESCRIPTION_PARAGRAPHS,
          '',
          'Composição do imóvel:',
          ...PROPERTY_COMPOSITION.map((item) => `- ${item}`),
          '',
          '================================================',
          'TEXTO PARA PUBLICAÇÃO NO FACEBOOK',
          '================================================',
          '',
          fbText,
          '',
        ].join('\n');

        folder.file('descricao_e_texto_facebook.txt', txtContent);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        targets.length === PROPERTY_PHOTOS.length
          ? 'fotos-feteira-alvaiazere.zip'
          : `fotos-feteira-selecao-${targets.length}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf8] text-zinc-900">
      <header className="sticky top-0 z-30 bg-[#fafaf8]/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#topo"
            className="font-display text-lg font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            Quinta da Feteira
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <a
              href="#arquitetura"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Arquitetura
            </a>
            <a
              href="#orcamento"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Orçamento
            </a>
            <a
              href="#licenciamento"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Licenciamento &amp; MQL
            </a>
            <a
              href="#video"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Vídeo
            </a>
            <a
              href="#galeria"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Fotos
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={zipBusy}
              onClick={() => handleDownloadZip('all')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Package className="w-3.5 h-3.5" />
              {zipBusy ? 'A gerar ZIP...' : 'Descarregar ZIP'}
            </button>
          </div>
        </div>
      </header>

      <main id="topo" className="max-w-7xl mx-auto px-6">
        <section className="py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-4 flex flex-wrap items-center gap-2">
                  <span>EN356, Nº 123</span>
                  <span aria-hidden="true">·</span>
                  <span>Feteira, Pussos São Pedro</span>
                  <span aria-hidden="true">·</span>
                  <span>Alvaiázere</span>
                </p>

                <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-zinc-900 leading-[1.1] text-balance">
                  Vivenda Autossuficiente &amp; Projeto de Recuperação
                </h1>

                <p className="text-base text-zinc-600 leading-relaxed mt-5 max-w-xl">
                  Projeto completo na EN356 nº 123 para família de 4 em alvenaria rebocada (sem pedra): painéis solares 6,4 kWp com bateria, recuperação de águas pluviais para rega e lavagens, orçamento detalhado, prazo de obra, vídeo HD e ZIPs limpos.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#licenciamento"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-emerald-900 rounded-xl hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4" />
                  Licenciamento &amp; Orçamentos
                </a>
                <a
                  href="/projeto-arquitetura-feteira.zip"
                  download="projeto-arquitetura-feteira.zip"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-zinc-900 bg-white border border-zinc-300 rounded-xl hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  ZIP Fotos Novas ({ARCHITECTURE_RENDERS.length})
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-zinc-200 min-h-[340px]">
              <img
                src={ARCHITECTURE_RENDERS[0].afterUrl}
                alt="Projeto de reabilitação solar da fachada principal — EN356, 123"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-6">
                <div className="text-white">
                  <p className="font-mono-tabular text-2xl font-semibold">
                    {PROPERTY_INFO.price} <span className="text-sm font-normal text-zinc-200">(imóvel atual)</span>
                  </p>
                  <p className="text-xs text-zinc-200 mt-1">
                    Família 4 · Solar 6,4 kWp + Bateria 15 kWh · Cisterna 15 000 L · Obra 7–9 meses
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-zinc-200">
            <div className="bg-white border border-zinc-200 rounded-xl px-5 py-4">
              <p className="text-xs text-zinc-500">Valor do Imóvel</p>
              <p className="font-mono-tabular text-xl font-semibold text-zinc-900 mt-1">
                {PROPERTY_INFO.price}
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl px-5 py-4">
              <p className="text-xs text-zinc-500">Área da Moradia</p>
              <p className="font-mono-tabular text-xl font-semibold text-zinc-900 mt-1">
                {PROPERTY_INFO.areaHouse}
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl px-5 py-4">
              <p className="text-xs text-zinc-500">Área do Terreno</p>
              <p className="font-mono-tabular text-xl font-semibold text-zinc-900 mt-1">
                {PROPERTY_INFO.areaLand}
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl px-5 py-4">
              <p className="text-xs text-zinc-500">Localização EN356</p>
              <p className="font-mono-tabular text-xl font-semibold text-zinc-900 mt-1">
                T3 · {PROPERTY_INFO.year}
              </p>
            </div>
          </div>
        </section>

        <ArchitectureProject />

        <LicensingDossier customContact={customContact} />

        <FacebookVideoStudio
          photos={PROPERTY_PHOTOS}
          customContact={customContact}
        />

        <DescriptionPanel
          customContact={customContact}
          onCustomContactChange={setCustomContact}
        />

        <PhotoGallery
          photos={PROPERTY_PHOTOS}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onSelectGroup={handleSelectGroup}
          onDownloadZip={handleDownloadZip}
          zipBusy={zipBusy}
        />
      </main>

      <footer className="border-t border-zinc-200 py-8 mt-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>Quinta da Feteira · EN356, Nº 123 · Alvaiázere</p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="/video-drone-interior-aereo.mp4"
              download="video-drone-interior-aereo-feteira.mp4"
              className="hover:text-zinc-900 transition-colors font-medium text-emerald-900"
            >
              MP4 Drone Interior → Aéreo
            </a>
            <a
              href="/video-instagram-antes-depois-slider.mp4"
              download="video-instagram-antes-depois-feteira.mp4"
              className="hover:text-zinc-900 transition-colors"
            >
              MP4 Instagram Slider
            </a>
            <a
              href="/video-arquitetura-interior-aereo.mp4"
              download="video-arquitetura-interior-aereo-feteira.mp4"
              className="hover:text-zinc-900 transition-colors"
            >
              MP4 Arquitetura
            </a>
            <a
              href="/video-facebook-reels-9x16.mp4"
              download="video-facebook-reels-feteira.mp4"
              className="hover:text-zinc-900 transition-colors"
            >
              MP4 Reels (9:16)
            </a>
            <a
              href="/projeto-arquitetura-feteira.zip"
              download="projeto-arquitetura-feteira.zip"
              className="hover:text-zinc-900 transition-colors"
            >
              ZIP Arquitetura
            </a>
            <a
              href="/fotos-feteira-alvaiazere.zip"
              download="fotos-feteira-alvaiazere.zip"
              className="hover:text-zinc-900 transition-colors"
            >
              ZIP Fotos ({PROPERTY_PHOTOS.length})
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
