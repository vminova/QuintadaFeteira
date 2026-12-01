import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  CLEAN_DESCRIPTION_PARAGRAPHS,
  FACEBOOK_POST_TEMPLATE,
  PROPERTY_COMPOSITION,
  PROPERTY_INFO,
} from '../data/propertyData';

interface DescriptionPanelProps {
  customContact: string;
  onCustomContactChange: (val: string) => void;
}

export function DescriptionPanel({
  customContact,
  onCustomContactChange,
}: DescriptionPanelProps) {
  const [copiedDesc, setCopiedDesc] = useState(false);
  const [copiedFb, setCopiedFb] = useState(false);

  const fullDescriptionText = [
    `${PROPERTY_INFO.title} — ${PROPERTY_INFO.subtitle}`,
    `Preço: ${PROPERTY_INFO.price}`,
    '',
    ...CLEAN_DESCRIPTION_PARAGRAPHS,
    '',
    'Composição do imóvel:',
    ...PROPERTY_COMPOSITION.map((item) => `- ${item}`),
  ].join('\n');

  const facebookPostText = customContact.trim()
    ? `${FACEBOOK_POST_TEMPLATE}\n📞 Contacto: ${customContact.trim()}`
    : FACEBOOK_POST_TEMPLATE;

  const handleCopy = async (text: string, target: 'desc' | 'fb') => {
    try {
      await navigator.clipboard.writeText(text);
      if (target === 'desc') {
        setCopiedDesc(true);
        setTimeout(() => setCopiedDesc(false), 2000);
      } else {
        setCopiedFb(true);
        setTimeout(() => setCopiedFb(false), 2000);
      }
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadTxt = () => {
    const content = `${fullDescriptionText}\n\n${'='.repeat(48)}\nTEXTO PARA FACEBOOK\n${'='.repeat(48)}\n\n${facebookPostText}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'descricao_quinta_feteira_sem_iad.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="descricao" className="py-16 border-t border-zinc-200">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-medium text-emerald-900 tracking-wide mb-2">
            04. Textos Limpos para Publicação
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Descrição Comercial e Legenda Facebook
          </h2>
        </div>
        <button
          type="button"
          onClick={handleDownloadTxt}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-800 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Download className="w-4 h-4" />
          Descarregar Textos (.txt)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-100">
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">
                Descrição Geral do Imóvel
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Sem menções a agência, consultor ou número de angariação
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(fullDescriptionText, 'desc')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedDesc ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar Descrição
                </>
              )}
            </button>
          </div>

          <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700">
            {CLEAN_DESCRIPTION_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-100">
            <h4 className="text-sm font-semibold text-zinc-900 mb-3">
              Composição e Características
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm text-zinc-700">
              {PROPERTY_COMPOSITION.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-800 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-zinc-100">
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">
                Texto Pronto para Facebook
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Ideal para Reels, Feed ou Marketplace
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(facebookPostText, 'fb')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-900 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedFb ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar Post
                </>
              )}
            </button>
          </div>

          <div className="mb-5">
            <label
              htmlFor="custom-contact-input"
              className="block text-xs font-medium text-zinc-600 mb-1.5"
            >
              Contacto próprio (opcional — aparece no post e no final do vídeo)
            </label>
            <input
              id="custom-contact-input"
              type="text"
              value={customContact}
              onChange={(e) => onCustomContactChange(e.target.value)}
              placeholder="Ex.: +351 910 000 000 ou email@exemplo.pt"
              className="w-full px-3.5 py-2.5 text-sm text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800"
            />
          </div>

          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-700 bg-zinc-50 border border-zinc-200/80 rounded-xl p-4">
            {facebookPostText}
          </pre>
        </div>
      </div>
    </section>
  );
}
