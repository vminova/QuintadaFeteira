import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Droplets,
  Expand,
  House,
  Layers3,
  Map,
  Printer,
  Ruler,
  Wifi,
  X,
  Zap,
} from 'lucide-react';

export type TechnicalPlanId = 'implantacao' | 'piso0' | 'piso1' | 'agua' | 'eletricidade' | 'telecom';

const PLANS: { id: TechnicalPlanId; short: string; title: string; subtitle: string; icon: typeof House }[] = [
  { id: 'implantacao', short: 'Implantação', title: 'Implantação no lote', subtitle: 'Moradia, anexos, pomar e redes exteriores', icon: Map },
  { id: 'piso0', short: 'Piso 0', title: 'Rés do chão', subtitle: 'Estar, cozinha, instalação sanitária e anexos', icon: House },
  { id: 'piso1', short: 'Piso 1', title: 'Primeiro andar', subtitle: 'Três quartos, duas salas e instalação sanitária', icon: Layers3 },
  { id: 'agua', short: 'Água', title: 'Águas, pluviais e esgotos', subtitle: 'Rede separada de água potável, AQS e reaproveitamento', icon: Droplets },
  { id: 'eletricidade', short: 'Eletricidade', title: 'Eletricidade e solar', subtitle: 'Quadros, circuitos, iluminação, tomadas e fotovoltaico', icon: Zap },
  { id: 'telecom', short: 'Telecom', title: 'Telecomunicações · ITED', subtitle: 'Fibra, dados, Wi-Fi, televisão e controlo de acesso', icon: Wifi },
];

const NOTES: Record<TechnicalPlanId, { label: string; text: string }[]> = {
  implantacao: [
    { label: 'Lote', text: 'Referência comercial de cerca de 1 600 m². Envelope gráfico estimado a 27 × 59 m.' },
    { label: 'Edificado', text: 'A posição relativa da moradia e anexos segue a fotografia aérea fornecida.' },
    { label: 'Exterior', text: 'Cisterna, horta e rega representam uma proposta, sujeita a sondagem e licenciamento.' },
  ],
  piso0: [
    { label: 'Base', text: 'Geometria proporcional à planta preliminar existente; área comercial declarada: 108 m² nos dois pisos.' },
    { label: 'Organização', text: 'Open space, divisão polivalente, instalação sanitária e acesso ao pátio.' },
    { label: 'Anexos', text: 'Garagem e zona técnica desenhadas separadamente para leitura dos equipamentos.' },
  ],
  piso1: [
    { label: 'Distribuição', text: 'Três quartos, sala de estar, entrada, circulação, arrumos e instalação sanitária.' },
    { label: 'Vãos', text: 'Janelas e portas indicadas por posição aproximada; confirmar vãos e pé-direito no local.' },
    { label: 'Estrutura', text: 'Nenhuma alteração de paredes ou vigas está validada por este esquema.' },
  ],
  agua: [
    { label: 'Rede pública', text: 'Água fria potável para cozinha, lavatórios, duches e equipamento de AQS.' },
    { label: 'Pluviais', text: 'Circuito não potável independente, com desconexão e identificação obrigatórias.' },
    { label: 'Esgotos', text: 'Coletor separativo e caixas de inspeção; cotas, declives e diâmetros a calcular.' },
  ],
  eletricidade: [
    { label: 'Distribuição', text: 'QGBT no rés do chão, quadro do anexo e circuitos separados por utilização.' },
    { label: 'Solar', text: 'Proposta de 6,4 kWp com inversor híbrido e bateria, a validar por simulação energética.' },
    { label: 'Segurança', text: 'Secções, proteções, ligações à terra e quedas de tensão exigem projeto por técnico habilitado.' },
  ],
  telecom: [
    { label: 'Entrada', text: 'Fibra até ATI/ONT no rés do chão, com reserva para alimentação elétrica e terra.' },
    { label: 'Dados', text: 'Tomadas RJ45 ligadas em estrela ao ATI; cablagem Cat. 6A indicada como proposta.' },
    { label: 'Cobertura', text: 'Dois pontos de acesso Wi-Fi no teto e televisão nas salas; posições a testar em obra.' },
  ],
};

