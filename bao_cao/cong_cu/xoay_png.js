// Xoay ảnh PNG 90° ngược chiều kim đồng hồ (đầu sơ đồ quay về phía gáy khi đóng quyển).
// Dùng cho sơ đồ lớn đặt nằm ngang trên trang dọc. Hỗ trợ PNG 8 bit RGB / RGBA, không interlace
// (đúng loại ảnh do ve_so_do.js tạo ra).
const zlib = require('zlib');

const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function docPng(buf) {
  if (!buf.subarray(0, 8).equals(SIG)) throw new Error('Không phải file PNG');
  let p = 8, ihdr = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('latin1', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') ihdr = data;
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const w = ihdr.readUInt32BE(0), h = ihdr.readUInt32BE(4);
  const depth = ihdr[8], color = ihdr[9], interlace = ihdr[12];
  if (depth !== 8 || (color !== 2 && color !== 6) || interlace !== 0) {
    throw new Error(`PNG chưa hỗ trợ (bit ${depth}, màu ${color}, interlace ${interlace})`);
  }
  const bpp = color === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const px = Buffer.alloc(stride * h);
  // bỏ bộ lọc từng dòng (None, Sub, Up, Average, Paeth)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1, dst = y * stride, prev = dst - stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? px[dst + i - bpp] : 0;
      const b = y > 0 ? px[prev + i] : 0;
      const c = y > 0 && i >= bpp ? px[prev + i - bpp] : 0;
      let v = raw[src + i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[dst + i] = v & 255;
    }
  }
  return { w, h, bpp, color, px };
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
  return Buffer.concat([head, data, crc]);
}

// điểm (x, y) của ảnh gốc -> (y, w - 1 - x) của ảnh mới: cạnh trên của sơ đồ thành cạnh trái
function xoayTrai(buf) {
  const { w, h, bpp, color, px } = docPng(buf);
  const nw = h, nh = w, nstride = nw * bpp;
  const raw = Buffer.alloc((nstride + 1) * nh); // mỗi dòng: 1 byte bộ lọc (0) + điểm ảnh
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = (y * w + x) * bpp;
      const d = (w - 1 - x) * (nstride + 1) + 1 + y * bpp;
      for (let k = 0; k < bpp; k++) raw[d + k] = px[s + k];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(nw, 0);
  ihdr.writeUInt32BE(nh, 4);
  ihdr[8] = 8; ihdr[9] = color; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([SIG, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

module.exports = { xoayTrai };
