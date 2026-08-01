/**
 * 生成小程序 TabBar 图标（纯 Node.js，零依赖）
 * 输出 81x81 PNG 到 static/images/
 */
const fs = require('fs');
const zlib = require('zlib');

// PNG 编码器
function createPNG(width, height, drawFn) {
  const buf = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    buf[y * (width * 4 + 1)] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      const idx = y * (width * 4 + 1) + 1 + x * 4;
      const [r, g, b, a] = drawFn(x, y, width, height);
      buf[idx] = r; buf[idx + 1] = g; buf[idx + 2] = b; buf[idx + 3] = a;
    }
  }
  return buf;
}

function encodePNG(width, height, pixelData) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type (RGBA)
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const ihdrChunk = createChunk('IHDR', ihdr);

  // IDAT
  const compressed = zlib.deflateSync(pixelData);
  const idatChunk = createChunk('IDAT', compressed);

  // IEND
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeB = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeB, data]);
  const crc = crc32(crcInput);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc, 0);
  return Buffer.concat([len, typeB, data, crcBuf]);
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

const SIZE = 81;
const dir = 'F:/wudong-group3/miniprogram-homestay/static/images';

// ===== 民宿图标（小房子） =====
function drawHome(x, y, w, h, active) {
  const cx = w / 2, cy = h / 2;
  // 屋顶三角形
  const roofY = h * 0.18;
  const inRoof = y >= roofY && y <= cy &&
    Math.abs(x - cx) / (w * 0.38) + (y - roofY) / (cy - roofY) <= 1.1;
  // 墙体
  const inWall = y >= cy && y <= h * 0.82 && x >= w * 0.22 && x <= w * 0.78;
  // 门
  const inDoor = y >= h * 0.55 && y <= h * 0.82 && x >= w * 0.38 && x <= w * 0.62;
  // 窗户
  const inWin = y >= cy + 2 && y <= h * 0.45 && x >= w * 0.55 && x <= w * 0.72;

  if (inDoor) return active ? [255, 255, 255, 120] : [240, 240, 240, 150];
  if (inWin) return active ? [255, 255, 255, 100] : [220, 220, 220, 120];
  if (inRoof || inWall) return active ? [31, 95, 168, 255] : [140, 140, 140, 255];
  return [0, 0, 0, 0];
}

// ===== 订单图标（文档列表） =====
function drawOrder(x, y, w, h, active) {
  const pad = w * 0.2;
  // 主体矩形
  const inBody = y >= h * 0.15 && y <= h * 0.88 && x >= pad && x <= w - pad;
  // 顶部折角
  const inFold = y >= h * 0.08 && y <= h * 0.22 && x >= w * 0.55 && x <= w - pad;
  // 横线1-3
  const l1 = Math.abs(y - h * 0.35) < 2 && x >= pad + 8 && x <= w * 0.60;
  const l2 = Math.abs(y - h * 0.52) < 2 && x >= pad + 8 && x <= w * 0.70;
  const l3 = Math.abs(y - h * 0.69) < 2 && x >= pad + 8 && x <= w * 0.50;

  if (inFold) return active ? [24, 80, 140, 255] : [130, 130, 130, 255];
  if (l1 || l2 || l3) return active ? [255, 255, 255, 180] : [240, 240, 240, 180];
  if (inBody) return active ? [31, 95, 168, 255] : [140, 140, 140, 255];
  return [0, 0, 0, 0];
}

// ===== 收藏图标（心形） =====
function drawHeart(x, y, w, h, active) {
  const cx = w / 2, cy = h * 0.42;
  const sx = (x - cx) / w;
  const sy = (y - cy) / h;
  // 心形公式: (x^2 + y^2 - 1)^3 - x^2*y^3 <= 0（近似）
  const rx = Math.abs(sx) * 2.8;
  const ry = sy * 3.2;
  const val = Math.pow(rx * rx + ry * ry - 1, 3) - rx * rx * ry * ry * ry;
  const inHeart = val <= 0.05 && ry < 0.85;

  if (inHeart) return active ? [232, 93, 47, 255] : [160, 160, 160, 255];
  return [0, 0, 0, 0];
}

function makeIcon(name, drawFn) {
  // normal (灰色)
  const normal = createPNG(SIZE, SIZE, (x, y, w, h) => drawFn(x, y, w, h, false));
  fs.writeFileSync(dir + '/tab-' + name + '.png', encodePNG(SIZE, SIZE, normal));

  // active (蓝色)
  const active = createPNG(SIZE, SIZE, (x, y, w, h) => drawFn(x, y, w, h, true));
  fs.writeFileSync(dir + '/tab-' + name + '-active.png', encodePNG(SIZE, SIZE, active));

  console.log('✓ tab-' + name + '.png / tab-' + name + '-active.png');
}

makeIcon('home', drawHome);
makeIcon('order', drawOrder);
makeIcon('collect', drawHeart);
console.log('Done - 6 icons generated');
