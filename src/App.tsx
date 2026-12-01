import { useState } from 'react';
import JSZip from 'jszip';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Download,
  Droplets,
  FileText,
  Leaf,
  MapPin,
  Menu,
  MoveHorizontal,
  Package,
  Ruler,
  Sun,
  Trees,
  Wifi,
  X,
} from 'lucide-react';
import { DescriptionPanel } from './components/DescriptionPanel';
import { FacebookVideoStudio } from './components/FacebookVideoStudio';
import { LicensingDossier } from './components/LicensingDossier';
import { PhotoGallery } from './components/PhotoGallery';
import { TechnicalPlans } from './components/TechnicalPlans';
import { ARCHITECTURE_RENDERS, FACEBOOK_POST_TEMPLATE, CLEAN_DESCRIPTION_PARAGRAPHS, PROPERTY_COMPOSITION, PROPERTY_INFO, PROPERTY_PHOTOS } from './data/propertyData';

const NAV = [
  ['#propriedade', 'Propriedade'],
  ['#projeto', 'Projeto'],
  ['#plantas', 'Plantas'],
  ['#galeria', 'Galeria'],
  ['#documentos', 'Documentos'],
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [customContact, setCustomContact] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(PROPERTY_PHOTOS.map(photo => photo.id)));
  const [zipBusy, setZipBusy] = useState(false);
  const [renderIndex, setRenderIndex] = useState(0);
  const [slider, setSlider] = useState(58);
  const [showDocuments, setShowDocuments] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const activeRender = ARCHITECTURE_RENDERS[renderIndex];

  const togglePhoto = (id: string) => setSelectedIds(previous => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const selectGroup = (mode: 'all' | 'house' | 'none') => {
    if (mode === 'none') setSelectedIds(new Set());
    else setSelectedIds(new Set(PROPERTY_PHOTOS.filter(photo => mode === 'all' || photo.category !== 'envolvente').map(photo => photo.id)));
  };

  const downloadZip = async (mode: 'selected' | 'all') => {
    if (zipBusy) return;
    if (mode === 'all' && !customContact.trim()) {
      const link = document.createElement('a'); link.href = '/fotos-feteira-alvaiazere.zip'; link.download = 'fotos-feteira-alvaiazere.zip'; link.click(); return;
    }
    const targets = mode === 'all' ? PROPERTY_PHOTOS : PROPERTY_PHOTOS.filter(photo => selectedIds.has(photo.id));
    if (!targets.length) return;
    setZipBusy(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('fotos-quinta-feteira-alvaiazere');
      if (folder) {
        await Promise.all(targets.map(async photo => { const response = await fetch(photo.url); folder.file(photo.filename, await response.blob()); }));
        folder.file('descricao.txt', [PROPERTY_INFO.title, PROPERTY_INFO.subtitle, `Preço: ${PROPERTY_INFO.price}`, '', ...CLEAN_DESCRIPTION_PARAGRAPHS, '', ...PROPERTY_COMPOSITION.map(item => `- ${item}`), '', FACEBOOK_POST_TEMPLATE, customContact ? `Contacto: ${customContact}` : ''].join('\n'));
      }
      const url = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }));
      const link = document.createElement('a'); link.href = url; link.download = `fotos-feteira-${targets.length}.zip`; link.click(); URL.revokeObjectURL(url);
    } finally { setZipBusy(false); }
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <a href="#topo" className="brand" aria-label="Quinta da Feteira — início"><span className="brand-mark">QF</span><span>Quinta da Feteira<small>Feteira · Alvaiázere</small></span></a>
        <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Navegação principal">{NAV.map(([href, label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</nav>
        <a className="header-cta" href="#plantas">Explorar plantas <ArrowUpRight size={16} /></a>
        <button className="menu-toggle" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main id="topo">
        <section className="hero">
          <img className="hero-image" src="/clean_photos/01_fachada_principal.jpg" alt="Fachada atual da Quinta da Feteira, com moradia e garagem junto à EN356" />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="hero-kicker"><span /> Uma quinta. Um novo capítulo.</p>
            <h1>Raízes no lugar.<br /><em>Olhar no futuro.</em></h1>
            <p className="hero-intro">Uma moradia de 1937 com terreno, anexos e um projeto de reabilitação pensado para viver com mais conforto, autonomia e natureza.</p>
            <div className="hero-actions"><a className="button button-light" href="#projeto">Descobrir o projeto <ArrowDown size={17} /></a><a className="text-link light" href={PROPERTY_INFO.googleMapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={16} /> Ver localização</a></div>
          </div>
          <div className="hero-bottom"><p>Feteira, Pussos São Pedro<br /><span>39.80218° N · 8.37167° W</span></p><p className="hero-price">130 000 €<span>Valor do imóvel</span></p><p className="hero-scroll">Deslize para explorar <ArrowDown size={16} /></p></div>
        </section>

        <section id="propriedade" className="property-strip" aria-label="Características principais">
          <div><span>Moradia</span><strong>108 m²</strong><small>Dois pisos · exclui anexos</small></div>
          <div><span>Terreno</span><strong>≈ 1 600 m²</strong><small>Pomar e espaço para horta</small></div>
          <div><span>Tipologia</span><strong>T3</strong><small>Três salas · anexos · garagem</small></div>
          <div><span>Identidade</span><strong>1937</strong><small>Património para reabilitar</small></div>
        </section>

        <section className="section-shell story-section">
          <div className="story-image"><img src="/clean_photos/20_terreno_vista_ampla.jpg" alt="Terreno da quinta com árvores e vista ampla" loading="lazy" /><span>O lugar</span></div>
          <div className="story-copy"><p className="eyebrow">01 — A propriedade</p><h2>Preservar a alma.<br />Revelar o potencial.</h2><p>Na tranquilidade da Feteira, entre o verde de Pussos São Pedro e a paisagem de Alvaiázere, esta quinta reúne uma moradia de dois pisos, garagem, anexos e um generoso terreno.</p><p>O projeto mantém a relação original com a rua e o pomar, propondo interiores luminosos, materiais naturais e sistemas eficientes para uma família de quatro pessoas.</p><ul className="feature-list"><li><Trees size={19} /><span><strong>Terreno produtivo</strong>Pomar existente e espaço para horta familiar.</span></li><li><Leaf size={19} /><span><strong>Construção existente</strong>Reabilitar em vez de reconstruir, aproveitando a estrutura.</span></li><li><MapPin size={19} /><span><strong>Centro de Portugal</strong>Acessos à IC3 e A13, perto das Fragas de São Simão.</span></li></ul></div>
        </section>

        <section id="projeto" className="project-section">
          <div className="section-shell">
            <div className="section-heading light-heading"><div><p className="eyebrow">Visão de reabilitação</p><h2>O antes e o depois,<br />no mesmo enquadramento.</h2></div><p>Imagens conceptuais criadas a partir das fotografias do imóvel. Compare cada espaço e explore a proposta de recuperação.</p></div>
            <div className="compare-wrap">
              <div className="compare-media">
                <img src={activeRender.beforeUrl} alt={`Estado atual — ${activeRender.title}`} />
                <div className="after-image" style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}><img src={activeRender.afterUrl} alt={`Proposta conceptual — ${activeRender.title}`} /></div>
                <div className="compare-divider" style={{ left: `${slider}%` }}><span><MoveHorizontal size={18} /></span></div>
                <input type="range" min="0" max="100" value={slider} onChange={event => setSlider(Number(event.target.value))} aria-label="Comparar estado atual e proposta" />
                <span className="compare-tag before-tag">Estado atual</span><span className="compare-tag after-tag">Proposta conceptual</span>
              </div>
              <div className="compare-caption"><div><span>{String(renderIndex + 1).padStart(2, '0')} / {ARCHITECTURE_RENDERS.length}</span><h3>{activeRender.title}</h3><p>{activeRender.roomLabel}</p></div><a href={activeRender.afterUrl} download={activeRender.filename} aria-label="Descarregar imagem conceptual"><Download size={19} /></a></div>
              <label className="render-select">Escolher espaço<select value={renderIndex} onChange={event => setRenderIndex(Number(event.target.value))}>{ARCHITECTURE_RENDERS.map((render, index) => <option key={render.id} value={index}>{String(index + 1).padStart(2, '0')} — {render.title}</option>)}</select><ChevronDown size={16} /></label>
            </div>
            <div className="systems-grid">
              <article><Sun size={25} /><span>Energia</span><h3>Solar + armazenamento</h3><p>Proposta de 6,4 kWp, inversor híbrido e bateria para reduzir a dependência da rede.</p><a href="#plantas">Ver eletricidade <ArrowRight size={15} /></a></article>
              <article><Droplets size={25} /><span>Água</span><h3>Colher cada gota</h3><p>Captação pluvial separada para rega e usos não potáveis, com cisterna proposta de 15 000 L.</p><a href="#plantas">Ver águas <ArrowRight size={15} /></a></article>
              <article><Wifi size={25} /><span>Conectividade</span><h3>Casa preparada</h3><p>Fibra, rede de dados em estrela, Wi-Fi nos dois pisos e televisão integrados no desenho.</p><a href="#plantas">Ver telecom <ArrowRight size={15} /></a></article>
            </div>
          </div>
        </section>

        <TechnicalPlans />

        <section className="section-shell material-section">
          <div><p className="eyebrow">Matéria e conforto</p><h2>Simples, natural,<br />feito para durar.</h2></div>
          <div className="material-grid"><div><span className="material-swatch lime" /><strong>Cal &amp; reboco</strong><p>Superfícies claras e respiráveis.</p></div><div><span className="material-swatch wood" /><strong>Madeira natural</strong><p>Soalho, carpintarias e pérgola.</p></div><div><span className="material-swatch olive" /><strong>Verde-oliveira</strong><p>Caixilharias ligadas à paisagem.</p></div></div>
        </section>

        <PhotoGallery photos={PROPERTY_PHOTOS} selectedIds={selectedIds} onToggleSelect={togglePhoto} onSelectGroup={selectGroup} onDownloadZip={downloadZip} zipBusy={zipBusy} />

        <section id="documentos" className="documents-section">
          <div className="section-shell documents-intro"><div><p className="eyebrow">Biblioteca do projeto</p><h2>Tudo reunido.<br />Pronto para partilhar.</h2></div><p>Fotografias, memórias, quantidades, mapas e ficheiros técnicos. A documentação preliminar deve ser revista pelos projetistas antes de qualquer licenciamento ou execução.</p></div>
          <div className="section-shell document-actions">
            <button className="document-toggle" onClick={() => setShowDocuments(!showDocuments)} aria-expanded={showDocuments}><span><FileText /><span><strong>Dossiê técnico e orçamentos</strong><small>Memórias, plantas CAD preliminares, quantidades e checklist</small></span></span><span>{showDocuments ? 'Ocultar' : 'Abrir ferramentas'} <ChevronDown className={showDocuments ? 'rotated' : ''} /></span></button>
            {showDocuments && <LicensingDossier customContact={customContact} />}
            <button className="document-toggle" onClick={() => setShowMedia(!showMedia)} aria-expanded={showMedia}><span><Package /><span><strong>Estúdio de partilha</strong><small>Vídeo, descrição e conteúdos para redes sociais</small></span></span><span>{showMedia ? 'Ocultar' : 'Abrir ferramentas'} <ChevronDown className={showMedia ? 'rotated' : ''} /></span></button>
            {showMedia && <><FacebookVideoStudio photos={PROPERTY_PHOTOS} customContact={customContact} /><DescriptionPanel customContact={customContact} onCustomContactChange={setCustomContact} /></>}
          </div>
        </section>
      </main>

      <footer className="site-footer"><div><a href="#topo" className="brand footer-brand"><span className="brand-mark">QF</span><span>Quinta da Feteira<small>Raízes no lugar. Olhar no futuro.</small></span></a><p>EN356, n.º 123 · Feteira · Pussos São Pedro · Alvaiázere</p></div><div className="footer-links"><a href={PROPERTY_INFO.googleMapsUrl} target="_blank" rel="noopener noreferrer">Localização <ArrowUpRight size={14} /></a><a href="/assets/aistudio/iad_Casa_-_Villa_3250-386_2025-09-25__1__ec63591e.pdf" target="_blank" rel="noopener noreferrer">Ficha comercial <ArrowUpRight size={14} /></a><a href="/fotos-feteira-alvaiazere.zip" download>Fotografias <Download size={14} /></a></div><div className="footer-note"><Ruler size={16} /><p>Projeto conceptual. Dimensões, sistemas, custos e licenciamento sujeitos a levantamento e validação técnica.</p></div></footer>
    </div>
  );
}