function Dimension({ x1, y1, x2, y2, label, vertical = false }: { x1: number; y1: number; x2: number; y2: number; label: string; vertical?: boolean }) {
  return (
    <g className="drawing-dimension">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <line x1={x1 - 4} y1={y1 - 4} x2={x1 + 4} y2={y1 + 4} />
      <line x1={x2 - 4} y1={y2 - 4} x2={x2 + 4} y2={y2 + 4} />
      <text x={(x1 + x2) / 2 + (vertical ? -8 : 0)} y={(y1 + y2) / 2 + (vertical ? 0 : -8)} textAnchor="middle" transform={vertical ? `rotate(-90 ${(x1 + x2) / 2 - 8} ${(y1 + y2) / 2})` : undefined}>{label}</text>
    </g>
  );
}

function Sheet({ title, code, children }: { title: string; code: string; children: React.ReactNode }) {
  const gridId = `grid-${code.replace(/[^a-z0-9]/gi, '-')}`;
  return (
    <>
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#deddd6" strokeWidth="0.5" /></pattern>
        <marker id={`arrow-${code}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="currentColor" /></marker>
      </defs>
      <rect width="960" height="640" fill="#fdfcf9" />
      <rect x="24" y="24" width="912" height="592" fill={`url(#${gridId})`} stroke="#cecec5" />
      <path d="M24 560H936V616H24Z" fill="#f4f2eb" stroke="#cecec5" />
      <path d="M728 560V616" stroke="#cecec5" />
      <text x="44" y="585" className="sheet-title">{code} · {title}</text>
      <text x="44" y="602" className="sheet-meta">QUINTA DA FETEIRA · ESTUDO PRELIMINAR · COTAS ESTIMADAS EM METROS</text>
      <text x="748" y="585" className="sheet-warning">NÃO EXECUTAR SEM LEVANTAMENTO</text>
      <text x="748" y="602" className="sheet-meta">VALIDAÇÃO POR TÉCNICO HABILITADO</text>
      <g transform="translate(872 60)"><path d="M0 24V0L-6 12M0 0L6 12" stroke="#2e463c" strokeWidth="1.5" fill="none" /><text y="40" textAnchor="middle" className="sheet-title">N</text></g>
      {children}
    </>
  );
}

function RoomLabel({ x, y, title, detail, small = false }: { x: number; y: number; title: string; detail?: string; small?: boolean }) {
  return <g><text x={x} y={y} textAnchor="middle" className={small ? 'room-label small' : 'room-label'}>{title}</text>{detail && <text x={x} y={y + 16} textAnchor="middle" className="room-detail">{detail}</text>}</g>;
}

function Door({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate})`} className="door"><path d="M0 0H28M0 0V-28M0-28A28 28 0 0 1 28 0" /></g>;
}

function Window({ x, y, width = 42, vertical = false }: { x: number; y: number; width?: number; vertical?: boolean }) {
  return <g transform={`translate(${x} ${y})${vertical ? ' rotate(90)' : ''}`} className="window"><path d={`M0-3H${width}M0 0H${width}M0 3H${width}`} /></g>;
}

function BasePiso({ floor, muted = false }: { floor: 0 | 1; muted?: boolean }) {
  return (
    <g className={muted ? 'base-plan muted' : 'base-plan'}>
      <path d="M120 430H456V138.5H300.5V281.75H120Z" className="external-wall" />
      {floor === 0 ? <>
        <path d="M303.75 281.75V430M300.5 227H388V138.5" className="internal-wall" />
        <RoomLabel x={211} y={346} title="ESTAR + REFEIÇÕES" detail="Open space · ~24,5 m²" />
        <RoomLabel x={379} y={352} title="DIVISÃO LIVRE" detail="~16,0 m²" />
        <RoomLabel x={375} y={260} title="COZINHA" detail="Indução + lavagem" small />
        <RoomLabel x={342} y={181} title="I.S. R/C" detail="~4,5 m²" small />
        <RoomLabel x={421} y={181} title="ARRUMOS" detail="Saída pátio" small />
        <path d="M126 307H180V319H126Z M306 391H350V404H306Z M310 250H326V284H310Z" className="furniture" />
        <Door x={179} y={429} /><Door x={283} y={429} /><Door x={386} y={429} />
        <Door x={330} y={227} /><Door x={304} y={369} rotate={-90} />
        <Window x={300.5} y={182} vertical width={32} />
        <text x={378} y={452} textAnchor="middle" className="room-detail">ESCADA EXTERIOR · ACESSO AO PISO 1</text>
        <path d="M466 360H488V430H466Z M466 370H488M466 380H488M466 390H488M466 400H488M466 410H488M466 420H488" className="furniture" />
      </> : <>
        <path d="M270 281.75V430M364 281.75V430M300.5 250H388V138.5" className="internal-wall" />
        <RoomLabel x={195} y={348} title="SALA DE ESTAR" detail="~13,5 m²" />
        <RoomLabel x={316} y={348} title="ENTRADA" detail="Circulação" small />
        <RoomLabel x={410} y={348} title="QUARTO 3" detail="~10,0 m²" />
        <RoomLabel x={342} y={180} title="I.S." detail="~5,0 m²" small />
        <RoomLabel x={421} y={180} title="QUARTO 2" detail="~10,0 m²" small />
        <RoomLabel x={342} y={263} title="ARRUMOS" detail="Closet" small />
        <RoomLabel x={421} y={263} title="QUARTO 1" detail="~12,5 m²" small />
        <path d="M141 328H208V343H141Z M386 312H438V337H386Z M400 152H444V169H400Z M402 238H444V254H402Z" className="furniture" />
        <Door x={270} y={360} rotate={-90} /><Door x={364} y={360} rotate={-90} /><Door x={331} y={250} /><Door x={388} y={265} rotate={90} />
        <Window x={146} y={430} /><Window x={213} y={430} /><Window x={393} y={430} width={44} />
        <Window x={412} y={138.5} /><Window x={316} y={138.5} width={30} />
      </>}
      <Dimension x1={120} y1={470} x2={456} y2={470} label="9,60 est." />
      <Dimension x1={120} y1={494} x2={300.5} y2={494} label="5,40 est." />
      <Dimension x1={300.5} y1={494} x2={456} y2={494} label="4,20 est." />
      <Dimension x1={92} y1={430} x2={92} y2={281.75} label="4,25 est." vertical />
      <Dimension x1={92} y1={281.75} x2={92} y2={138.5} label="5,20 est." vertical />
      <text x={288} y={525} textAnchor="middle" className="axis-label">FRENTE EN356 · COTAS PRELIMINARES A CONFIRMAR NO LOCAL</text>
    </g>
  );
}

function Fixture({ x, y, type = 'wc' }: { x: number; y: number; type?: 'wc' | 'sink' | 'shower' }) {
  if (type === 'shower') return <g transform={`translate(${x} ${y})`} className="fixture"><rect x="-10" y="-10" width="20" height="20" /><path d="M-10-10L10 10M-10 10L10-10" /></g>;
  if (type === 'sink') return <g transform={`translate(${x} ${y})`} className="fixture"><ellipse rx="10" ry="7" /><circle r="2" /></g>;
  return <g transform={`translate(${x} ${y})`} className="fixture"><rect x="-6" y="-10" width="12" height="6" /><ellipse cy="4" rx="8" ry="10" /></g>;
}

function WaterPlan() {
  return <Sheet code="ESP. 01" title="ÁGUAS, PLUVIAIS E ESGOTOS">
    <BasePiso floor={0} muted />
    <g className="water-pipe"><path d="M58 448H140V408H304V254H356V202" /><path d="M304 254H408V189" /></g>
    <g className="hot-pipe"><path d="M550 188H490V236H344V196M490 236H408V206M490 236H336V267" /></g>
    <g className="rain-pipe"><path d="M119 424H114V137H460V428H572V278H666V188H700V96" /><path d="M666 188H506V206H422M506 206H348M666 188V338H706V398" /></g>
    <g className="waste-pipe"><path d="M336 193H390V470H270V512H62M350 270H390M550 160H610V470H390" /></g>
    <Fixture x={336} y={194} /><Fixture x={351} y={169} type="sink" /><Fixture x={370} y={164} type="shower" /><Fixture x={335} y={269} type="sink" />
    <g transform="translate(535 148)"><rect width="78" height="64" className="equipment-box" /><text x="39" y="24" textAnchor="middle" className="room-label small">AQS</text><text x="39" y="42" textAnchor="middle" className="room-detail">270 L · proposta</text></g>
    <g transform="translate(628 132)"><rect width="74" height="56" className="rain-box" /><text x="37" y="24" textAnchor="middle" className="room-label small">CISTERNA</text><text x="37" y="42" textAnchor="middle" className="room-detail">15 000 L</text></g>
    <g transform="translate(520 230)"><rect width="92" height="38" className="rain-box" /><text x="46" y="24" textAnchor="middle" className="room-detail">FILTRO + HIDROPRESSOR</text></g>
    <text x={676} y={86} textAnchor="middle" className="network-label rain">REGA HORTA / POMAR</text>
    <text x={120} y={526} className="network-label waste">LIGAÇÃO ESGOTO · PONTO A CONFIRMAR</text>
    <text x={56} y={442} className="network-label water">CONTADOR / REDE PÚBLICA</text>
    <g transform="translate(600 360)"><text className="legend-heading">LEGENDA DE REDES</text><path d="M0 20H45" className="water-pipe" /><text x="56" y="24" className="legend-text">Água fria potável</text><path d="M0 43H45" className="hot-pipe" /><text x="56" y="47" className="legend-text">Água quente sanitária</text><path d="M0 66H45" className="rain-pipe" /><text x="56" y="70" className="legend-text">Pluvial não potável</text><path d="M0 89H45" className="waste-pipe" /><text x="56" y="93" className="legend-text">Águas residuais</text><text y="119" className="legend-note">Tubagens separadas, sem ligações cruzadas.</text><text y="135" className="legend-note">Diâmetros e declives por cálculo hidráulico.</text></g>
  </Sheet>;
}

function ElectricPlan() {
  const lights = [[192,350],[274,350],[376,352],[350,261],[346,183],[423,185]];
  return <Sheet code="ESP. 02" title="ELETRICIDADE E FOTOVOLTAICO">
    <BasePiso floor={0} muted />
    <g className="solar-panels">{[0,1,2,3,4].flatMap(i => [<rect key={`a${i}`} x={132+i*34} y={289} width="30" height="28" />,<rect key={`b${i}`} x={132+i*34} y={323} width="30" height="28" />])}<rect x={547} y={309} width="42" height="31" /><rect x={594} y={309} width="42" height="31" /><rect x={547} y={345} width="42" height="31" /><rect x={594} y={345} width="42" height="31" /></g>
    <g className="electric-route"><path d="M60 448H260V407H320V330H192M320 330H376V352M320 330V261H350M350 261V183H346M350 261H423V185" /><path d="M320 407V260H550V220M550 220H637V183" /></g>
    <g className="solar-route"><path d="M280 304H490V174H588M616 340H680V207H616" /></g>
    {lights.map(([x,y], i) => <g key={i} transform={`translate(${x} ${y})`} className="light-symbol"><circle r="9" /><path d="M-6-6L6 6M-6 6L6-6" /></g>)}
    {[[152,395],[236,395],[342,389],[420,390],[310,304],[437,240]].map(([x,y], i) => <g key={i} transform={`translate(${x} ${y})`} className="socket-symbol"><path d="M-8 0A8 8 0 0 1 8 0" /><path d="M0 0V9" /></g>)}
    <g transform="translate(260 389)"><rect width="42" height="30" className="electric-box" /><text x="21" y="20" textAnchor="middle" className="equipment-label">QGBT</text></g>
    <g transform="translate(530 188)"><rect width="88" height="32" className="electric-box" /><text x="44" y="20" textAnchor="middle" className="equipment-label">INVERSOR + BATERIA</text></g>
    <g transform="translate(642 356)"><rect width="28" height="42" className="electric-box" /><text x="14" y="-8" textAnchor="middle" className="network-label electric">WALLBOX</text></g>
    <text x={215} y={275} className="network-label solar">10 MÓDULOS · STRING A</text><text x={591} y={296} textAnchor="middle" className="network-label solar">4 MÓDULOS · STRING B</text>
    <g transform="translate(650 65)"><text className="legend-heading">QUADRO DE CIRCUITOS · PROPOSTA</text>{[['C1','Iluminação LED'],['C2','Tomadas de uso geral'],['C3','Cozinha / indução'],['C4','AQS e climatização'],['C5','Garagem / wallbox'],['C6','Anexo e rega']].map(([c,t],i)=><g key={c} transform={`translate(0 ${24+i*23})`}><rect width="30" height="17" className="circuit-tag" /><text x="15" y="12" textAnchor="middle" className="circuit-code">{c}</text><text x="40" y="12" className="legend-text">{t}</text></g>)}<text y="177" className="legend-note">Proteções e secções por dimensionamento.</text><text y="193" className="legend-note">Esquema de princípio, não unifilar de execução.</text></g>
  </Sheet>;
}

function TelecomPlan() {
  return <Sheet code="ESP. 03" title="TELECOMUNICAÇÕES · ITED">
    <BasePiso floor={0} muted />
    <g className="telecom-route"><path d="M58 448H270V402H305V325H190V343M305 325H382V349M305 325V250H350M305 325H425V237" /><path d="M305 402H394V404H450V410" /></g>
    <g className="coax-route"><path d="M270 402H235V374H174" /></g>
    <g transform="translate(254 387)"><rect width="64" height="38" className="telecom-box" /><text x="32" y="16" textAnchor="middle" className="equipment-label">ATI · ONT</text><text x="32" y="29" textAnchor="middle" className="legend-note">ROUTER / SWITCH</text></g>
    {[[190,343],[382,349],[350,250],[425,237]].map(([x,y], i)=><g key={i} transform={`translate(${x} ${y})`} className="rj45-symbol"><rect x="-12" y="-9" width="24" height="18" /><text y="4" textAnchor="middle">RJ45</text></g>)}
    {[[250,325],[404,286]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`} className="wifi-symbol"><path d="M-14-4Q0-17 14-4M-9 2Q0-7 9 2M-4 8Q0 4 4 8" /><circle cy="12" r="1.5" /><text y="29" textAnchor="middle">WI-FI {i+1}</text></g>)}
    <g transform="translate(154 354)"><path d="M0 0H34V22H0Z M9 27H25M17 22V27" className="tv-symbol" /><text x="17" y="39" textAnchor="middle" className="legend-note">TV · coaxial + RJ45</text></g>
    <g transform="translate(450 410)"><circle r="10" className="telecom-box" /><path d="M-4-3H4V4H-4Z M-2 4V8H2V4" className="tv-symbol" /><text x="18" y="4" className="legend-note">Videoporteiro</text></g>
    <text x={56} y={441} className="network-label telecom">ENTRADA DE FIBRA</text>
    <g transform="translate(590 95)"><text className="legend-heading">REDE EM ESTRELA · ATI</text>{[['01','Fibra até ONT no R/C'],['02','Router + switch no ATI'],['03','Cat. 6A para tomadas RJ45'],['04','Coaxial para sala de estar'],['05','Wi-Fi teto nos dois pisos'],['06','Reserva para videoporteiro']].map(([n,t],i)=><g key={n} transform={`translate(0 ${28+i*27})`}><text className="circuit-code">{n}</text><text x="28" className="legend-text">{t}</text></g>)}<path d="M0 200H45" className="telecom-route" /><text x="56" y="204" className="legend-text">Dados Cat. 6A</text><path d="M0 225H45" className="coax-route" /><text x="56" y="229" className="legend-text">TV coaxial</text><text y="259" className="legend-note">Sem partilha de tubagem com 230 V.</text><text y="275" className="legend-note">Confirmar ITED e cobertura em projeto.</text></g>
  </Sheet>;
}

