export type CadDrawingId =
  | 'implantacao'
  | 'piso0'
  | 'piso1'
  | 'alcado'
  | 'eletrica_solar'
  | 'hidraulica_aguas'
  | 'termica_estabilidade'
  | 'completo';

interface LayerDef {
  name: string;
  color: number; // AutoCAD ACI color index
  ltype: 'CONTINUOUS' | 'DASHED';
}

const CAD_LAYERS: LayerDef[] = [
  { name: '0', color: 7, ltype: 'CONTINUOUS' },
  { name: 'ARQ_PAREDES_EXT', color: 7, ltype: 'CONTINUOUS' },
  { name: 'ARQ_PAREDES_INT', color: 8, ltype: 'CONTINUOUS' },
  { name: 'ARQ_VAOS_CAIXILHARIA', color: 3, ltype: 'CONTINUOUS' },
  { name: 'ARQ_MOBILIARIO_EQUIP', color: 9, ltype: 'CONTINUOUS' },
  { name: 'ARQ_COTAS_TEXTO', color: 7, ltype: 'CONTINUOUS' },
  { name: 'ESP_SOLAR_6_4KWP', color: 4, ltype: 'CONTINUOUS' },
  { name: 'ESP_ELETRICA_QGBT', color: 1, ltype: 'CONTINUOUS' },
  { name: 'ESP_AGUAS_PLUVIAIS', color: 5, ltype: 'DASHED' },
  { name: 'ESP_ESGOTOS_DRENAGEM', color: 6, ltype: 'DASHED' },
  { name: 'ESP_TERMICA_AVAC', color: 30, ltype: 'CONTINUOUS' },
  { name: 'ESP_ESTRUTURA', color: 1, ltype: 'CONTINUOUS' },
  { name: 'TERRENO_LIMITES', color: 82, ltype: 'DASHED' },
  { name: 'LEGENDA_CAIXILHO', color: 7, ltype: 'CONTINUOUS' },
];

class DxfWriter {
  private entities: string[] = [];

  private fmt(n: number): string {
    return n.toFixed(4);
  }

  line(x1: number, y1: number, x2: number, y2: number, layer: string) {
    this.entities.push(
      `0\nLINE\n8\n${layer}\n10\n${this.fmt(x1)}\n20\n${this.fmt(y1)}\n30\n0.0\n11\n${this.fmt(x2)}\n21\n${this.fmt(y2)}\n31\n0.0`,
    );
  }

  rect(x: number, y: number, w: number, h: number, layer: string) {
    this.line(x, y, x + w, y, layer);
    this.line(x + w, y, x + w, y + h, layer);
    this.line(x + w, y + h, x, y + h, layer);
    this.line(x, y + h, x, y, layer);
  }

