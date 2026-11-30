// =====================================================================
// VẼ SƠ ĐỒ CHO BÁO CÁO
// Mỗi sơ đồ mô tả trong so_do/src/<ten>.js (toạ độ, ký hiệu, nhãn).
// Chạy:  node cong_cu/ve_so_do.js            -> vẽ tất cả
//        node cong_cu/ve_so_do.js dfd_muc_dinh -> chỉ vẽ 1 sơ đồ
// Kết quả: so_do/png/<ten>.png (chèn vào Word), so_do/drawio/<ten>.drawio
//          (mở bằng https://app.diagrams.net để sửa tay nếu cần)
// =====================================================================
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'so_do', 'src');
const OUT_PNG = path.join(ROOT, 'so_do', 'png');
const OUT_SVG = path.join(ROOT, 'so_do', 'svg');
const OUT_DRAWIO = path.join(ROOT, 'so_do', 'drawio');

const FONT = 'Arial, Helvetica, sans-serif';
const COLORS = {
  line: '#1f2937',
  entityFill: '#eef3fb',
  processFill: '#fff8ec',
  storeFill: '#f1f7ef',
  bfdRoot: '#dbe7f7',
  bfdGroup: '#eef3fb',
  bfdLeaf: '#ffffff',
  tableHead: '#dbe7f7',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- hình học
function shapeOf(n) {
  if (n.type === 'process') return { kind: 'circle', cx: n.x, cy: n.y, r: n.r };
  return { kind: 'rect', x0: n.x - n.w / 2, y0: n.y - n.h / 2, x1: n.x + n.w / 2, y1: n.y + n.h / 2 };
}
function inside(s, p) {
  if (s.kind === 'circle') return Math.hypot(p[0] - s.cx, p[1] - s.cy) <= s.r;
  return p[0] >= s.x0 && p[0] <= s.x1 && p[1] >= s.y0 && p[1] <= s.y1;
}
// điểm trên đoạn a->b nơi đoạn đi ra khỏi hình s (a nằm trong s)
function exitPoint(s, a, b) {
  if (!inside(s, a)) return a;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    const p = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m];
    if (inside(s, p)) lo = m; else hi = m;
  }
  return [a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi];
}
function polyLen(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
function pointAt(pts, t) {
  const L = polyLen(pts) * t;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + seg >= L) {
      const k = seg === 0 ? 0 : (L - acc) / seg;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    }
    acc += seg;
  }
  return pts[pts.length - 1];
}

// ---------------------------------------------------------------- chữ
function textBlock(x, y, text, { size = 13, weight = 'normal', anchor = 'middle', lh = 1.22, halo = false, italic = false, fill = '#111827' } = {}) {
  const lines = String(text).split('\n');
  const total = (lines.length - 1) * size * lh;
  const y0 = y - total / 2 + size * 0.35;
  const style = halo ? ` paint-order="stroke" stroke="#ffffff" stroke-width="${Math.max(3, size * 0.32)}" stroke-linejoin="round"` : '';
  const tspans = lines.map((ln, i) => `<tspan x="${x}" y="${(y0 + i * size * lh).toFixed(1)}">${esc(ln)}</tspan>`).join('');
  return `<text font-family="${FONT}" font-size="${size}" font-weight="${weight}"${italic ? ' font-style="italic"' : ''} text-anchor="${anchor}" fill="${fill}"${style}>${tspans}</text>`;
}

