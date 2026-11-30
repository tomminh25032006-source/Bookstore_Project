// =====================================================================
// TẠO FILE WORD BÁO CÁO TỪ CÁC FILE MARKDOWN TRONG noi_dung/
// Chạy:  node cong_cu/tao_bao_cao.js   (hoặc npm run build)
// Kết quả: BaoCao_DoAn_PTTKHTTT.docx (cùng thư mục bao_cao)
//
// Cú pháp Markdown được hỗ trợ (xem HUONG_DAN_CHINH_SUA.md):
//   # Tên chương            -> "CHƯƠNG n. TÊN CHƯƠNG" (tự đánh số, sang trang mới)
//   #* Tên phần             -> tiêu đề cấp 1 không đánh số (vẫn có trong mục lục)
//   #! Tên                  -> tiêu đề phần đầu sách (không có trong mục lục)
//   ## / ### Tên            -> mục n.m / n.m.k (tự đánh số)     #### Tên -> tiêu đề nhỏ không số
//   ![Chú thích](đường/dẫn.png){#nhan ngang rong=14}  -> hình + chú thích "Hình n.k."
//   Bảng: Chú thích {#nhan}  (dòng ngay trên bảng)     -> "Bảng n.k."
//   <!-- cot: 10,30,60 -->  (ngay trên bảng)           -> tỉ lệ độ rộng cột (%)
//   [[nhan]]                                          -> chèn "Hình n.k" / "Bảng n.k" tương ứng
//   - gạch đầu dòng, "  - " cấp 2, "1. " danh sách số, > ghi chú, ``` khối mã
//   **đậm**, *nghiêng*, `mã`
//   <!-- ngat-trang -->, <!-- muc-luc -->, <!-- ds-hinh -->, <!-- ds-bang -->, <!-- bia -->
// =====================================================================
const fs = require('fs');
const path = require('path');
const D = require('docx');
const { xoayTrai } = require('./xoay_png');

const ROOT = path.resolve(__dirname, '..');
const ND = path.join(ROOT, 'noi_dung');
const OUT = path.join(ROOT, 'BaoCao_DoAn_PTTKHTTT.docx');
const INFO = require(path.join(ND, '00_thong_tin.js'));

const FONT = 'Times New Roman';
const PT = (n) => n * 2; // half-points
const CM = (n) => Math.round(n * 566.93); // twips
// Lề theo quy định trình bày văn bản: trên 2, dưới 2, trái 3, phải 2 (cm)
const MARGIN = { top: CM(2), bottom: CM(2), left: CM(3), right: CM(2) };
const PAGE_W = 11906, PAGE_H = 16838;
// Mọi trang đều dọc (in, đóng quyển không phải xoay trang). Sơ đồ lớn được xoay ảnh nằm ngang
// và đặt riêng một trang, không có chữ nằm ngang.
const TEXT_W = PAGE_W - MARGIN.left - MARGIN.right; // twips
const LINE = 312; // giãn dòng 1.3

// ---------------------------------------------------------------- đọc nội dung
const files = fs.readdirSync(ND).filter((f) => /^\d+.*\.md$/.test(f)).sort();
const lines = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(ND, f), 'utf8').replace(/\r\n/g, '\n');
  lines.push(...t.split('\n'), '');
}

