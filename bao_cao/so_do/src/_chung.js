// Hàm dùng chung cho các file mô tả sơ đồ (file bắt đầu bằng "_" không bị vẽ)

// Tác nhân ngoài (hình chữ nhật)
const E = (id, x, y, label, o = {}) => ({ id, type: 'entity', x, y, w: o.w || 150, h: o.h || 50, label, ...o });
// Tiến trình (hình tròn): num = số hiệu, label = tên (động từ + bổ ngữ)
const P = (id, x, y, num, label, o = {}) => ({ id, type: 'process', x, y, r: o.r || 50, num, label, ...o });
// Kho dữ liệu (hình chữ nhật hở một đầu): sid = D1.., label = tên kho (danh từ)
// o.dup = true: bản vẽ lặp của kho (có thêm vạch dọc ở đầu)
const S = (id, x, y, sid, label, o = {}) => ({ id, type: 'store', x, y, w: o.w || 190, h: o.h || 34, ...o, label, sid });

// Luồng dữ liệu (mũi tên)
const F = (from, to, label, o = {}) => ({ from, to, label, ...o });

// Cặp luồng hai chiều giữa a và b: 2 mũi tên song song cách nhau "gap"
// la = nhãn a->b, lb = nhãn b->a ; o.ta/o.tb = vị trí nhãn (0..1) ; o.da/o.db = dời nhãn [dx,dy]
function PAIR(a, b, la, lb, o = {}) {
  const gap = o.gap || 9;
  const out = [];
  if (la) out.push({ from: a, to: b, label: la, off: gap, t: o.ta, ldx: (o.da || [])[0], ldy: (o.da || [])[1], lp: o.lpa, anchor: o.anca });
  if (lb) out.push({ from: b, to: a, label: lb, off: gap, t: o.tb, ldx: (o.db || [])[0], ldy: (o.db || [])[1], lp: o.lpb, anchor: o.ancb });
  return out;
}

// Mũi tên NGANG giữa hộp tác nhân (cạnh phải tại ex) và tiến trình (tâm px,py; bán kính r)
// inn = nhãn tác nhân -> tiến trình (vẽ phía trên), out = nhãn tiến trình -> tác nhân (vẽ phía dưới)
// side = 'left' khi tác nhân nằm bên trái tiến trình, 'right' khi nằm bên phải
function LANE(ent, ex, pid, px, py, r, inn, out, side = 'left', gap = 9) {
  const res = [];
  const both = inn && out;
  const yi = both ? py - gap : py, yo = both ? py + gap : py;
  const circEdge = (y) => side === 'left' ? px - Math.sqrt(Math.max(0, r * r - (y - py) ** 2)) : px + Math.sqrt(Math.max(0, r * r - (y - py) ** 2));
  const inside = (side === 'left' ? -6 : 6);
  const off = (s) => 4 + String(s).split('\n').length * 12 * 1.22 / 2; // khoảng cách nhãn tới mũi tên
  if (inn) {
    const ce = circEdge(yi);
    res.push({ from: ent, to: pid, sa: [ex + inside, yi], ea: [px, yi], label: inn, lp: [(ex + ce) / 2, yi - off(inn) + 1] });
  }
  if (out) {
    const ce = circEdge(yo);
    res.push({ from: pid, to: ent, sa: [px, yo], ea: [ex + inside, yo], label: out, lp: [(ex + ce) / 2, yo + off(out)] });
  }
  return res;
}

// Bố cục "bậc thang" cho DFD dưới đỉnh: tác nhân là hộp cao bên trái, các tiến trình xếp dọc,
// mỗi tiến trình nhận mũi tên NGANG từ tác nhân (không cắt nhau).
// cfg: { ent: {id, label, x0, x1}, px, r, y0, step, procs: [{id, num, label, inn, out, dy}] }
function LADDER(cfg) {
  const { ent, px, r = 44, y0 = 70, step = 130, procs } = cfg;
  const ys = [];
  let y = y0;
  procs.forEach((p, i) => { y = i === 0 ? y0 : y + (p.gapBefore || step); ys.push(y + (p.dy || 0)); });
  const nodes = [];
  const edges = [];
  const yTop = ys[0] - 45, yBot = ys[ys.length - 1] + 45;
  if (ent) nodes.push(E(ent.id, (ent.x0 + ent.x1) / 2, (yTop + yBot) / 2, ent.label, { w: ent.x1 - ent.x0, h: yBot - yTop }));
  procs.forEach((p, i) => {
    nodes.push(P(p.id, px, ys[i], p.num, p.label, { r }));
    if (ent && (p.inn || p.out)) edges.push(...LANE(ent.id, ent.x1, p.id, px, ys[i], r, p.inn, p.out));
  });
  return { nodes, edges, ys };
}

module.exports = { E, P, S, F, PAIR, LANE, LADDER };