// ---------------------------------------------------------------- nút
function drawNode(n) {
  const L = COLORS.line;
  switch (n.type) {
    case 'entity': {
      const x = n.x - n.w / 2, y = n.y - n.h / 2;
      let s = `<rect x="${x}" y="${y}" width="${n.w}" height="${n.h}" fill="${COLORS.entityFill}" stroke="${L}" stroke-width="1.8"/>`;
      if (n.dup) s += `<line x1="${x + n.w - 16}" y1="${y + n.h}" x2="${x + n.w}" y2="${y + n.h - 16}" stroke="${L}" stroke-width="1.4"/>`;
      return s + textBlock(n.x, n.y, n.label, { size: n.fs || 14, weight: 'bold' });
    }
    case 'process': {
      let s = `<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${COLORS.processFill}" stroke="${L}" stroke-width="1.8"/>`;
      const dy = n.r * 0.42;
      const half = Math.sqrt(n.r * n.r - dy * dy);
      s += `<line x1="${n.x - half}" y1="${n.y - dy}" x2="${n.x + half}" y2="${n.y - dy}" stroke="${L}" stroke-width="1.1"/>`;
      s += textBlock(n.x, n.y - dy - n.r * 0.24, n.num, { size: n.nfs || 13, weight: 'bold' });
      s += textBlock(n.x, n.y + n.r * 0.2, n.label, { size: n.fs || 13 });
      return s;
    }
    case 'store': {
      const x = n.x - n.w / 2, y = n.y - n.h / 2, idw = n.idw || 38;
      let s = `<rect x="${x}" y="${y}" width="${n.w}" height="${n.h}" fill="${COLORS.storeFill}" stroke="none"/>`;
      s += `<path d="M ${x + n.w} ${y} H ${x} V ${y + n.h} H ${x + n.w}" fill="none" stroke="${L}" stroke-width="1.8"/>`;
      s += `<line x1="${x + idw}" y1="${y}" x2="${x + idw}" y2="${y + n.h}" stroke="${L}" stroke-width="1.4"/>`;
      if (n.dup) s += `<line x1="${x + 6}" y1="${y}" x2="${x + 6}" y2="${y + n.h}" stroke="${L}" stroke-width="1.4"/>`;
      s += textBlock(x + idw / 2 + (n.dup ? 3 : 0), n.y, n.sid || n.id, { size: n.fs || 13, weight: 'bold' });
      s += textBlock(x + idw + (n.w - idw) / 2, n.y, n.label, { size: n.fs || 13 });
      return s;
    }
    case 'box': { // hộp chữ nhật (BFD), có thể bo góc
      const x = n.x - n.w / 2, y = n.y - n.h / 2;
      const fill = n.fill || '#ffffff';
      return `<rect x="${x}" y="${y}" width="${n.w}" height="${n.h}" rx="${n.rx || 0}" fill="${fill}" stroke="${L}" stroke-width="${n.sw || 1.4}"/>` +
        textBlock(n.x + (n.tdx || 0), n.y, n.label, { size: n.fs || 13, weight: n.bold ? 'bold' : 'normal', anchor: n.anchor || 'middle' });
    }
    case 'table': return drawTable(n);
    case 'text':
      return textBlock(n.x, n.y, n.label, { size: n.fs || 12, weight: n.bold ? 'bold' : 'normal', anchor: n.anchor || 'middle', italic: n.italic, fill: n.fill || '#111827' });
    case 'frame': {
      const x = n.x - n.w / 2, y = n.y - n.h / 2;
      return `<rect x="${x}" y="${y}" width="${n.w}" height="${n.h}" rx="6" fill="none" stroke="#6b7280" stroke-width="1" stroke-dasharray="5 4"/>`;
    }
    default: throw new Error('Không biết loại nút ' + n.type);
  }
}

