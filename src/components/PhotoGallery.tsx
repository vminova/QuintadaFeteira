import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Download, Expand, Package, X } from 'lucide-react';
import { PropertyPhoto } from '../data/propertyData';

interface PhotoGalleryProps {
  photos: PropertyPhoto[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectGroup: (mode: 'all' | 'house' | 'none') => void;
  onDownloadZip: (mode: 'selected' | 'all') => void;
  zipBusy: boolean;
}

type CategoryFilter = 'all' | 'exterior' | 'interior' | 'anexos' | 'envolvente';

export function PhotoGallery({
  photos,
  selectedIds,
  onToggleSelect,
  onSelectGroup,
  onDownloadZip,
  zipBusy,
}: PhotoGalleryProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPhotos =
    filter === 'all' ? photos : photos.filter((p) => p.category === filter);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredPhotos.length]);

  const activePhoto =
    lightboxIndex !== null ? filteredPhotos[lightboxIndex] ?? null : null;

  const counts = {
    all: photos.length,
    exterior: photos.filter((p) => p.category === 'exterior').length,
    interior: photos.filter((p) => p.category === 'interior').length,
    anexos: photos.filter((p) => p.category === 'anexos').length,
    envolvente: photos.filter((p) => p.category === 'envolvente').length,
  };

  return (
    <section id="galeria" className="py-16 border-t border-zinc-200">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium text-emerald-900 tracking-wide mb-2">
            05. Fotografias Extraídas e Limpas
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Galeria Sem Marca de Água
          </h2>
          <p className="text-sm text-zinc-600 mt-2">
            {photos.length} fotografias separadas com o logótipo removido (inclui planos do vídeo). Clique numa foto para ampliar ou selecione as pretendidas para o ZIP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectGroup('house')}
            className="px-3.5 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            Só Moradia &amp; Terreno ({photos.filter((p) => p.category !== 'envolvente').length})
          </button>
          <button
            type="button"
            onClick={() => onSelectGroup('all')}
            className="px-3.5 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            Todas ({photos.length})
          </button>
          <button
            type="button"
            disabled={zipBusy || selectedIds.size === 0}
            onClick={() => onDownloadZip('selected')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Package className="w-3.5 h-3.5" />
            {zipBusy
              ? 'A preparar ZIP...'
              : `Descarregar ZIP (${selectedIds.size})`}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-xl w-fit mb-8">
        {(
          [
            ['all', `Todas (${counts.all})`],
            ['exterior', `Exterior (${counts.exterior})`],
            ['interior', `Interior (${counts.interior})`],
            ['anexos', `Anexos (${counts.anexos})`],
            ['envolvente', `Envolvente (${counts.envolvente})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setFilter(key);
              setLightboxIndex(null);
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === key
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPhotos.map((photo, index) => {
          const isSelected = selectedIds.has(photo.id);
          return (
            <article
              key={photo.id}
              className="group bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-zinc-100 overflow-hidden">
                <img
                  src={photo.url}
                  alt={photo.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Ampliar ${photo.title}`}
                  className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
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
                    onToggleSelect(photo.id);
                  }}
                  aria-label={
                    isSelected
                      ? `Remover ${photo.title} do ZIP`
                      : `Incluir ${photo.title} no ZIP`
                  }
                  className={`absolute top-3 left-3 w-8 h-8 rounded-lg flex items-center justify-center transition-colors border ${
                    isSelected
                      ? 'bg-emerald-900 border-emerald-900 text-white'
                      : 'bg-white/90 border-zinc-300 text-zinc-600 hover:bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4" />}
                </button>
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 truncate">
                    {photo.title}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1.5">
                    <span className="font-mono-tabular">{photo.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.categoryLabel}</span>
                  </p>
                </div>

                <a
                  href={photo.url}
                  download={photo.filename}
                  aria-label={`Descarregar ${photo.filename}`}
                  className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors shrink-0"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col justify-between p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div className="flex items-center justify-between gap-4 text-white">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{activePhoto.title}</p>
              <p className="text-xs text-zinc-400 mt-0.5 font-mono-tabular">
                {lightboxIndex + 1} / {filteredPhotos.length} · {activePhoto.filename}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activePhoto.url}
                download={activePhoto.filename}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Guardar Foto
              </a>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Fechar"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredPhotos.length) %
                    filteredPhotos.length,
                )
              }
              aria-label="Foto anterior"
              className="absolute left-0 md:left-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={activePhoto.url}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-lg"
            />

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
              }
              aria-label="Foto seguinte"
              className="absolute right-0 md:right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