function SitePlan() {
  return <Sheet code="ARQ. 00" title="IMPLANTAÇÃO NO LOTE">
    <path d="M190 498L210 92H572L620 498Z" className="plot-boundary" />
    <path d="M150 512H670V540H150Z" className="road" /><text x={410} y={530} textAnchor="middle" className="road-label">EN356 · FRENTE DO LOTE</text>
    <path d="M228 478H398V391H338V431H228Z" className="site-building" /><text x={300} y={463} textAnchor="middle" className="site-label">MORADIA · 2 PISOS</text>
    <path d="M408 478H482V421H408Z" className="site-building annex" /><text x={445} y={454} textAnchor="middle" className="site-label">GARAGEM</text>
    <path d="M338 373H390V291H338Z" className="site-building annex" /><text x={364} y={333} textAnchor="middle" className="site-label" transform="rotate(-90 364 333)">ANEXO TÉCNICO</text>
    <path d="M407 382H466V318H407Z" className="patio" /><text x={436} y={354} textAnchor="middle" className="site-label">PÁTIO</text>
    <path d="M484 374H544V306H484Z" className="rain-box" /><text x={514} y={335} textAnchor="middle" className="site-label">CISTERNA</text><text x={514} y={351} textAnchor="middle" className="room-detail">15 000 L · proposta</text>
    {[0,1,2,3,4,5].map(i=><circle key={i} cx={268+(i%2)*85} cy={165+Math.floor(i/2)*62} r={19+(i%3)*2} className="tree" />)}
    {[0,1,2].map(r=>[0,1].map(c=><rect key={`${r}${c}`} x={445+c*57} y={127+r*38} width="42" height="18" className="garden-bed" />))}
    <text x={315} y={265} textAnchor="middle" className="land-label">POMAR</text><text x={492} y={235} textAnchor="middle" className="land-label">HORTA</text>
    <path d="M390 302H514V238" className="rain-pipe" />
    <Dimension x1={190} y1={555} x2={620} y2={555} label="≈ 27,00 m" /><Dimension x1={160} y1={498} x2={160} y2={92} label="≈ 59,00 m" vertical />
    <g transform="translate(670 170)"><text className="legend-heading">ÁREAS DE REFERÊNCIA</text>{[['Lote declarado','≈ 1 600 m²'],['Moradia declarada','108 m² · 2 pisos'],['Garagem estimada','≈ 24 m²'],['Anexo técnico','≈ 41 m²'],['Coberturas solares','6,4 kWp · proposta']].map(([k,v],i)=><g key={k} transform={`translate(0 ${28+i*30})`}><text className="legend-note">{k}</text><text y="15" className="legend-text">{v}</text></g>)}<text y="204" className="legend-note">Limites a confirmar por levantamento</text><text y="220" className="legend-note">topográfico e caderneta predial.</text></g>
  </Sheet>;
}