// bảng cho lược đồ quan hệ: n.cols = [[ten, kieu, 'PK'|'FK'|'PK,FK'|''], ...]
const TABLE_ROW = 19, TABLE_HEAD = 26;
function tableSize(n) {
  return { w: n.w, h: TABLE_HEAD + n.cols.length * TABLE_ROW + 6 };
}
function drawTable(n) {
  const { w, h } = tableSize(n);
  const x = n.x - w / 2, y = n.y - h / 2;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff" stroke="${COLORS.line}" stroke-width="1.5"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${TABLE_HEAD}" fill="${COLORS.tableHead}" stroke="${COLORS.line}" stroke-width="1.5"/>`;
  s += textBlock(n.x, y + TABLE_HEAD / 2, n.label, { size: 13, weight: 'bold' });
  n.cols.forEach((c, i) => {
    const ry = y + TABLE_HEAD + 3 + i * TABLE_ROW + TABLE_ROW / 2;
    const [name, type, key] = c;
    const isPK = /PK/.test(key || '');
    s += textBlock(x + 8, ry, key || '', { size: 10.5, weight: 'bold', anchor: 'start', fill: isPK ? '#9a3412' : '#1d4ed8' });
    s += `<text font-family="${FONT}" font-size="12" x="${x + 44}" y="${ry + 4.2}" fill="#111827"${isPK ? ' text-decoration="underline" font-weight="bold"' : ''}>${esc(name)}</text>`;
    if (type) s += textBlock(x + w - 8, ry, type, { size: 11, anchor: 'end', fill: '#4b5563' });
  });
  return s;
}

// ---------------------------------------------------------------- cạnh
function edgeGeometry(e, nodes) {
  const A = nodes[e.from], B = nodes[e.to];
  if (!A || !B) throw new Error(`Cạnh ${e.from} -> ${e.to}: không thấy nút`);
  let sa = e.sa ? [...e.sa] : [A.x, A.y];
  let ea = e.ea ? [...e.ea] : [B.x, B.y];
  const mid = e.pts || [];
  if (e.off && !mid.length) {
    const dx = ea[0] - sa[0], dy = ea[1] - sa[1], L = Math.hypot(dx, dy);
    const nx = -dy / L * e.off, ny = dx / L * e.off;
    sa = [sa[0] + nx, sa[1] + ny];
    ea = [ea[0] + nx, ea[1] + ny];
  }
  const firstTarget = mid.length ? mid[0] : ea;
  const lastSource = mid.length ? mid[mid.length - 1] : sa;
  const p0 = exitPoint(shapeOf(A), sa, firstTarget);
  const p1 = exitPoint(shapeOf(B), ea, lastSource);
  return [p0, ...mid, p1];
}
function drawEdge(e, nodes) {
  const pts = edgeGeometry(e, nodes);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const dash = e.dash ? ' stroke-dasharray="6 4"' : '';
  const marker = e.noArrow ? '' : ` marker-end="url(#arrow)"`;
  const markerStart = e.both ? ` marker-start="url(#arrowStart)"` : '';
  let s = `<path d="${d}" fill="none" stroke="${COLORS.line}" stroke-width="${e.sw || 1.35}"${dash}${marker}${markerStart}/>`;
  // nhãn bản số ở hai đầu đường nối (lược đồ CSDL): e.l1 gần đầu, e.l2 gần cuối
  const endLabel = (p, q, txt, dn) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;
    const x = p[0] + ux * 14 + (-uy) * 9 * (dn || 1), y = p[1] + uy * 14 + ux * 9 * (dn || 1);
    return textBlock(x, y, txt, { size: 13, weight: 'bold', halo: true, fill: '#9a3412' });
  };
  if (e.l1) s += endLabel(pts[0], pts[1], e.l1, e.l1side);
  if (e.l2) s += endLabel(pts[pts.length - 1], pts[pts.length - 2], e.l2, e.l2side);
  if (e.label) {
    const fs = e.fs || 12;
    let anchor = e.anchor || 'middle';
    let lp;
    if (e.lp) lp = [...e.lp];
    else {
      lp = pointAt(pts, e.t == null ? 0.5 : e.t);
      // cặp mũi tên song song: tự đặt nhãn ra phía ngoài của mũi tên
      const side = e.side != null ? e.side : (e.off ? Math.sign(e.off) : 0);
      if (side) {
        const a = pts[0], b = pts[pts.length - 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
        const nx = -dy / L * side, ny = dx / L * side;
        const nl = String(e.label).split(/\n/).length;
        const hh = (nl * fs * 1.22) / 2;
        if (Math.abs(dx) >= Math.abs(dy)) lp = [lp[0], lp[1] + Math.sign(ny || 1) * (hh + 4)];
        else { lp = [lp[0] + Math.sign(nx || 1) * 6, lp[1]]; if (!e.anchor) anchor = nx > 0 ? 'start' : 'end'; }
      }
    }
    lp = [lp[0] + (e.ldx || 0), lp[1] + (e.ldy || 0)];
    s += textBlock(lp[0], lp[1], e.label, { size: fs, anchor, halo: true, italic: !!e.italic });
  }
  return { svg: s, pts };
}

// giao điểm của 2 đoạn thẳng (trả về t trên đoạn 1 hoặc null)
function segX(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  if (t <= 0.02 || t >= 0.98 || u <= 0.02 || u >= 0.98) return null;
  return t;
}
// tạo đường đi có "cầu vượt" tại chỗ cắt các đường đã vẽ trước; null nếu không cắt
function hopPath(pts, drawn) {
  const R = 6;
  let any = false;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ts = [];
    for (const other of drawn) for (let j = 1; j < other.length; j++) {
      const t = segX(a, b, other[j - 1], other[j]);
      if (t != null && t * L > R + 4 && (1 - t) * L > R + 4) ts.push(t);
    }
    ts.sort((x, y) => x - y);
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    // cầu luôn nhô lên phía trên (hoặc sang trái với đường dọc)
    const sweep = (ux > 0.01 || (Math.abs(ux) <= 0.01 && uy < 0)) ? 1 : 0;
    for (const t of ts) {
      any = true;
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      d += ` L ${(p[0] - ux * R).toFixed(1)} ${(p[1] - uy * R).toFixed(1)} A ${R} ${R} 0 0 ${sweep} ${(p[0] + ux * R).toFixed(1)} ${(p[1] + uy * R).toFixed(1)}`;
    }
    d += ` L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return any ? d : null;
}

