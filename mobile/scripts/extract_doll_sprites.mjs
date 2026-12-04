import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const source = process.argv[2];
const outDir = path.resolve('assets/images/doll_layers');
if (!source) throw new Error('Pass the 1024px customization reference PNG path.');
fs.mkdirSync(outDir, { recursive: true });

function readPng(file) {
  const bytes = fs.readFileSync(file);
  let pos = 8, width, height, depth, colorType, interlace;
  const data = [];
  while (pos < bytes.length) {
    const length = bytes.readUInt32BE(pos); pos += 4;
    const type = bytes.toString('ascii', pos, pos + 4); pos += 4;
    const chunk = bytes.subarray(pos, pos + length); pos += length + 4;
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0); height = chunk.readUInt32BE(4);
      depth = chunk[8]; colorType = chunk[9]; interlace = chunk[12];
    } else if (type === 'IDAT') data.push(chunk);
    else if (type === 'IEND') break;
  }
  if (depth !== 8 || ![2, 6].includes(colorType) || interlace !== 0) {
    throw new Error(`Unsupported PNG format: depth=${depth}, type=${colorType}, interlace=${interlace}`);
  }
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = zlib.inflateSync(Buffer.concat(data));
  const pixels = Buffer.alloc(height * stride);
  let offset = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[offset++];
    for (let x = 0; x < stride; x++) {
      const value = raw[offset++], a = x >= channels ? pixels[y * stride + x - channels] : 0;
      const b = y ? pixels[(y - 1) * stride + x] : 0;
      const c = y && x >= channels ? pixels[(y - 1) * stride + x - channels] : 0;
      let predictor = 0;
      if (filter === 1) predictor = a;
      else if (filter === 2) predictor = b;
      else if (filter === 3) predictor = Math.floor((a + b) / 2);
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (filter !== 0) throw new Error(`Unknown PNG filter ${filter}`);
      pixels[y * stride + x] = (value + predictor) & 255;
    }
  }
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0, j = 0; i < pixels.length; i += channels, j += 4) {
    rgba[j] = pixels[i]; rgba[j + 1] = pixels[i + 1]; rgba[j + 2] = pixels[i + 2];
    rgba[j + 3] = channels === 4 ? pixels[i + 3] : 255;
  }
  return { width, height, rgba };
}

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, payload) {
  const name = Buffer.from(type), length = Buffer.alloc(4), crc = Buffer.alloc(4);
  length.writeUInt32BE(payload.length);
  crc.writeUInt32BE(crc32(Buffer.concat([name, payload])));
  return Buffer.concat([length, name, payload, crc]);
}
function writePng(file, width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const rows = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) rgba.copy(rows, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

const sheet = readPng(source);
if (sheet.width !== 1024 || sheet.height !== 1024) throw new Error('Expected the 1024x1024 doll customization sheet.');
fs.copyFileSync(source, path.join(outDir, 'reference-sheet.png'));
for (const file of fs.readdirSync(outDir)) {
  if (/^(face|hair)-\d{2}\.png$/.test(file)) fs.unlinkSync(path.join(outDir, file));
}

// Extract sprites into a shared transparent canvas. Flood-fill only neutral
// gray connected to a crop edge, preserving beige hair highlights and skin.
function extract(name, rect, target) {
  const [x0, y0, x1, y1] = rect, w = x1 - x0, h = y1 - y0;
  const crop = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) sheet.rgba.copy(crop, y * w * 4, ((y0 + y) * sheet.width + x0) * 4, ((y0 + y) * sheet.width + x1) * 4);
  const visited = new Uint8Array(w * h), queue = new Int32Array(w * h);
  let head = 0, tail = 0;
  const isBackdrop = i => {
    const r = crop[i * 4], g = crop[i * 4 + 1], b = crop[i * 4 + 2];
    return Math.min(r, g, b) > 165 && Math.max(r, g, b) - Math.min(r, g, b) < 15;
  };
  const push = i => { if (!visited[i] && isBackdrop(i)) { visited[i] = 1; queue[tail++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (head < tail) {
    const i = queue[head++], x = i % w, y = Math.floor(i / w);
    if (x) push(i - 1); if (x + 1 < w) push(i + 1);
    if (y) push(i - w); if (y + 1 < h) push(i + w);
  }
  for (let i = 0; i < w * h; i++) if (visited[i]) crop[i * 4 + 3] = 0;
  const [tw, th, dx, dy, dw, dh] = target;
  const output = Buffer.alloc(tw * th * 4);
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
    const fx = Math.max(0, Math.min(w - 1, (x + .5) * w / dw - .5));
    const fy = Math.max(0, Math.min(h - 1, (y + .5) * h / dh - .5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
    const tx = fx - x0, ty = fy - y0;
    const samples = [
      [y0 * w + x0, (1 - tx) * (1 - ty)],
      [y0 * w + x1, tx * (1 - ty)],
      [y1 * w + x0, (1 - tx) * ty],
      [y1 * w + x1, tx * ty],
    ];
    let alpha = 0, red = 0, green = 0, blue = 0;
    for (const [pixel, weight] of samples) {
      const i = pixel * 4, a = crop[i + 3] / 255 * weight;
      alpha += a;
      red += crop[i] * a; green += crop[i + 1] * a; blue += crop[i + 2] * a;
    }
    const ox = dx + x, oy = dy + y;
    if (alpha > 0 && ox >= 0 && oy >= 0 && ox < tw && oy < th) {
      const out = (oy * tw + ox) * 4;
      output[out] = Math.round(red / alpha);
      output[out + 1] = Math.round(green / alpha);
      output[out + 2] = Math.round(blue / alpha);
      output[out + 3] = Math.round(alpha * 255);
    }
  }
  writePng(path.join(outDir, `${name}.png`), tw, th, output);
}

const faces = [
  [590, 8, 737, 188], [739, 8, 884, 188], [886, 8, 1018, 188],
  [590, 190, 741, 354], [744, 190, 883, 354], [885, 190, 1018, 354],
  [222, 684, 366, 852], [365, 684, 509, 852], [240, 851, 382, 1022], [382, 850, 526, 1022],
];
faces.forEach((rect, i) => extract(`face-${String(i + 1).padStart(2, '0')}`, rect, [320, 384, 0, 0, 320, 384]));

const hair = [
  [520, 353, 645, 490], [646, 353, 785, 490], [786, 353, 891, 490], [892, 353, 1018, 490],
  [518, 508, 645, 690], [646, 508, 779, 690], [780, 508, 891, 690], [892, 508, 1018, 690],
];
hair.forEach((rect, i) => {
  extract(`hair-${String(i + 1).padStart(2, '0')}`, rect, [320, 384, 0, 0, 320, 384]);
});
console.log(`Created ${faces.length} face layers and ${hair.length} hair layers in ${outDir}`);