// ---------------------------------------------------------------- lượt 1: đánh số nhãn
const labels = {};
(function scan() {
  let ch = 0, numbered = false, fig = 0, tab = 0;
  for (const ln of lines) {
    if (/^# (?!\*)/.test(ln)) { ch++; numbered = true; fig = 0; tab = 0; continue; }
    if (/^#[*!] /.test(ln)) { numbered = false; continue; }
    let m = ln.match(/^!\[(.*)\]\((.*)\)(\{(.*)\})?\s*$/);
    if (m) {
      fig++;
      const lab = (m[4] || '').match(/#([\w-]+)/);
      if (lab) labels[lab[1]] = numbered ? `Hình ${ch}.${fig}` : `Hình ${fig}`;
      continue;
    }
    m = ln.match(/^Bảng: (.*?)(\{#([\w-]+)\})?\s*$/);
    if (m) {
      tab++;
      if (m[3]) labels[m[3]] = numbered ? `Bảng ${ch}.${tab}` : `Bảng ${tab}`;
    }
  }
})();

// ---------------------------------------------------------------- chữ trong dòng
function runs(text, base = {}) {
  text = text.replace(/\[\[([\w-]+)\]\]/g, (m, k) => labels[k] || `[??${k}]`);
  const out = [];
  const re = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new D.TextRun({ text: text.slice(last, m.index), ...base }));
    const tok = m[0];
    if (tok.startsWith('***')) out.push(new D.TextRun({ text: tok.slice(3, -3), bold: true, italics: true, ...base }));
    else if (tok.startsWith('**')) out.push(new D.TextRun({ text: tok.slice(2, -2), bold: true, ...base }));
    else if (tok.startsWith('`')) out.push(new D.TextRun({ text: tok.slice(1, -1), font: 'Consolas', size: PT(11.5), ...base }));
    else out.push(new D.TextRun({ text: tok.slice(1, -1), italics: true, ...base }));
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(new D.TextRun({ text: text.slice(last), ...base }));
  return out;
}

// ---------------------------------------------------------------- ảnh
function pngSize(buf) { return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }; }
function imagePara(buf, widthCm, maxHcm) {
  const { w, h } = pngSize(buf);
  let wcm = widthCm, hcm = (wcm * h) / w;
  if (hcm > maxHcm) { hcm = maxHcm; wcm = (hcm * w) / h; }
  const px = (cm) => Math.round((cm / 2.54) * 96);
  return new D.Paragraph({
    alignment: D.AlignmentType.CENTER, keepNext: true,
    spacing: { before: 120, after: 60, line: 240 },
    children: [new D.ImageRun({ type: 'png', data: buf, transformation: { width: px(wcm), height: px(hcm) } })],
  });
}

// ---------------------------------------------------------------- bảng
function tableFrom(rows, widthsPct, textW) {
  const ncol = rows[0].length;
  let pct = widthsPct && widthsPct.length === ncol ? widthsPct : Array(ncol).fill(100 / ncol);
  const sum = pct.reduce((a, b) => a + b, 0);
  const cols = pct.map((p) => Math.floor((textW * p) / sum));
  cols[cols.length - 1] += textW - cols.reduce((a, b) => a + b, 0);
  // bảng trắng đen: viền đen, không tô nền hàng tiêu đề
  const border = { style: D.BorderStyle.SINGLE, size: 4, color: '000000' };
  const borders = { top: border, bottom: border, left: border, right: border };
  const trs = rows.map((r, i) => new D.TableRow({
    tableHeader: i === 0, cantSplit: true,
    children: r.map((c, j) => new D.TableCell({
      width: { size: cols[j], type: D.WidthType.DXA },
      borders,
      margins: { top: 50, bottom: 50, left: 90, right: 90 },
      verticalAlign: D.VerticalAlign.CENTER,
      children: String(c).split('<br>').map((part) => new D.Paragraph({
        alignment: i === 0 ? D.AlignmentType.CENTER : D.AlignmentType.LEFT,
        spacing: { before: 0, after: 0, line: 264 },
        children: runs(part.trim(), { size: PT(12), bold: i === 0 ? true : undefined }),
      })),
    })),
  }));
  return new D.Table({ width: { size: textW, type: D.WidthType.DXA }, columnWidths: cols, rows: trs });
}
const splitRow = (ln) => ln.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((s) => s.trim());

// ---------------------------------------------------------------- bìa
function cover() {
  const P = (text, o = {}) => new D.Paragraph({
    alignment: o.align || D.AlignmentType.CENTER,
    spacing: { before: o.before || 0, after: o.after || 0, line: o.line || 276 },
    children: [new D.TextRun({ text, font: FONT, size: PT(o.size || 13), bold: !!o.bold, italics: !!o.italic, allCaps: !!o.caps })],
  });
  const memberRows = [['STT', 'MSSV', 'Họ và tên'], ...INFO.thanhVien.map((m, i) => [String(i + 1), m.mssv, m.hoTen])];
  const cw = [800, 2200, 4000];
  const tbl = new D.Table({
    alignment: D.AlignmentType.CENTER,
    width: { size: cw.reduce((a, b) => a + b), type: D.WidthType.DXA }, columnWidths: cw,
    rows: memberRows.map((r, i) => new D.TableRow({
      children: r.map((c, j) => new D.TableCell({
        width: { size: cw[j], type: D.WidthType.DXA },
        borders: { top: { style: D.BorderStyle.NONE }, bottom: { style: D.BorderStyle.NONE }, left: { style: D.BorderStyle.NONE }, right: { style: D.BorderStyle.NONE } },
        children: [new D.Paragraph({ alignment: j === 2 ? D.AlignmentType.LEFT : D.AlignmentType.CENTER, spacing: { before: 30, after: 30 },
          children: [new D.TextRun({ text: c, font: FONT, size: PT(13), bold: i === 0 })] })],
      })),
    })),
  });
  return [
    P(INFO.boChuQuan, { size: 14, caps: true }),
    P(INFO.truong, { size: 14, bold: true, caps: true }),
    P(INFO.khoa, { size: 14, bold: true, caps: true }),
    P('──────── ✦ ────────', { size: 12, after: 600 }),
    P('BÁO CÁO ĐỒ ÁN HỌC PHẦN', { size: 22, bold: true, before: 900 }),
    P(INFO.hocPhan, { size: 16, bold: true, caps: true, before: 200, after: 500 }),
    P('ĐỀ TÀI', { size: 14, bold: true }),
    P(INFO.deTai, { size: 20, bold: true, caps: true, before: 120 }),
    P(INFO.deTaiPhu, { size: 14, italic: true, before: 100, after: 700 }),
    P(`Nhóm: ${INFO.nhom}`, { size: 14, bold: true, after: 120 }),
    tbl,
    P(`Giảng viên hướng dẫn: ${INFO.giangVien}`, { size: 14, before: 400 }),
    P(INFO.noiNgay, { size: 13, italic: true, before: 1300 }),
    new D.Paragraph({ children: [new D.PageBreak()] }),
  ];
}

// ---------------------------------------------------------------- dựng nội dung
const sections = [];
let cur = { children: [] };
function flush() { if (cur.children.length) sections.push(cur); cur = { children: [] }; }

let ch = 0, sec = 0, sub = 0, fig = 0, tab = 0, numbered = false;
let listInstance = 0;
let i = 0;
let pendingTableCaption = null, pendingWidths = null;
let firstChapterSeen = false;

function heading(text, level, opts = {}) {
  return new D.Paragraph({ heading: level, pageBreakBefore: !!opts.pageBreak, keepNext: true, children: runs(text) });
}
function bodyPara(text) {
  return new D.Paragraph({ style: 'ThanBai', children: runs(text) });
}

while (i < lines.length) {
  let ln = lines[i];
  const t = ln.trim();
  if (t === '') { i++; continue; }

  if (t === '<!-- bia -->') { cur.children.push(...cover()); i++; continue; }
  if (t === '<!-- ngat-trang -->') { cur.children.push(new D.Paragraph({ children: [new D.PageBreak()] })); i++; continue; }
  if (t === '<!-- muc-luc -->') {
    cur.children.push(new D.TableOfContents('Mục lục', { hyperlink: true, headingStyleRange: '1-3' }));
    i++; continue;
  }
  if (t === '<!-- ds-hinh -->' || t === '<!-- ds-bang -->') {
    const style = t.includes('hinh') ? 'ChuThichHinh' : 'ChuThichBang';
    cur.children.push(new D.TableOfContents('', { hyperlink: true, stylesWithLevels: [new D.StyleLevel(style, 1)] }));
    i++; continue;
  }
  let m = t.match(/^<!-- cot: ([\d.,\s]+) -->$/);
  if (m) { pendingWidths = m[1].split(',').map(Number); i++; continue; }
  if (/^<!--.*-->$/.test(t)) { i++; continue; } // ghi chú khác: bỏ qua, không in ra

  // ---- tiêu đề
  if (/^#! /.test(t)) {
    cur.children.push(new D.Paragraph({ style: 'TieuDeDau', pageBreakBefore: cur.children.length > 0, children: runs(t.slice(3).trim()) }));
    i++; continue;
  }
  if (/^#\* /.test(t)) {
    numbered = false; fig = 0; tab = 0;
    cur.children.push(heading(t.slice(3).trim().toUpperCase(), D.HeadingLevel.HEADING_1, { pageBreak: cur.children.length > 0 }));
    i++; continue;
  }
  if (/^# /.test(t)) {
    ch++; sec = 0; fig = 0; tab = 0; numbered = true;
    // chương đầu tiên: bắt đầu section mới để đánh số trang từ 1
    if (!firstChapterSeen) { firstChapterSeen = true; flush(); cur.restartNumbering = true; }
    cur.children.push(heading(`CHƯƠNG ${ch}. ${t.slice(2).trim().toUpperCase()}`, D.HeadingLevel.HEADING_1, { pageBreak: cur.children.length > 0 }));
    i++; continue;
  }
  if (/^## /.test(t)) {
    sec++; sub = 0;
    cur.children.push(heading(numbered ? `${ch}.${sec}. ${t.slice(3).trim()}` : t.slice(3).trim(), D.HeadingLevel.HEADING_2));
    i++; continue;
  }
  if (/^### /.test(t)) {
    sub++;
    cur.children.push(heading(numbered ? `${ch}.${sec}.${sub}. ${t.slice(4).trim()}` : t.slice(4).trim(), D.HeadingLevel.HEADING_3));
    i++; continue;
  }
  if (/^#### /.test(t)) {
    cur.children.push(new D.Paragraph({ style: 'TieuDeNho', keepNext: true, children: runs(t.slice(5).trim()) }));
    i++; continue;
  }

  // ---- hình
  m = t.match(/^!\[(.*)\]\((.*)\)(\{(.*)\})?$/);
  if (m) {
    const opts = m[4] || '';
    // "ngang": sơ đồ lớn -> xoay ảnh nằm ngang, đặt một mình một trang dọc (căn giữa trang)
    const land = /\bngang\b/.test(opts);
    const wOpt = opts.match(/rong=([\d.]+)/);
    const hOpt = opts.match(/cao=([\d.]+)/);
    fig++;
    const capLabel = numbered ? `Hình ${ch}.${fig}. ` : `Hình ${fig}. `;
    let buf = fs.readFileSync(path.join(ROOT, m[2]));
    if (land) { buf = xoayTrai(buf); flush(); }
    const maxW = 16;
    const maxH = hOpt ? Number(hOpt[1]) : land ? 23.5 : 21.5;
    cur.children.push(imagePara(buf, wOpt ? Math.min(Number(wOpt[1]), maxW) : maxW, maxH));
    cur.children.push(new D.Paragraph({ style: 'ChuThichHinh', children: [new D.TextRun({ text: capLabel, bold: true }), ...runs(m[1])] }));
    if (land) { cur.motHinh = true; flush(); }
    i++; continue;
  }

  // ---- chú thích bảng
  m = t.match(/^Bảng: (.*?)(\{#[\w-]+\})?$/);
  if (m) {
    tab++;
    pendingTableCaption = { label: numbered ? `Bảng ${ch}.${tab}. ` : '', text: m[1].trim() };
    i++; continue;
  }

  // ---- bảng
  if (t.startsWith('|')) {
    const rows = [];
    while (i < lines.length && lines[i].trim().startsWith('|')) {
      const r = splitRow(lines[i]);
      if (!r.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(r);
      i++;
    }
    if (pendingTableCaption) {
      // bảng không đánh số (phần kế hoạch đầu sách) dùng kiểu chữ giống hệt nhưng không vào Danh mục bảng
      const coSo = !!pendingTableCaption.label;
      cur.children.push(new D.Paragraph({ style: coSo ? 'ChuThichBang' : 'ChuThichBangKhongSo', keepNext: true,
        children: [...(coSo ? [new D.TextRun({ text: pendingTableCaption.label, bold: true })] : []), ...runs(pendingTableCaption.text)] }));
      pendingTableCaption = null;
    }
    cur.children.push(tableFrom(rows, pendingWidths, TEXT_W));
    cur.children.push(new D.Paragraph({ spacing: { before: 0, after: 60 }, children: [] }));
    pendingWidths = null;
    continue;
  }

  // ---- khối mã
  if (t.startsWith('```')) {
    i++;
    const code = [];
    while (i < lines.length && !lines[i].trim().startsWith('```')) { code.push(lines[i]); i++; }
    i++;
    code.forEach((c, k) => cur.children.push(new D.Paragraph({
      style: 'KhoiMa',
      spacing: { before: k === 0 ? 80 : 0, after: k === code.length - 1 ? 120 : 0, line: 240 },
      children: [new D.TextRun({ text: c.replace(/\t/g, '    ') || ' ' })],
    })));
    continue;
  }

  // ---- danh sách
  if (/^(\s*)- /.test(ln) || /^\d+\. /.test(t)) {
    listInstance++;
    while (i < lines.length && (/^(\s*)- /.test(lines[i]) || /^\d+\. /.test(lines[i].trim()))) {
      const L = lines[i];
      if (/^\d+\. /.test(L.trim())) {
        cur.children.push(new D.Paragraph({ style: 'DanhSach', numbering: { reference: 'so', level: 0, instance: listInstance }, children: runs(L.trim().replace(/^\d+\. /, '')) }));
      } else {
        const lvl = L.match(/^(\s*)/)[1].length >= 2 ? 1 : 0;
        cur.children.push(new D.Paragraph({ style: 'DanhSach', numbering: { reference: 'gach', level: lvl }, children: runs(L.trim().slice(2)) }));
      }
      i++;
    }
    continue;
  }

  // ---- ghi chú
  if (t.startsWith('> ')) {
    cur.children.push(new D.Paragraph({ style: 'GhiChu', children: runs(t.slice(2)) }));
    i++; continue;
  }

  // ---- đoạn văn (gộp các dòng liền nhau)
  const buf = [t];
  i++;
  while (i < lines.length && lines[i].trim() !== '' && !/^(#|!\[|\||```|- |\s+- |\d+\. |> |<!--|Bảng: )/.test(lines[i].trim())) { buf.push(lines[i].trim()); i++; }
  cur.children.push(bodyPara(buf.join(' ')));
}
flush();

// ---------------------------------------------------------------- tài liệu
const footer = new D.Footer({
  children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ children: [D.PageNumber.CURRENT], font: FONT, size: PT(12) })] })],
});
const doc = new D.Document({
  creator: INFO.nhomTacGia,
  title: `Báo cáo đồ án – ${INFO.deTai}`,
  styles: {
    default: {
      document: { run: { font: FONT, size: PT(13) }, paragraph: { spacing: { line: LINE } } },
      heading1: { run: { font: FONT, size: PT(16), bold: true, color: '000000' }, paragraph: { alignment: D.AlignmentType.CENTER, spacing: { before: 0, after: 360, line: 300 }, keepNext: true } },
      heading2: { run: { font: FONT, size: PT(14), bold: true, color: '000000' }, paragraph: { spacing: { before: 280, after: 120, line: 300 }, keepNext: true } },
      heading3: { run: { font: FONT, size: PT(13), bold: true, color: '000000' }, paragraph: { spacing: { before: 200, after: 100, line: 300 }, keepNext: true } },
    },
    paragraphStyles: [
      { id: 'ThanBai', name: 'Than bai', basedOn: 'Normal', run: { font: FONT, size: PT(13) }, paragraph: { alignment: D.AlignmentType.JUSTIFIED, indent: { firstLine: CM(1) }, spacing: { before: 0, after: 100, line: LINE } } },
      { id: 'DanhSach', name: 'Danh sach', basedOn: 'Normal', run: { font: FONT, size: PT(13) }, paragraph: { alignment: D.AlignmentType.JUSTIFIED, spacing: { before: 0, after: 60, line: LINE } } },
      { id: 'TieuDeNho', name: 'Tieu de nho', basedOn: 'Normal', run: { font: FONT, size: PT(13), bold: true, italics: true }, paragraph: { spacing: { before: 160, after: 80 } } },
      { id: 'TieuDeDau', name: 'Tieu de dau sach', basedOn: 'Normal', run: { font: FONT, size: PT(16), bold: true }, paragraph: { alignment: D.AlignmentType.CENTER, spacing: { before: 0, after: 360 } } },
      { id: 'ChuThichHinh', name: 'ChuThichHinh', basedOn: 'Normal', run: { font: FONT, size: PT(12), italics: true }, paragraph: { alignment: D.AlignmentType.CENTER, spacing: { before: 60, after: 240, line: 264 } } },
      { id: 'ChuThichBang', name: 'ChuThichBang', basedOn: 'Normal', run: { font: FONT, size: PT(12), italics: true }, paragraph: { alignment: D.AlignmentType.CENTER, spacing: { before: 160, after: 80, line: 264 } } },
      { id: 'ChuThichBangKhongSo', name: 'ChuThichBangKhongSo', basedOn: 'Normal', run: { font: FONT, size: PT(12), italics: true }, paragraph: { alignment: D.AlignmentType.CENTER, spacing: { before: 160, after: 80, line: 264 } } },
      { id: 'GhiChu', name: 'Ghi chu', basedOn: 'Normal', run: { font: FONT, size: PT(12), italics: true }, paragraph: { alignment: D.AlignmentType.JUSTIFIED, indent: { left: CM(0.6) }, spacing: { before: 60, after: 120, line: 288 } } },
      { id: 'KhoiMa', name: 'Khoi ma', basedOn: 'Normal', run: { font: 'Consolas', size: PT(10) }, paragraph: { shading: { type: D.ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' }, indent: { left: CM(0.3) } } },
    ],
  },
  numbering: {
    config: [
      { reference: 'gach', levels: [
        { level: 0, format: D.LevelFormat.BULLET, text: '–', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: CM(1.2), hanging: CM(0.5) } } } },
        { level: 1, format: D.LevelFormat.BULLET, text: '+', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: CM(1.9), hanging: CM(0.5) } } } },
      ] },
      { reference: 'so', levels: [
        { level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: CM(1.2), hanging: CM(0.6) } } } },
      ] },
    ],
  },
  sections: sections.map((s, k) => ({
    properties: {
      titlePage: k === 0, // trang bìa không có số trang
      verticalAlign: s.motHinh ? D.VerticalAlignSection.CENTER : undefined,
      page: {
        size: { width: PAGE_W, height: PAGE_H, orientation: D.PageOrientation.PORTRAIT },
        margin: MARGIN,
        // phần đầu sách đánh số La Mã (i, ii...), từ Chương 1 đánh số lại từ 1
        pageNumbers: k === 0 ? { start: 1, formatType: D.NumberFormat.LOWER_ROMAN }
          : s.restartNumbering ? { start: 1, formatType: D.NumberFormat.DECIMAL } : undefined,
      },
    },
    footers: { default: footer, first: new D.Footer({ children: [] }) },
    children: s.children,
  })),
});

D.Packer.toBuffer(doc).then((b) => {
  // file đang mở trong Word thì ghi ra tên khác: _ban_moi, _ban_moi_2, ...
  let out = OUT;
  for (let k = 0; ; k++) {
    out = k === 0 ? OUT : OUT.replace(/\.docx$/, k === 1 ? '_ban_moi.docx' : `_ban_moi_${k}.docx`);
    try { fs.writeFileSync(out, b); break; }
    catch (e) {
      if ((e.code !== 'EBUSY' && e.code !== 'EPERM') || k > 8) throw e;
      console.log('Đang mở trong Word, thử tên khác:', path.basename(out));
    }
  }
  fs.writeFileSync(path.join(ROOT, 'cong_cu', '.file_vua_tao'), out);
  console.log('Đã tạo', out, `(${sections.length} section, ${ch} chương)`);
});