// ---------------------------------------------------------------- SVG
function buildSvg(spec) {
  // cỡ chữ mặc định cho cả sơ đồ (nếu file mô tả có khai báo)
  if (spec.edgeFs) for (const e of spec.edges || []) e.fs = e.fs || spec.edgeFs;
  if (spec.nodeFs) for (const n of spec.nodes) if (n.type === 'process' || n.type === 'store') { n.fs = n.fs || spec.nodeFs; n.nfs = n.nfs || spec.nodeFs; }
  const nodes = {};
  for (const n of spec.nodes) {
    if (n.type === 'table') { const sz = tableSize(n); n.h = sz.h; }
    nodes[n.id] = n;
  }
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${spec.height}" viewBox="0 0 ${spec.width} ${spec.height}">`);
  parts.push(`<defs>
  <marker id="arrow" viewBox="0 0 10 10" refX="9.2" refY="5" markerWidth="8.5" markerHeight="8.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L10,5 L0,10 z" fill="${COLORS.line}"/></marker>
  <marker id="arrowStart" viewBox="0 0 10 10" refX="9.2" refY="5" markerWidth="8.5" markerHeight="8.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L10,5 L0,10 z" fill="${COLORS.line}"/></marker>
</defs>`);
  parts.push(`<rect width="100%" height="100%" fill="#ffffff"/>`);
  // nền (khung) vẽ trước
  for (const n of spec.nodes.filter((n) => n.type === 'frame')) parts.push(drawNode(n));
  // đường nối trơn (sơ đồ chức năng): spec.lines = [{ pts: [[x,y],...] }]
  for (const ln of spec.lines || []) {
    const d = ln.pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
    parts.push(`<path d="${d}" fill="none" stroke="${COLORS.line}" stroke-width="${ln.sw || 1.4}"${ln.arrow ? ' marker-end="url(#arrow)"' : ''}/>`);
  }
  // cạnh vẽ trước, nút vẽ đè lên, nhãn cạnh vẽ cuối cho dễ đọc
  // chỗ hai luồng cắt nhau: luồng vẽ sau có "cầu vượt" (nửa vòng tròn nhỏ) để thấy rõ không nối với nhau
  const edgeSvgs = [];
  const labelSvgs = [];
  const drawn = [];
  for (const e of spec.edges || []) {
    const { svg, pts } = drawEdge(e, nodes);
    let pathSvg = svg;
    const cut = svg.indexOf('<text');
    if (cut >= 0) { pathSvg = svg.slice(0, cut); labelSvgs.push(svg.slice(cut)); }
    const hopped = hopPath(pts, drawn);
    if (hopped) pathSvg = pathSvg.replace(/ d="[^"]*"/, ` d="${hopped}"`);
    edgeSvgs.push(pathSvg);
    drawn.push(pts);
  }
  parts.push(...edgeSvgs);
  for (const n of spec.nodes.filter((n) => n.type !== 'frame')) parts.push(drawNode(n));
  parts.push(...labelSvgs);
  parts.push('</svg>');
  return parts.join('\n');
}