function ArchitecturePlan({ floor }: { floor: 0 | 1 }) {
  return <Sheet code={floor === 0 ? 'ARQ. 01' : 'ARQ. 02'} title={floor === 0 ? 'PISO 0 · RÉS DO CHÃO' : 'PISO 1 · PRIMEIRO ANDAR'}>
    <BasePiso floor={floor} />
    {floor === 0 ? <g><path d="M542 430H686V278H542Z" className="annex-outline" /><RoomLabel x={614} y={351} title="GARAGEM" detail="4,80 × 5,00 m est. · 24 m²" /><path d="M300.5 126H468V50H300.5Z" className="annex-outline" /><RoomLabel x={384} y={82} title="ANEXO TÉCNICO" detail="Adega + lavandaria · ~41 m²" /><Dimension x1={542} y1={454} x2={686} y2={454} label="4,80 est." /></g> : <g transform="translate(590 140)"><text className="legend-heading">QUADRO DE DIVISÕES</text>{[['01','Sala de estar','~13,5 m²'],['02','Entrada / circulação','Área incluída na distribuição'],['03','Quarto 3','~10,0 m²'],['04','Quarto 2','~10,0 m²'],['05','Quarto 1','~12,5 m²'],['06','Instalação sanitária','~5,0 m²'],['07','Arrumos / closet','Posição preliminar']].map(([n,k,v],i)=><g key={n} transform={`translate(0 ${28+i*42})`}><text className="circuit-code">{n}</text><text x="27" className="legend-text">{k}</text><text x="27" y="15" className="legend-note">{v}</text></g>)}</g>}
  </Sheet>;
}