  polyline(pts: [number, number][], closed: boolean, layer: string) {
    for (let i = 0; i < pts.length - 1; i++) {
      this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], layer);
    }
    if (closed && pts.length > 2) {
      this.line(
        pts[pts.length - 1][0],
        pts[pts.length - 1][1],
        pts[0][0],
        pts[0][1],
        layer,
      );
    }
  }

  wallBox(
    x: number,
    y: number,
    w: number,
    h: number,
    thickness: number,
    layer: string,
  ) {
    this.rect(x, y, w, h, layer);
    if (w > thickness * 2 && h > thickness * 2) {
      this.rect(
        x + thickness,
        y + thickness,
        w - thickness * 2,
        h - thickness * 2,
        layer,
      );
    }
  }

  // Real interpolated L-shaped house footprint (108 m2 across 2 floors = 54 m2/floor):
  // Street wing: x = 0..9.60, y = 0..4.25 | Rear wing: x = 5.40..9.60, y = 4.25..9.45
  lShapeHouseWalls(ox: number, oy: number, t: number, layer = 'ARQ_PAREDES_EXT') {
    const outer: [number, number][] = [
      [ox, oy],
      [ox + 9.6, oy],
      [ox + 9.6, oy + 9.45],
      [ox + 5.4, oy + 9.45],
      [ox + 5.4, oy + 4.25],
      [ox, oy + 4.25],
    ];
    const inner: [number, number][] = [
      [ox + t, oy + t],
      [ox + 9.6 - t, oy + t],
      [ox + 9.6 - t, oy + 9.45 - t],
      [ox + 5.4 + t, oy + 9.45 - t],
      [ox + 5.4 + t, oy + 4.25 - t],
      [ox + t, oy + 4.25 - t],
    ];
    this.polyline(outer, true, layer);
    this.polyline(inner, true, layer);
  }

  circle(cx: number, cy: number, r: number, layer: string) {
    this.entities.push(
      `0\nCIRCLE\n8\n${layer}\n10\n${this.fmt(cx)}\n20\n${this.fmt(cy)}\n30\n0.0\n40\n${this.fmt(r)}`,
    );
  }

  arc(
    cx: number,
    cy: number,
    r: number,
    startDeg: number,
    endDeg: number,
    layer: string,
  ) {
    this.entities.push(
      `0\nARC\n8\n${layer}\n10\n${this.fmt(cx)}\n20\n${this.fmt(cy)}\n30\n0.0\n40\n${this.fmt(r)}\n50\n${this.fmt(startDeg)}\n51\n${this.fmt(endDeg)}`,
    );
  }

  text(
    x: number,
    y: number,
    content: string,
    height: number,
    layer: string,
    align: 'left' | 'center' | 'right' = 'left',
    rotation = 0,
  ) {
    const safe = content.replace(/[\r\n]+/g, ' ');
    if (align === 'left') {
      this.entities.push(
        `0\nTEXT\n8\n${layer}\n10\n${this.fmt(x)}\n20\n${this.fmt(y)}\n30\n0.0\n40\n${this.fmt(height)}\n50\n${this.fmt(rotation)}\n1\n${safe}`,
      );
    } else {
      const hJust = align === 'center' ? 1 : 2;
      this.entities.push(
        `0\nTEXT\n8\n${layer}\n10\n${this.fmt(x)}\n20\n${this.fmt(y)}\n30\n0.0\n40\n${this.fmt(height)}\n50\n${this.fmt(rotation)}\n72\n${hJust}\n73\n2\n11\n${this.fmt(x)}\n21\n${this.fmt(y)}\n31\n0.0\n1\n${safe}`,
      );
    }
  }

  dimHorizontal(x1: number, x2: number, y: number, extY: number, label: string) {
    const tick = 0.14;
    this.line(x1, extY, x1, y + tick, 'ARQ_COTAS_TEXTO');
    this.line(x2, extY, x2, y + tick, 'ARQ_COTAS_TEXTO');
    this.line(x1 - tick, y, x2 + tick, y, 'ARQ_COTAS_TEXTO');
    this.line(x1 - tick, y - tick, x1 + tick, y + tick, 'ARQ_COTAS_TEXTO');
    this.line(x2 - tick, y - tick, x2 + tick, y + tick, 'ARQ_COTAS_TEXTO');
    this.text((x1 + x2) / 2, y + 0.25, label, 0.26, 'ARQ_COTAS_TEXTO', 'center');
  }

  dimVertical(y1: number, y2: number, x: number, extX: number, label: string) {
    const tick = 0.14;
    this.line(extX, y1, x - tick, y1, 'ARQ_COTAS_TEXTO');
    this.line(extX, y2, x - tick, y2, 'ARQ_COTAS_TEXTO');
    this.line(x, y1 - tick, x, y2 + tick, 'ARQ_COTAS_TEXTO');
    this.line(x - tick, y1 - tick, x + tick, y1 + tick, 'ARQ_COTAS_TEXTO');
    this.line(x - tick, y2 - tick, x + tick, y2 + tick, 'ARQ_COTAS_TEXTO');
    this.text(x - 0.35, (y1 + y2) / 2, label, 0.26, 'ARQ_COTAS_TEXTO', 'center', 90);
  }

  doorHorizontal(x: number, y: number, width: number, openUp: boolean) {
    if (openUp) {
      this.line(x, y, x, y + width, 'ARQ_VAOS_CAIXILHARIA');
      this.arc(x, y, width, 0, 90, 'ARQ_VAOS_CAIXILHARIA');
    } else {
      this.line(x, y, x, y - width, 'ARQ_VAOS_CAIXILHARIA');
      this.arc(x, y, width, 270, 360, 'ARQ_VAOS_CAIXILHARIA');
    }
  }

  windowHorizontal(x: number, y: number, width: number, thickness: number) {
    this.rect(x, y, width, thickness, 'ARQ_VAOS_CAIXILHARIA');
    this.line(x, y + thickness / 2, x + width, y + thickness / 2, 'ARQ_VAOS_CAIXILHARIA');
  }

  titleBlock(ox: number, oy: number, w: number, code: string, title: string, scale: string) {
    this.rect(ox, oy, w, 3.2, 'LEGENDA_CAIXILHO');
    this.text(
      ox + 0.5,
      oy + 2.1,
      `${code} · ${title} (ESCALA ${scale} · UNIDADES: METROS)`,
      0.4,
      'LEGENDA_CAIXILHO',
    );
    this.text(
      ox + 0.5,
      oy + 1.15,
      'QUINTA DA FETEIRA · EN356 N.º 123, ALVAIÁZERE | LOTE 27x59 m (1 593 m2) | MORADIA L (108 m2) + ANEXO GARAGEM (24 m2) + ANEXO 2 (41 m2)',
      0.24,
      'LEGENDA_CAIXILHO',
    );
    this.text(
      ox + 0.5,
      oy + 0.4,
      'SISTEMA: ALVENARIA REBOCADA ETICS (ZERO PEDRA) | SOLAR 6,4 kWp + BATERIA 15 kWh | CISTERNA PLUVIAL 15 000 L',
      0.22,
      'LEGENDA_CAIXILHO',
    );
  }

  buildDxf(): string {
    const header = [
      '0\nSECTION\n2\nHEADER',
      '9\n$ACADVER\n1\nAC1009',
      '9\n$MEASUREMENT\n70\n1',
      '9\n$LUNITS\n70\n2',
      '9\n$LUPREC\n70\n2',
      '0\nENDSEC',
    ].join('\n');

    const ltypes = [
      '0\nTABLE\n2\nLTYPE\n70\n2',
      '0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0',
      '0\nLTYPE\n2\nDASHED\n70\n0\n3\nDashed __ __ __\n72\n65\n73\n2\n40\n0.6\n49\n0.4\n49\n-0.2',
      '0\nENDTAB',
    ].join('\n');

    const layerRows = CAD_LAYERS.map(
      (l) => `0\nLAYER\n2\n${l.name}\n70\n0\n62\n${l.color}\n6\n${l.ltype}`,
    );
    const tables = [
      '0\nSECTION\n2\nTABLES',
      ltypes,
      `0\nTABLE\n2\nLAYER\n70\n${CAD_LAYERS.length}\n${layerRows.join('\n')}\n0\nENDTAB`,
      '0\nENDSEC',
    ].join('\n');

    const entities = `0\nSECTION\n2\nENTITIES\n${this.entities.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
    return `${header}\n${tables}\n${entities}`;
  }
}

function drawImplantacao(dxf: DxfWriter, ox: number, oy: number) {
  // Real Google satellite interpolated parcel: ~27.0m EN356 south frontage x ~59.0m depth (~1 593 m2 / 1 600 m2)
  const plot: [number, number][] = [
    [ox + 2.0, oy + 7.0],
    [ox + 2.0, oy + 66.0],
    [ox + 28.0, oy + 66.0],
    [ox + 29.0, oy + 7.0],
  ];
  dxf.polyline(plot, true, 'TERRENO_LIMITES');

  // Internal north-south garden dividing wall observed in aerial 03 between rear orchard and east grass strip
  dxf.line(ox + 19.8, oy + 31.0, ox + 19.8, oy + 66.0, 'TERRENO_LIMITES');
  dxf.text(ox + 20.3, oy + 46.0, 'MURO DIVISORIO INTERNO', 0.28, 'TERRENO_LIMITES', 'left', 90);

  // EN356 Road along south bottom
  dxf.line(ox - 2, oy + 5.5, ox + 33, oy + 5.5, 'TERRENO_LIMITES');
  dxf.line(ox - 2, oy + 1.5, ox + 33, oy + 1.5, 'TERRENO_LIMITES');
  dxf.line(ox - 2, oy + 3.5, ox + 33, oy + 3.5, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(ox + 15.5, oy + 3.5, 'ESTRADA NACIONAL EN356 (N.º 123 · FRENTE ~27,0 m)', 0.45, 'ARQ_COTAS_TEXTO', 'center');

  // Main House in L-shape on SW corner (9.60 x 4.25m + rear 4.20 x 5.20m = 108 m2 across 2 floors)
  const hx = ox + 2.2;
  const hy = oy + 7.2;
  dxf.lShapeHouseWalls(hx, hy, 0.3);
  dxf.text(hx + 4.8, hy + 2.2, 'MORADIA L (2 PISOS)', 0.34, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(hx + 4.8, hy + 1.3, '108,0 m2 (54 m2/piso)', 0.26, 'ARQ_COTAS_TEXTO', 'center');

  // 10 PV modules ONLY on our main L-house rear & south slopes (never on neighbor roofs!)
  for (let i = 0; i < 4; i++) {
    dxf.rect(hx + 0.6 + i * 1.9, hy + 2.7, 1.72, 1.13, 'ESP_SOLAR_6_4KWP');
    dxf.rect(hx + 0.6 + i * 1.9, hy + 1.3, 1.72, 1.13, 'ESP_SOLAR_6_4KWP');
  }
  dxf.rect(hx + 5.7, hy + 5.8, 1.72, 1.13, 'ESP_SOLAR_6_4KWP');
  dxf.rect(hx + 7.6, hy + 5.8, 1.72, 1.13, 'ESP_SOLAR_6_4KWP');

  // ANNEX 1: Garagem Fechada right of street wing (4.80 x 5.00 m = 24 m2)
  const gx = hx + 9.8; // ox + 12.0
  dxf.wallBox(gx, hy, 4.8, 5.0, 0.25, 'ARQ_PAREDES_EXT');
  dxf.text(gx + 2.4, hy + 2.8, 'ANEXO 1 GARAGEM', 0.3, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(gx + 2.4, hy + 1.9, '24,0 m2 · VE', 0.24, 'ESP_SOLAR_6_4KWP', 'center');
  for (let i = 0; i < 2; i++) {
    dxf.rect(gx + 0.55 + i * 1.9, hy + 3.2, 1.72, 1.13, 'ESP_SOLAR_6_4KWP');
    dxf.rect(gx + 0.55 + i * 1.9, hy + 1.85, 1.72, 1.13, 'ESP_SOLAR_6_4KWP');
  }

  // East EN356 Frontage Wall & Metal Gate (Foto 02: ~12.2m to east boundary)
  dxf.line(gx + 4.8, hy, ox + 29.0, hy, 'ARQ_PAREDES_EXT');
  dxf.line(gx + 5.2, hy, gx + 8.8, hy, 'ARQ_VAOS_CAIXILHARIA');
  dxf.text(gx + 7.0, hy + 0.65, 'PORTAO & MURO EN356 (FOTO 02)', 0.24, 'ARQ_COTAS_TEXTO', 'center');

  // ANNEX 2: Directly north behind main house rear wing (4.80 x 8.50 m = 41 m2)
  const ax2x = hx + 5.4;
  const ax2y = hy + 9.8; // oy + 17.0
  dxf.wallBox(ax2x, ax2y, 4.8, 8.5, 0.25, 'ARQ_PAREDES_EXT');
  dxf.text(ax2x + 2.4, ax2y + 4.8, 'ANEXO 2 (41 m2)', 0.28, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ax2x + 2.4, ax2y + 3.8, 'Adega + Tecnica', 0.24, 'ESP_SOLAR_6_4KWP', 'center');

  // Compact Patio & Pergola directly east of Annex 2 (preserving open east lawn)
  dxf.rect(ax2x + 5.0, ax2y, 4.2, 6.2, 'ARQ_MOBILIARIO_EQUIP');
  dxf.text(ax2x + 7.1, ax2y + 3.1, 'PERGOLA & PATIO', 0.25, 'ARQ_COTAS_TEXTO', 'center');

  // Open East Grass Garden Strip (Relvado Nascente observed in aerial 03)
  dxf.text(ox + 23.6, oy + 22.0, 'FAIXA AJARDINADA', 0.32, 'TERRENO_LIMITES', 'center');
  dxf.text(ox + 23.6, oy + 20.8, 'RELVADO NASCENTE', 0.28, 'TERRENO_LIMITES', 'center');

  // Underground 15,000 L Cistern at rear patio/orchard edge
  dxf.rect(ox + 15.0, oy + 27.5, 4.0, 2.2, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(ox + 17.0, oy + 28.6, 'CISTERNA 15 000 L', 0.26, 'ESP_AGUAS_PLUVIAIS', 'center');

  // Rainwater collector pipes -> cistern -> irrigation
  dxf.line(ax2x + 4.8, ax2y + 8.0, ox + 15.0, oy + 28.6, 'ESP_AGUAS_PLUVIAIS');
  dxf.line(ox + 17.0, oy + 29.7, ox + 17.0, oy + 46.0, 'ESP_AGUAS_PLUVIAIS');

  // 6 Raised Vegetable Beds in NE orchard section
  dxf.text(ox + 24.0, oy + 53.5, 'HORTA (6 CANTEIROS)', 0.30, 'ARQ_COTAS_TEXTO', 'center');
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      dxf.rect(ox + 21.0 + col * 3.2, oy + 44.0 + row * 2.6, 2.4, 1.1, 'ARQ_MOBILIARIO_EQUIP');
    }
  }

  // Orchard circles (west rear zone)
  const trees: [number, number, number][] = [
    [6.5, 36, 2.1],
    [13.5, 39, 2.3],
    [8.0, 47, 2.0],
    [15.0, 52, 2.2],
    [7.5, 58, 1.9],
    [14.5, 60, 2.1],
  ];
  for (const [tx, ty, tr] of trees) {
    dxf.circle(ox + tx, oy + ty, tr, 'TERRENO_LIMITES');
  }
  dxf.text(ox + 10.5, oy + 49.0, 'POMAR & OLIVAL (~1 150 m2)', 0.34, 'ARQ_COTAS_TEXTO', 'center');

  // Interpolated Boundary Dimensions
  dxf.dimHorizontal(ox + 2.0, ox + 29.0, oy + 67.5, oy + 66.0, '27,00 m Frente/Largura Media');
  dxf.dimVertical(oy + 7.0, oy + 66.0, ox + 0.5, ox + 2.0, '59,00 m Profundidade (~1 593 m2)');

  // North arrow
  dxf.circle(ox + 26.2, oy + 63.0, 1.2, 'LEGENDA_CAIXILHO');
  dxf.line(ox + 26.2, oy + 62.0, ox + 26.2, oy + 64.0, 'LEGENDA_CAIXILHO');
  dxf.line(ox + 26.2, oy + 64.0, ox + 25.7, oy + 63.2, 'LEGENDA_CAIXILHO');
  dxf.line(ox + 26.2, oy + 64.0, ox + 26.7, oy + 63.2, 'LEGENDA_CAIXILHO');
  dxf.text(ox + 26.2, oy + 61.0, 'N', 0.45, 'LEGENDA_CAIXILHO', 'center');

  dxf.titleBlock(ox, oy - 3.8, 31.0, 'DES. 01', 'PLANTA DE IMPLANTAÇÃO REAL INTERPOLADA', '1:200');
}

function drawPiso0(dxf: DxfWriter, ox: number, oy: number) {
  const t = 0.3;
  // L-shaped Main House Piso 0 (54 m2)
  dxf.lShapeHouseWalls(ox, oy, t);

  // Separates street right Divisão Ampla (31) from Dining/Kitchen Open Space (07/08)
  dxf.rect(ox + 5.25, oy + t, 0.12, 4.25 - t, 'ARQ_PAREDES_INT');
  // Structural Arch opening line at kitchen entrance (LEFT of rear wing looking from street)
  dxf.line(ox + 5.4 + t, oy + 4.25, ox + 9.6 - t, oy + 4.25, 'ARQ_MOBILIARIO_EQUIP');

  // Rear wing: WC Social (30) + Kitchen hearth LEFT & Dining/Sideboard RIGHT
  dxf.rect(ox + 5.4 + t, oy + 7.2, 2.0, 0.12, 'ARQ_PAREDES_INT');
  dxf.rect(ox + 7.4, oy + 7.2, 0.12, 9.45 - t - 7.2, 'ARQ_PAREDES_INT');

  // Kitchen induction counter & hearth on LEFT, dining on front/right
  dxf.rect(ox + 5.75, oy + 4.5, 0.75, 2.5, 'ARQ_MOBILIARIO_EQUIP');
  dxf.rect(ox + 5.75, oy + 7.5, 1.3, 1.5, 'ESP_AGUAS_PLUVIAIS');

  // Interior stair treads
  for (let i = 0; i < 7; i++) {
    dxf.line(ox + 5.5 + i * 0.25, oy + 2.75, ox + 5.5 + i * 0.25, oy + 3.95, 'ARQ_MOBILIARIO_EQUIP');
  }

  // 3 front EN356 doors
  dxf.doorHorizontal(ox + 1.2, oy + t, 0.9, true);
  dxf.doorHorizontal(ox + 3.6, oy + t, 0.9, true);
  dxf.doorHorizontal(ox + 6.4, oy + t, 0.9, true);
  dxf.windowHorizontal(ox + 5.4 + t, oy + 9.45 - t, 1.2, t);

  // Labels Main House P0
  dxf.text(ox + 2.65, oy + 2.3, 'SALA REFEICOES / OPEN SPACE', 0.21, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 2.65, oy + 1.8, '(Fotos 07 & 08) · 24,5 m2 total', 0.16, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 7.5, oy + 5.8, 'COZINHA (Arco/Lareira Esq.)', 0.19, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 7.4, oy + 1.6, 'DIVISAO LIVRE / VIGAS (31)', 0.20, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 7.4, oy + 1.15, '16,00 m2 + Escada Ext. (33)', 0.15, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 6.5, oy + 8.3, 'WC R/C (30)', 0.16, 'ESP_AGUAS_PLUVIAIS', 'center');

  // Exterior concrete staircase along East courtyard flank (photo 33)
  const stairX = ox + 9.8;
  dxf.rect(stairX - 0.15, oy + 2.3, 0.9, 2.8, 'ARQ_MOBILIARIO_EQUIP');
  for (let s = 0; s < 8; s++) {
    dxf.line(stairX - 0.15, oy + 2.5 + s * 0.32, stairX + 0.75, oy + 2.5 + s * 0.32, 'ARQ_MOBILIARIO_EQUIP');
  }
  dxf.text(stairX + 0.3, oy + 5.3, 'ESCADA EXT. P1 (33)', 0.13, 'ARQ_COTAS_TEXTO', 'center');

  // ANNEX 1: Garagem Fechada (4.80 x 5.00 m = 24 m2)
  const garX = ox + 10.9;
  dxf.wallBox(garX, oy, 4.8, 5.0, 0.25, 'ARQ_PAREDES_EXT');
  dxf.windowHorizontal(garX + 0.9, oy, 3.0, 0.25);
  dxf.text(garX + 2.4, oy + 2.8, 'ANEXO 1 · GARAGEM FECHADA', 0.20, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(garX + 2.4, oy + 2.3, '(Fotos 17/33) · 4,80 x 5,00 m = 24 m2', 0.15, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(garX + 2.4, oy + 1.8, 'Reboco Liso + Wallbox VE 7,4kW', 0.15, 'ESP_SOLAR_6_4KWP', 'center');

  // ANNEX 2: Adega Familiar + Sala Tecnica + Lavandaria (4.80 x 8.50 m = 41 m2)
  const ax2Y = oy + 9.9;
  dxf.wallBox(ox + 5.4, ax2Y, 4.8, 8.5, 0.25, 'ARQ_PAREDES_EXT');
  dxf.rect(ox + 5.65, ax2Y + 4.2, 4.3, 0.15, 'ARQ_PAREDES_INT');
  dxf.text(ox + 7.8, ax2Y + 6.4, 'ANEXO 2 · ADEGA & LAVANDARIA (32)', 0.17, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 7.8, ax2Y + 5.8, 'Saida Pomar · Lavagem Pluvial', 0.14, 'ESP_AGUAS_PLUVIAIS', 'center');
  dxf.text(ox + 7.8, ax2Y + 2.5, 'SALA TECNICA (14/15)', 0.17, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 7.8, ax2Y + 1.9, 'Inversor 6kW · 15kWh · AQS 270L', 0.14, 'ESP_SOLAR_6_4KWP', 'center');

  // Compact Pergola & Patio next to Annex 2 + Cistern
  dxf.rect(ox + 10.6, ax2Y, 4.6, 6.2, 'ARQ_MOBILIARIO_EQUIP');
  dxf.text(ox + 12.9, ax2Y + 3.2, 'PATIO & PERGOLA (16)', 0.17, 'ARQ_COTAS_TEXTO', 'center');
  dxf.rect(ox + 10.6, ax2Y + 6.8, 4.2, 2.1, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(ox + 12.7, ax2Y + 7.85, 'CISTERNA 15 000 L', 0.16, 'ESP_AGUAS_PLUVIAIS', 'center');

  dxf.dimHorizontal(ox, ox + 9.6, oy - 1.1, oy, '9,60 m (Moradia)');
  dxf.dimHorizontal(garX, garX + 4.8, oy - 1.1, oy, '4,80 m (Garagem)');
  dxf.dimVertical(oy, oy + 9.45, ox - 1.1, ox, '9,45 m (Corpo em L)');

  dxf.titleBlock(ox, oy - 4.8, 18.0, 'DES. 02', 'PLANTA PISO 0 — RÉS DO CHÃO + ESCADA EXT. + ANEXOS', '1:100');
}

function drawPiso1(dxf: DxfWriter, ox: number, oy: number) {
  const t = 0.3;
  dxf.lShapeHouseWalls(ox, oy, t);

  // Exterior stair landing (foto 33 -> Sala Entrada 04)
  dxf.rect(ox + 9.6, oy + 2.1, 1.0, 2.15, 'ARQ_MOBILIARIO_EQUIP');
  dxf.text(ox + 10.1, oy + 3.2, 'PATAMAR EXT.', 0.12, 'ARQ_COTAS_TEXTO', 'center');

  // Street Wing rooms: Sala Estar (05), Sala Entrada (04/06), Quarto 3
  dxf.rect(ox + 4.4, oy + t, 0.12, 4.25 - t * 2, 'ARQ_PAREDES_INT');
  dxf.rect(ox + 6.7, oy + t, 0.12, 4.25 - t * 2, 'ARQ_PAREDES_INT');

  // Rear Wing Master Suite Wing + Quarto 2
  dxf.rect(ox + 5.4 + t, oy + 4.25, 1.3, 0.12, 'ARQ_PAREDES_INT');
  dxf.rect(ox + 7.1, oy + 4.25, 0.12, 5.2 - t, 'ARQ_PAREDES_INT');
  dxf.rect(ox + 5.4 + t, oy + 6.9, 1.7, 0.12, 'ARQ_PAREDES_INT');

  // Front EN356 Sill Windows (Foto 01 & 05: strictly sill windows, zero balcony doors!)
  dxf.windowHorizontal(ox + 1.0, oy, 0.9, t);
  dxf.windowHorizontal(ox + 2.9, oy, 0.9, t);
  dxf.windowHorizontal(ox + 7.3, oy, 1.7, t);
  dxf.windowHorizontal(ox + 7.5, oy + 9.45 - t, 1.1, t);
  dxf.windowHorizontal(ox + 5.75, oy + 9.45 - t, 0.7, t);

  dxf.text(ox + 2.35, oy + 2.5, 'SALA ESTAR (Foto 05)', 0.20, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 2.35, oy + 2.0, '2 Janelas Peitoril · Pinho · 13,5 m2', 0.14, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 5.55, oy + 2.5, 'SALA ENTRADA', 0.17, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 5.55, oy + 2.0, '2 Portas Verdes (04/06)', 0.13, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 8.15, oy + 2.4, 'QUARTO 3 (10,0 m2)', 0.18, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 8.15, oy + 1.9, 'Janela Larga EN356', 0.14, 'ARQ_COTAS_TEXTO', 'center');

  dxf.text(ox + 6.25, oy + 5.6, 'CLOSET SUITE (09)', 0.15, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 6.25, oy + 5.1, 'Walk-in · 6,5 m2', 0.13, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 8.35, oy + 5.8, 'SUITE PRINCIPAL', 0.17, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 8.35, oy + 5.3, '(10/11) · 12,5 m2', 0.14, 'ARQ_COTAS_TEXTO', 'center');

  dxf.text(ox + 8.35, oy + 8.1, 'QUARTO 2 (12)', 0.16, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 8.35, oy + 7.6, '10,0 m2 · Janela Verde', 0.13, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 6.25, oy + 8.1, 'WC SUITE (13)', 0.16, 'ESP_AGUAS_PLUVIAIS', 'center');
  dxf.text(ox + 6.25, oy + 7.6, '5,0 m2 Privativo', 0.13, 'ESP_AGUAS_PLUVIAIS', 'center');

  dxf.doorHorizontal(ox + 7.05, oy + 5.2, 0.8, false);
  dxf.doorHorizontal(ox + 5.9, oy + 6.9, 0.75, true);

  dxf.dimHorizontal(ox, ox + 9.6, oy - 1.1, oy, '9,60 m Frente Piso 1');
  dxf.dimVertical(oy, oy + 9.45, ox - 1.1, ox, '9,45 m Corpo L (54,0 m2)');

  dxf.titleBlock(ox, oy - 4.8, 12.5, 'DES. 03', 'PLANTA PISO 1 — SUÍTE C/ CLOSET & QUARTOS', '1:100');
}

function drawAlcadoCorte(dxf: DxfWriter, ox: number, oy: number) {
  dxf.line(ox - 1, oy, ox + 36, oy, 'TERRENO_LIMITES');

  // Front Elevation: Main 2-story house (9.60m) + Garage Annex (4.80m) + East Wall & Gate (12.60m)
  dxf.rect(ox, oy, 9.6, 5.95, 'ARQ_PAREDES_EXT');
  dxf.polyline(
    [
      [ox - 0.25, oy + 5.95],
      [ox + 4.8, oy + 7.5],
      [ox + 9.85, oy + 5.95],
    ],
    true,
    'ARQ_PAREDES_EXT',
  );
  dxf.rect(ox + 0.9, oy + 6.2, 7.8, 0.9, 'ESP_SOLAR_6_4KWP');
  dxf.text(ox + 4.8, oy + 7.9, 'PAINEIS SOLARES COPLANARES (6,4 kWp)', 0.24, 'ESP_SOLAR_6_4KWP', 'center');

  dxf.line(ox - 0.25, oy + 5.9, ox + 9.85, oy + 5.9, 'ESP_AGUAS_PLUVIAIS');
  dxf.line(ox + 0.15, oy, ox + 0.15, oy + 5.9, 'ESP_AGUAS_PLUVIAIS');

  // 3 Front doors + 3 Sill Windows matching Foto 01
  dxf.rect(ox + 0.9, oy, 0.95, 2.15, 'ARQ_VAOS_CAIXILHARIA');
  dxf.rect(ox + 3.2, oy, 0.95, 2.15, 'ARQ_VAOS_CAIXILHARIA');
  dxf.rect(ox + 5.6, oy, 0.95, 2.15, 'ARQ_VAOS_CAIXILHARIA');
  dxf.line(ox + 5.4, oy + 2.4, ox + 9.6, oy + 2.4, 'ARQ_PAREDES_EXT');

  dxf.rect(ox + 0.9, oy + 3.6, 0.95, 1.35, 'ARQ_VAOS_CAIXILHARIA');
  dxf.rect(ox + 3.2, oy + 3.6, 0.95, 1.35, 'ARQ_VAOS_CAIXILHARIA');
  dxf.rect(ox + 6.3, oy + 3.6, 1.8, 1.25, 'ARQ_VAOS_CAIXILHARIA');

  // Garage Annex (4.80m) + East Wall & Gate (12.60m -> showing partial)
  dxf.rect(ox + 9.6, oy, 4.8, 3.1, 'ARQ_PAREDES_EXT');
  dxf.polyline(
    [
      [ox + 9.6, oy + 3.1],
      [ox + 12.0, oy + 4.0],
      [ox + 14.6, oy + 3.1],
    ],
    true,
    'ARQ_PAREDES_EXT',
  );
  dxf.rect(ox + 10.5, oy, 3.0, 2.45, 'ARQ_VAOS_CAIXILHARIA');
  dxf.rect(ox + 10.2, oy + 3.25, 3.6, 0.45, 'ESP_SOLAR_6_4KWP');

  // East Garden Wall & Gate along EN356 (Foto 02)
  dxf.rect(ox + 14.4, oy, 8.2, 1.45, 'ARQ_PAREDES_EXT');
  dxf.rect(ox + 15.1, oy, 2.4, 1.65, 'ARQ_VAOS_CAIXILHARIA');
  dxf.text(ox + 18.5, oy + 1.9, 'MURO & PORTAO JARDIM NASCENTE (FOTO 02)', 0.2, 'ARQ_COTAS_TEXTO', 'center');

  dxf.text(ox + 4.8, oy - 0.65, 'MORADIA EN356 (9,60 m)', 0.24, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(ox + 12.0, oy - 0.65, 'GARAGEM (4,80 m)', 0.22, 'ARQ_COTAS_TEXTO', 'center');

  dxf.dimVertical(oy, oy + 7.5, ox - 0.9, ox, '+7,50 m Cumeeira');

  // Cross-Section A-A'
  const sx = ox + 24.5;
  dxf.wallBox(sx, oy, 4.8, 5.95, 0.3, 'ARQ_PAREDES_EXT');
  dxf.rect(sx + 0.3, oy + 2.65, 4.2, 0.3, 'ARQ_PAREDES_INT');
  dxf.polyline(
    [
      [sx - 0.25, oy + 5.95],
      [sx + 2.4, oy + 7.5],
      [sx + 5.05, oy + 5.95],
    ],
    true,
    'ARQ_PAREDES_EXT',
  );
  dxf.text(sx + 2.4, oy + 1.3, 'PISO 0 (2,65 m)', 0.22, 'ARQ_COTAS_TEXTO', 'center');
  dxf.text(sx + 2.4, oy + 4.3, 'PISO 1 (2,60 m)', 0.22, 'ARQ_COTAS_TEXTO', 'center');

  dxf.rect(sx + 6.0, oy - 2.3, 3.2, 2.0, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(sx + 7.6, oy - 1.3, 'CISTERNA 15 000 L', 0.2, 'ESP_AGUAS_PLUVIAIS', 'center');
  dxf.line(sx + 5.05, oy + 5.95, sx + 6.0, oy + 5.95, 'ESP_AGUAS_PLUVIAIS');
  dxf.line(sx + 6.0, oy + 5.95, sx + 6.0, oy - 0.3, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(sx + 4.2, oy + 8.3, "CORTE A-A' + CISTERNA", 0.24, 'ARQ_COTAS_TEXTO', 'center');

  dxf.titleBlock(ox, oy - 4.8, 34.5, 'DES. 04', "ALÇADO EN356 COMPLETO & CORTE A-A'", '1:100');
}

function drawEletricaSolar(dxf: DxfWriter, ox: number, oy: number) {
  const t = 0.28;
  dxf.lShapeHouseWalls(ox, oy, t, 'ARQ_PAREDES_INT');
  dxf.wallBox(ox + 10.8, oy, 4.8, 5.0, 0.25, 'ARQ_PAREDES_INT'); // Garage Annex 1
  dxf.wallBox(ox + 5.4, oy + 9.9, 4.8, 8.5, 0.25, 'ARQ_PAREDES_INT'); // Annex 2

  // Solar Strings (10 modules house + 4 modules garage = 14 x 455 Wp = 6.37 kWp)
  for (let i = 0; i < 5; i++) {
    dxf.rect(ox + 0.7 + i * 1.75, oy + 2.5, 1.55, 1.1, 'ESP_SOLAR_6_4KWP');
    dxf.rect(ox + 0.7 + i * 1.75, oy + 1.1, 1.55, 1.1, 'ESP_SOLAR_6_4KWP');
  }
  for (let i = 0; i < 2; i++) {
    dxf.rect(ox + 11.4 + i * 1.8, oy + 2.8, 1.55, 1.1, 'ESP_SOLAR_6_4KWP');
    dxf.rect(ox + 11.4 + i * 1.8, oy + 1.4, 1.55, 1.1, 'ESP_SOLAR_6_4KWP');
  }
  dxf.text(ox + 4.8, oy + 4.65, 'STRING 1: 10 MODULOS (4,55 kWp)', 0.2, 'ESP_SOLAR_6_4KWP', 'center');
  dxf.text(ox + 13.2, oy + 5.4, 'STRING 2: 4 MODULOS (1,82 kWp)', 0.18, 'ESP_SOLAR_6_4KWP', 'center');

  // Annex 2 Technical Room: Hybrid Inverter 6 kW + Battery LFP 15 kWh + Backup
  const invX = ox + 7.2;
  const invY = oy + 12.2;
  dxf.rect(invX, invY, 2.2, 1.4, 'ESP_SOLAR_6_4KWP');
  dxf.text(invX + 1.1, invY + 0.85, 'INVERSOR HIBRIDO 6kW', 0.16, 'ESP_SOLAR_6_4KWP', 'center');
  dxf.text(invX + 1.1, invY + 0.35, '+ BATERIA LFP 15 kWh', 0.15, 'ESP_SOLAR_6_4KWP', 'center');

  // DC Bus from Strings to Hybrid Inverter
  dxf.polyline([[ox + 5.0, oy + 3.6], [ox + 5.0, oy + 12.9], [invX, oy + 12.9]], false, 'ESP_SOLAR_6_4KWP');
  dxf.polyline([[ox + 13.2, oy + 3.9], [ox + 13.2, oy + 12.5], [invX + 2.2, oy + 12.5]], false, 'ESP_SOLAR_6_4KWP');

  // QGBT Main Switchboard inside House R/C Entry
  const qx = ox + 5.65;
  const qy = oy + 1.2;
  dxf.rect(qx, qy, 1.2, 0.7, 'ESP_ELETRICA_QGBT');
  dxf.text(qx + 0.6, qy + 0.35, 'QGBT + ITED', 0.16, 'ESP_ELETRICA_QGBT', 'center');

  // AC Bus from Inverter Backup -> QGBT -> Loads
  dxf.polyline([[invX + 0.5, invY], [invX + 0.5, oy + 9.0], [qx + 0.6, oy + 9.0], [qx + 0.6, qy + 0.7]], false, 'ESP_ELETRICA_QGBT');

  // Wallbox VE 7.4 kW (32A dedicated circuit from QGBT to Garage Annex 1)
  dxf.rect(ox + 14.5, oy + 2.2, 0.7, 0.9, 'ESP_ELETRICA_QGBT');
  dxf.text(ox + 14.85, oy + 1.7, 'WALLBOX VE 7,4kW', 0.14, 'ESP_ELETRICA_QGBT', 'center');
  dxf.line(qx + 1.2, qy + 0.35, ox + 14.5, oy + 2.6, 'ESP_ELETRICA_QGBT');

  // Kitchen Induction 32A + AQS Heat Pump Circuit + Lighting Nodes
  dxf.circle(ox + 6.3, oy + 5.8, 0.35, 'ESP_ELETRICA_QGBT');
  dxf.text(ox + 7.1, oy + 5.8, 'INDUCAO 32A (Cozinha)', 0.15, 'ESP_ELETRICA_QGBT', 'left');
  dxf.line(qx + 0.2, qy + 0.7, ox + 6.3, oy + 5.45, 'ESP_ELETRICA_QGBT');

  dxf.circle(ox + 6.4, oy + 11.2, 0.35, 'ESP_ELETRICA_QGBT');
  dxf.text(ox + 6.4, oy + 10.5, 'B. CALOR AQS 270L (SG-Ready)', 0.14, 'ESP_ELETRICA_QGBT', 'center');

  // Unifilar Schematic Diagram to the Right
  const sx = ox + 17.5;
  dxf.rect(sx, oy + 1.0, 9.5, 16.5, 'LEGENDA_CAIXILHO');
  dxf.text(sx + 4.75, oy + 16.5, 'ESQUEMA UNIFILAR ELETRICO & UPAC 6,4 kWp', 0.24, 'ARQ_COTAS_TEXTO', 'center');
  const blocks: [string, number, string][] = [
    ['14 x 455Wp MODULOS (2 Strings DC 6mm2)', 14.5, 'ESP_SOLAR_6_4KWP'],
    ['PROT. DC (Seccionador + DPS Tipo I+II)', 12.6, 'ESP_SOLAR_6_4KWP'],
    ['INVERSOR HIBRIDO 6 kW + BATERIA 15 kWh LFP', 10.7, 'ESP_SOLAR_6_4KWP'],
    ['QGBT: Dif. 30mA + Corte Emergencia SCIE', 8.5, 'ESP_ELETRICA_QGBT'],
    ['C1 LED (10A) | C2 Tomadas (16A) | ITED Fibra', 6.4, 'ESP_ELETRICA_QGBT'],
    ['C3 Inducao (32A) | C4 AQS 270L (16A) | C5 AVAC (20A)', 4.4, 'ESP_ELETRICA_QGBT'],
    ['C6 WALLBOX SOLAR VE 7,4 kW (Anexo 1 Garagem)', 2.4, 'ESP_ELETRICA_QGBT'],
  ];
  blocks.forEach(([lbl, by, lay], idx) => {
    dxf.rect(sx + 0.6, oy + by, 8.3, 1.25, lay);
    dxf.text(sx + 4.75, oy + by + 0.62, lbl, 0.17, lay, 'center');
    if (idx > 0) {
      dxf.line(sx + 4.75, oy + blocks[idx - 1][1], sx + 4.75, oy + by + 1.25, lay);
    }
  });

  dxf.titleBlock(ox, oy - 4.8, 27.0, 'DES. 05', 'ESPECIALIDADE ELETRICIDADE, SOLAR 6,4 kWp, BATERIA 15 kWh & VE', '1:100');
}

function drawHidraulicaAguas(dxf: DxfWriter, ox: number, oy: number) {
  dxf.lShapeHouseWalls(ox, oy, 0.28, 'ARQ_PAREDES_INT');
  dxf.wallBox(ox + 10.8, oy, 4.8, 5.0, 0.25, 'ARQ_PAREDES_INT');
  dxf.wallBox(ox + 5.4, oy + 9.9, 4.8, 8.5, 0.25, 'ARQ_PAREDES_INT');

  // Roof Rainwater Gutters (~140 m2 catchment -> House 68m2 + Garage 27m2 + Annex 2 45m2)
  dxf.rect(ox - 0.15, oy - 0.15, 9.9, 4.55, 'ESP_AGUAS_PLUVIAIS');
  dxf.rect(ox + 10.65, oy - 0.15, 5.1, 5.3, 'ESP_AGUAS_PLUVIAIS');

  // Cistern 15 000 L north-east of Annex 2
  const cx = ox + 11.2;
  const cy = oy + 14.5;
  dxf.rect(cx, cy, 4.2, 2.3, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(cx + 2.1, cy + 1.35, 'CISTERNA 15 000 L', 0.2, 'ESP_AGUAS_PLUVIAIS', 'center');
  dxf.text(cx + 2.1, cy + 0.75, 'Filtro Vortice + First-Flush', 0.14, 'ESP_AGUAS_PLUVIAIS', 'center');

  // Downspouts & Collector Pipes -> Cistern
  dxf.polyline([[ox + 9.75, oy + 4.4], [ox + 10.8, oy + 15.6], [cx, oy + 15.6]], false, 'ESP_AGUAS_PLUVIAIS');
  dxf.polyline([[ox + 15.75, oy + 5.15], [ox + 15.75, oy + 14.5]], false, 'ESP_AGUAS_PLUVIAIS');
  dxf.line(ox + 10.2, oy + 15.6, cx, oy + 15.6, 'ESP_AGUAS_PLUVIAIS');

  // Annex 2 Hydropressor + Double Pipe Feed ("Água Não Potável" to WCs & Laundry)
  dxf.rect(ox + 6.0, oy + 12.0, 2.2, 1.3, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(ox + 7.1, oy + 12.65, 'HIDROPRESSOR AA/AB', 0.14, 'ESP_AGUAS_PLUVIAIS', 'center');
  dxf.line(cx, oy + 14.8, ox + 8.2, oy + 12.65, 'ESP_AGUAS_PLUVIAIS');
  // Branch down to WC R/C + WC Suite column + Patio/Irrigation north
  dxf.polyline([[ox + 7.1, oy + 12.0], [ox + 7.1, oy + 8.3], [ox + 6.2, oy + 8.3]], false, 'ESP_AGUAS_PLUVIAIS');
  dxf.line(cx + 2.1, cy + 2.3, cx + 2.1, oy + 20.5, 'ESP_AGUAS_PLUVIAIS');
  dxf.text(cx + 2.1, oy + 21.0, 'REGA GOTA-A-GOTA HORTA & POMAR', 0.17, 'ESP_AGUAS_PLUVIAIS', 'center');
  dxf.text(ox + 10.6, oy + 10.8, 'TORNEIRA PATIO (FOTO 16)', 0.14, 'ESP_AGUAS_PLUVIAIS', 'left');

  // Domestic Potable Cold + Hot AQS 270 L
  dxf.rect(ox + 8.4, oy + 10.6, 1.4, 1.1, 'ESP_TERMICA_AVAC');
  dxf.text(ox + 9.1, oy + 11.15, 'AQS 270L', 0.14, 'ESP_TERMICA_AVAC', 'center');
  dxf.polyline([[ox + 9.1, oy + 10.6], [ox + 9.1, oy + 6.2], [ox + 6.4, oy + 6.2]], false, 'ESP_TERMICA_AVAC');
  dxf.text(ox + 7.8, oy + 5.7, 'AQS Cozinha & 2 WCs', 0.14, 'ESP_TERMICA_AVAC', 'center');

  // Domestic Wastewater Drainage (PVC DN110 separated from rainwater -> EN356 inspection chambers)
  dxf.polyline(
    [[ox + 8.8, oy + 16.5], [ox + 9.9, oy + 16.5], [ox + 9.9, oy - 1.2], [ox + 2.0, oy - 1.2]],
    false,
    'ESP_ESGOTOS_DRENAGEM',
  );
  dxf.circle(ox + 9.9, oy + 8.2, 0.3, 'ESP_ESGOTOS_DRENAGEM');
  dxf.circle(ox + 9.9, oy + 0.5, 0.3, 'ESP_ESGOTOS_DRENAGEM');
  dxf.line(ox + 6.4, oy + 8.2, ox + 9.6, oy + 8.2, 'ESP_ESGOTOS_DRENAGEM');
  dxf.text(ox + 6.0, oy - 1.7, 'COLETOR ESGOTOS DOMESTICOS DN110 (SEPARATIVO) -> EN356', 0.17, 'ESP_ESGOTOS_DRENAGEM', 'center');

  // Hydraulic Balance Legend Box
  const bx = ox + 17.5;
  dxf.rect(bx, oy + 1.0, 9.5, 16.5, 'LEGENDA_CAIXILHO');
  dxf.text(bx + 4.75, oy + 16.5, 'QUADRO HIDRAULICO (EN 1717 / ANQIP 0701)', 0.23, 'ARQ_COTAS_TEXTO', 'center');
  const notes = [
    '1. Area Captacao Telhados: ~140 m2 (950mm/ano = 106 m3/ano)',
    '2. Cisterna Enterrada: 15 000 L c/ First-Flush & Vortice Inox',
    '3. Hidropressor Silencioso + Comutador Desconexao AA/AB',
    '4. Rede Dupla Pluvial: 2 Autoclismos + M. Roupa + Rega/Patio',
    '5. Agua Quente AQS: Bomba Calor 270 L (Multicamada PPR)',
    '6. Esgotos Separativos PVC DN90/110 + Caixa Gorduras',
  ];
  notes.forEach((n, idx) => {
    dxf.text(bx + 0.5, oy + 14.5 - idx * 2.1, n, 0.18, idx < 4 ? 'ESP_AGUAS_PLUVIAIS' : idx === 4 ? 'ESP_TERMICA_AVAC' : 'ESP_ESGOTOS_DRENAGEM');
  });

  dxf.titleBlock(ox, oy - 4.8, 27.0, 'DES. 06', 'ESPECIALIDADE HIDRAULICA: AGUAS, PLUVIAIS (15 000 L) & ESGOTOS', '1:100');
}

function drawTermicaEstabilidade(dxf: DxfWriter, ox: number, oy: number) {
  // Structural Footprint + ETICS Exterior Thermal Envelope + Multi-Split AVAC + Structural Lintels
  dxf.lShapeHouseWalls(ox, oy, 0.3, 'ESP_ESTRUTURA');
  // Continuous ETICS 60 mm outer insulation jacket line around main house
  const eticsOuter: [number, number][] = [
    [ox - 0.12, oy - 0.12],
    [ox + 9.72, oy - 0.12],
    [ox + 9.72, oy + 9.57],
    [ox + 5.28, oy + 9.57],
    [ox + 5.28, oy + 4.37],
    [ox - 0.12, oy + 4.37],
  ];
  dxf.polyline(eticsOuter, true, 'ESP_TERMICA_AVAC');
  dxf.text(ox + 4.8, oy - 0.65, 'ENVOLVENTE CONTINUA ETICS 60mm (REBOCO CAL, ZERO PEDRA)', 0.18, 'ESP_TERMICA_AVAC', 'center');

  // Structural elements: HEA 160 / Betão lintel Open Space R/C + Joist layout (barrotes)
  dxf.rect(ox + 5.35, oy + 4.1, 4.0, 0.22, 'ESP_ESTRUTURA');
  dxf.text(ox + 7.35, oy + 4.55, 'VIGA REFORCO OPEN SPACE HEA 160', 0.15, 'ESP_ESTRUTURA', 'center');
  for (let j = 0; j < 7; j++) {
    dxf.line(ox + 0.5, oy + 0.6 + j * 0.52, ox + 5.1, oy + 0.6 + j * 0.52, 'ESP_ESTRUTURA');
  }
  dxf.text(ox + 2.8, oy + 2.3, 'BARROTES MADEIRA TRATADOS', 0.16, 'ESP_ESTRUTURA', 'center');

  // AVAC Multi-Split A+++ Outdoor Unit + 4 Indoor Splits
  dxf.rect(ox + 9.8, oy + 7.5, 1.1, 0.55, 'ESP_TERMICA_AVAC');
  dxf.text(ox + 10.35, oy + 8.3, 'U. EXT. MULTI-SPLIT A+++', 0.14, 'ESP_TERMICA_AVAC', 'center');
  const splits: [number, number, string][] = [
    [1.8, 0.45, 'SPLIT SALA/R/C'],
    [1.8, 3.8, 'SPLIT SALA P1'],
    [8.2, 5.2, 'SPLIT SUITE'],
    [8.2, 8.6, 'SPLIT Q2'],
  ];
  for (const [sx, sy, lbl] of splits) {
    dxf.rect(ox + sx, oy + sy, 0.9, 0.28, 'ESP_TERMICA_AVAC');
    dxf.text(ox + sx + 0.45, oy + sy + 0.4, lbl, 0.13, 'ESP_TERMICA_AVAC', 'center');
    dxf.line(ox + 9.8, oy + 7.75, ox + sx + 0.45, oy + sy + 0.14, 'ESP_TERMICA_AVAC');
  }

  // Fireplace heat recovery unit (Kitchen left corner)
  dxf.rect(ox + 5.75, oy + 5.8, 0.9, 0.7, 'ESP_TERMICA_AVAC');
  dxf.text(ox + 6.2, oy + 6.75, 'RECUPERADOR CALOR', 0.14, 'ESP_TERMICA_AVAC', 'center');

  // Technical Table on the Right (REH / Thermal + Stability Specs)
  const tx = ox + 13.5;
  dxf.rect(tx, oy + 0.5, 13.0, 12.0, 'LEGENDA_CAIXILHO');
  dxf.text(tx + 6.5, oy + 11.4, 'ESPECIFICACOES TERMICAS (REH -> CLASSE A+) & ESTABILIDADE', 0.21, 'ARQ_COTAS_TEXTO', 'center');
  const rows = [
    ['PAREDES EXT:', 'Alvenaria rebocada + ETICS 60mm EPS/La Mineral (U=0,34 W/m2K)'],
    ['COBERTURA:', 'Telha lusa + Subtelha + XPS 80mm + La 60mm (U=0,27 W/m2K)'],
    ['CAIXILHARIA:', 'Corte termico verde-oliveira + Vidro 4/16/4 argon (Uw<=1,4)'],
    ['CLIMATIZACAO:', 'Multi-split Inverter A+++ (4 un.) + Recuperador Calor'],
    ['ESTABILIDADE:', 'Lintels HEA 160 no R/C + cinta coroamento + barrotes tratados'],
    ['SCIE CAT. 1:', 'Detetor fumo + Extintor 6kg ABC + Corte emergencia UPAC'],
  ];
  rows.forEach(([k, v], i) => {
    dxf.text(tx + 0.5, oy + 9.6 - i * 1.5, `${k} ${v}`, 0.17, i === 4 ? 'ESP_ESTRUTURA' : 'ESP_TERMICA_AVAC');
  });

  dxf.titleBlock(ox, oy - 4.8, 26.5, 'DES. 07', 'ESPECIALIDADE TERMICA (ETICS/REH), AVAC A+++ & ESTABILIDADE', '1:100');
}

export function generateCadDxf(id: CadDrawingId): string {
  const dxf = new DxfWriter();
  if (id === 'implantacao') {
    drawImplantacao(dxf, 0, 0);
  } else if (id === 'piso0') {
    drawPiso0(dxf, 0, 0);
  } else if (id === 'piso1') {
    drawPiso1(dxf, 0, 0);
  } else if (id === 'alcado') {
    drawAlcadoCorte(dxf, 0, 0);
  } else if (id === 'eletrica_solar') {
    drawEletricaSolar(dxf, 0, 0);
  } else if (id === 'hidraulica_aguas') {
    drawHidraulicaAguas(dxf, 0, 0);
  } else if (id === 'termica_estabilidade') {
    drawTermicaEstabilidade(dxf, 0, 0);
  } else {
    drawImplantacao(dxf, 0, 0);
    drawPiso0(dxf, 42, 12);
    drawPiso1(dxf, 66, 12);
    drawAlcadoCorte(dxf, 85, 12);
    drawEletricaSolar(dxf, 42, -22);
    drawHidraulicaAguas(dxf, 75, -22);
    drawTermicaEstabilidade(dxf, 108, -22);
  }
  return dxf.buildDxf();
}