// ---------------------------------------------------------------- draw.io
function buildDrawio(spec) {
  const cells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>'];
  const xml = (s) => esc(s).replace(/\n/g, '&#xa;');
  const nodes = {};
  for (const n of spec.nodes) nodes[n.id] = n;
  for (const n of spec.nodes) {
    let style, x, y, w, h, value = n.label || '';
    if (n.type === 'process') {
      w = h = n.r * 2; x = n.x - n.r; y = n.y - n.r;
      style = 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#fff8ec;strokeColor=#1f2937;fontFamily=Arial;fontSize=12;';
      value = `${n.num}\n${n.label}`;
    } else if (n.type === 'store') {
      w = n.w; h = n.h; x = n.x - w / 2; y = n.y - h / 2;
      style = 'shape=partialRectangle;whiteSpace=wrap;html=1;right=0;fillColor=#f1f7ef;strokeColor=#1f2937;fontFamily=Arial;fontSize=12;';
      value = `${n.sid || n.id}   ${n.label}`;
    } else if (n.type === 'entity') {
      w = n.w; h = n.h; x = n.x - w / 2; y = n.y - h / 2;
      style = 'rounded=0;whiteSpace=wrap;html=1;fontStyle=1;fillColor=#eef3fb;strokeColor=#1f2937;fontFamily=Arial;fontSize=13;';
    } else if (n.type === 'box') {
      w = n.w; h = n.h; x = n.x - w / 2; y = n.y - h / 2;
      style = `rounded=${n.rx ? 1 : 0};whiteSpace=wrap;html=1;fillColor=${n.fill || '#ffffff'};strokeColor=#1f2937;fontFamily=Arial;fontSize=12;${n.bold ? 'fontStyle=1;' : ''}`;
    } else if (n.type === 'table') {
      const sz = tableSize(n); w = sz.w; h = sz.h; x = n.x - w / 2; y = n.y - h / 2;
      style = 'swimlane;fontStyle=1;childLayout=stackLayout;horizontal=1;startSize=26;fillColor=#dbe7f7;strokeColor=#1f2937;fontFamily=Arial;fontSize=12;align=center;html=1;';
      cells.push(`<mxCell id="${n.id}" value="${xml(value)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
      n.cols.forEach((c, i) => {
        cells.push(`<mxCell id="${n.id}_c${i}" value="${xml(`${c[2] ? c[2] + '  ' : ''}${c[0]} : ${c[1]}`)}" style="text;html=1;align=left;verticalAlign=middle;spacingLeft=6;fontFamily=Arial;fontSize=11;${/PK/.test(c[2] || '') ? 'fontStyle=5;' : ''}" vertex="1" parent="${n.id}"><mxGeometry y="${26 + i * TABLE_ROW}" width="${w}" height="${TABLE_ROW}" as="geometry"/></mxCell>`);
      });
      continue;
    } else if (n.type === 'text') {
      w = 260; h = 40; x = n.x - w / 2; y = n.y - h / 2;
      style = 'text;html=1;align=center;verticalAlign=middle;fontFamily=Arial;fontSize=11;';
    } else if (n.type === 'frame') {
      w = n.w; h = n.h; x = n.x - w / 2; y = n.y - h / 2;
      style = 'rounded=1;dashed=1;fillColor=none;strokeColor=#6b7280;';
      value = '';
    }
    cells.push(`<mxCell id="${n.id}" value="${xml(value)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
  }
  (spec.lines || []).forEach((ln, i) => {
    const p = ln.pts;
    const mid = p.slice(1, -1).map((q) => `<mxPoint x="${q[0]}" y="${q[1]}"/>`).join('');
    cells.push(`<mxCell id="l${i}" value="" style="endArrow=none;html=1;rounded=0;strokeColor=#1f2937;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${p[0][0]}" y="${p[0][1]}" as="sourcePoint"/><mxPoint x="${p[p.length - 1][0]}" y="${p[p.length - 1][1]}" as="targetPoint"/>${mid ? `<Array as="points">${mid}</Array>` : ''}</mxGeometry></mxCell>`);
  });
  (spec.edges || []).forEach((e, i) => {
    const pts = edgeGeometry(e, nodes);
    const mid = e.pts || [];
    const style = `endArrow=${e.noArrow ? 'none' : 'block'};endFill=1;html=1;rounded=0;fontFamily=Arial;fontSize=11;strokeColor=#1f2937;${e.dash ? 'dashed=1;' : ''}`;
    const pointsXml = mid.length ? `<Array as="points">${mid.map((p) => `<mxPoint x="${p[0]}" y="${p[1]}"/>`).join('')}</Array>` : '';
    cells.push(`<mxCell id="e${i}" value="${xml(e.label || '')}" style="${style}" edge="1" parent="1" source="${e.from}" target="${e.to}"><mxGeometry relative="1" as="geometry"><mxPoint x="${pts[0][0]}" y="${pts[0][1]}" as="sourcePoint"/><mxPoint x="${pts[pts.length - 1][0]}" y="${pts[pts.length - 1][1]}" as="targetPoint"/>${pointsXml}</mxGeometry></mxCell>`);
  });
  return `<mxfile host="app.diagrams.net"><diagram name="${esc(spec.title || spec.name)}"><mxGraphModel dx="${spec.width}" dy="${spec.height}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${spec.width}" pageHeight="${spec.height}" math="0" shadow="0"><root>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
}

// ---------------------------------------------------------------- chạy
function findChrome() {
  const cands = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ];
  return cands.find((p) => fs.existsSync(p));
}

async function main() {
  const only = process.argv[2];
  for (const d of [OUT_PNG, OUT_SVG, OUT_DRAWIO]) fs.mkdirSync(d, { recursive: true });
  const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.js') && !f.startsWith('_'));
  const specs = [];
  for (const f of files) {
    const name = f.replace(/\.js$/, '');
    if (only && name !== only) continue;
    delete require.cache[require.resolve(path.join(SRC, f))];
    const spec = require(path.join(SRC, f));
    spec.name = name;
    specs.push(spec);
  }
  if (!specs.length) { console.log('Không có sơ đồ nào để vẽ'); return; }
  const puppeteer = require('puppeteer-core');
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  for (const spec of specs) {
    const svg = buildSvg(spec);
    fs.writeFileSync(path.join(OUT_SVG, spec.name + '.svg'), svg, 'utf8');
    fs.writeFileSync(path.join(OUT_DRAWIO, spec.name + '.drawio'), buildDrawio(spec), 'utf8');
    await page.setViewport({ width: spec.width, height: spec.height, deviceScaleFactor: spec.scale || 3 });
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}</style></head><body>${svg}</body></html>`);
    await page.screenshot({ path: path.join(OUT_PNG, spec.name + '.png'), clip: { x: 0, y: 0, width: spec.width, height: spec.height } });
    console.log('Đã vẽ', spec.name, `${spec.width}x${spec.height}`);
  }
  await browser.close();
}

module.exports = { buildSvg };
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