function PlanDrawing({ id }: { id: TechnicalPlanId }) {
  if (id === 'implantacao') return <SitePlan />;
  if (id === 'piso0') return <ArchitecturePlan floor={0} />;
  if (id === 'piso1') return <ArchitecturePlan floor={1} />;
  if (id === 'agua') return <WaterPlan />;
  if (id === 'eletricidade') return <ElectricPlan />;
  return <TelecomPlan />;
}

export function TechnicalPlans() {
  const [active, setActive] = useState<TechnicalPlanId>('piso0');
  const [expanded, setExpanded] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const selected = PLANS.find(plan => plan.id === active)!;

  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setExpanded(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [expanded]);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const source = new XMLSerializer().serializeToString(svgRef.current);
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `quinta-feteira-${active}-preliminar.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="plantas" className="section-shell technical-section">
      <div className="section-heading">
        <div><p className="eyebrow">02 — Peças desenhadas</p><h2>Do espaço ao detalhe.</h2></div>
        <p>Arquitetura e especialidades numa linguagem comum. Selecione uma peça para consultar redes, equipamentos, cotas preliminares e notas técnicas.</p>
      </div>
      <div className="survey-warning"><AlertTriangle size={18} /><p><strong>Base de estudo, não projeto de execução.</strong> A ficha comercial indica 108 m² de moradia e cerca de 1 600 m² de terreno, mas não contém medições interiores. As cotas assinaladas como estimadas devem ser confirmadas por levantamento topográfico e arquitetónico; as especialidades requerem dimensionamento e assinatura de técnicos habilitados.</p></div>
      <div className="plan-tabs" role="tablist" aria-label="Peças desenhadas">
        {PLANS.map(plan => { const Icon = plan.icon; return <button key={plan.id} role="tab" aria-selected={active === plan.id} className={active === plan.id ? 'active' : ''} onClick={() => setActive(plan.id)}><Icon size={16} /><span>{plan.short}</span></button>; })}
      </div>
      <div className="plan-workspace">
        <div className="drawing-toolbar"><div><span className="drawing-code">{active === 'agua' ? 'ESP. 01' : active === 'eletricidade' ? 'ESP. 02' : active === 'telecom' ? 'ESP. 03' : 'ARQUITETURA'}</span><h3>{selected.title}</h3><p>{selected.subtitle}</p></div><div className="toolbar-actions"><button onClick={downloadSvg}><Download size={16} />SVG</button><button onClick={() => window.print()}><Printer size={16} /><span className="print-label">Imprimir / PDF</span></button><button aria-label="Ampliar planta" onClick={() => setExpanded(true)}><Expand size={17} /></button></div></div>
        <div className="plan-canvas"><svg key={active} ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" role="img" aria-label={`${selected.title} — esquema preliminar com cotas estimadas`}><style>{`.room-label{font:600 11px Arial,sans-serif;fill:#25372f;letter-spacing:.5px}.room-label.small{font-size:9px}.room-detail{font:10px Arial,sans-serif;fill:#666d65}.external-wall{fill:#f4f1e9;stroke:#2e463c;stroke-width:8;stroke-linejoin:round}.internal-wall{fill:none;stroke:#6b746d;stroke-width:3}.furniture{fill:none;stroke:#9a9d93;stroke-width:1.5}.door{fill:none;stroke:#68776e;stroke-width:1.5}.window{fill:none;stroke:#fdfcf9;stroke-width:2}.drawing-dimension line{stroke:#8a8f87;stroke-width:1}.drawing-dimension text{font:10px Arial,sans-serif;fill:#646a63}.axis-label,.sheet-meta{font:9px Arial,sans-serif;fill:#71786f;letter-spacing:1px}.sheet-title{font:600 11px Arial,sans-serif;fill:#2e463c;letter-spacing:.7px}.sheet-warning{font:600 8px Arial,sans-serif;fill:#2e463c;letter-spacing:.4px}.muted{opacity:.24}.fixture{fill:#fdfcf9;stroke:#50685a;stroke-width:1.5}.equipment-box{fill:#fff8ed;stroke:#c57936;stroke-width:1.5}.water-pipe,.hot-pipe,.rain-pipe,.waste-pipe,.electric-route,.solar-route,.telecom-route,.coax-route{fill:none;stroke-width:3;stroke-linejoin:round}.water-pipe{stroke:#2874a6}.hot-pipe{stroke:#d16b39}.rain-pipe{stroke:#4a8968;stroke-dasharray:7 4}.waste-pipe{stroke:#806178;stroke-dasharray:9 3 2 3}.rain-box{fill:#edf5ed;stroke:#4a8968;stroke-width:1.5}.network-label{font:600 9px Arial,sans-serif;letter-spacing:.4px}.network-label.rain{fill:#397354}.network-label.water{fill:#2874a6}.network-label.waste{fill:#806178}.network-label.electric{fill:#ad6c24}.network-label.solar{fill:#4d705c}.network-label.telecom{fill:#6c4fa0}.legend-heading{font:600 11px Arial,sans-serif;fill:#2e463c;letter-spacing:1px}.legend-text{font:11px Arial,sans-serif;fill:#34463c}.legend-note{font:9px Arial,sans-serif;fill:#747b73}.solar-panels rect{fill:#37565b;stroke:#88a29c;stroke-width:1}.electric-route{stroke:#d29a3c}.solar-route{stroke:#4d705c;stroke-dasharray:5 3}.light-symbol{fill:#fdfcf9;stroke:#c58a2f;stroke-width:1.5}.socket-symbol{fill:none;stroke:#c58a2f;stroke-width:2}.electric-box{fill:#fff5df;stroke:#c58a2f;stroke-width:1.5}.equipment-label{font:600 8px Arial,sans-serif;fill:#755326}.circuit-tag{fill:#f3ead9;stroke:#c9bda7}.circuit-code{font:9px monospace;fill:#6c746b}.telecom-route{stroke:#7560a8}.coax-route{stroke:#ac75a4;stroke-dasharray:4 3}.telecom-box{fill:#f2edfb;stroke:#7560a8;stroke-width:1.5}.rj45-symbol rect{fill:#f2edfb;stroke:#7560a8}.rj45-symbol text,.wifi-symbol text{font:600 8px Arial,sans-serif;fill:#66518f}.wifi-symbol{fill:none;stroke:#7560a8;stroke-width:1.5}.tv-symbol{fill:none;stroke:#7560a8;stroke-width:1.5}.plot-boundary{fill:#e8eddf;stroke:#527250;stroke-width:2;stroke-dasharray:8 4}.road{fill:#59645d}.road-label{font:10px Arial,sans-serif;fill:#fff;letter-spacing:1px}.site-building{fill:#c07854;stroke:#764c37;stroke-width:2}.site-building.annex{fill:#b5aa91;stroke:#756b58}.site-label{font:600 9px Arial,sans-serif;fill:#fff}.patio{fill:#d9c6a3;stroke:#998360}.tree{fill:#91a77c;stroke:#6e8759}.garden-bed{fill:#9b825e;stroke:#6f6049}.land-label{font:600 12px Arial,sans-serif;fill:#506b48;letter-spacing:2px}.annex-outline{fill:#f0ede5;stroke:#7e877e;stroke-width:3}`}</style><PlanDrawing id={active} /></svg></div>
        <aside className="plan-notes"><p className="eyebrow">Notas da peça</p>{NOTES[active].map((note, index) => <div className="plan-note" key={note.label}><span>0{index + 1}</span><div><h4>{note.label}</h4><p>{note.text}</p></div></div>)}<div className="measurement-note"><Ruler size={18} /><p><strong>Próxima etapa</strong>Medição laser de cada divisão, vãos, espessuras, pé-direito e posição das infraestruturas existentes.</p></div></aside>
      </div>
      {expanded && <div className="plan-modal" role="dialog" aria-modal="true" aria-label={selected.title}><div className="modal-heading"><div><p className="eyebrow">Vista ampliada</p><h3>{selected.title}</h3></div><button aria-label="Fechar planta ampliada" onClick={() => setExpanded(false)}><X /></button></div><div className="modal-canvas plan-canvas" dangerouslySetInnerHTML={{ __html: svgRef.current?.outerHTML ?? '' }} /></div>}
    </section>
  );
}
