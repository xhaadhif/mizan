// Mizan — Zero-Dependency Minimal QR Code SVG Generator (Byte mode, Versions 1-6, ECC Level L)
(function () {
  'use strict';

  // Compact Reed-Solomon + QR Matrix implementation for short pairing URLs (up to ~130 chars)
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return Array.from(res.slice(data.length));
  }

  // Version specs for ECC Level L (single block for versions 1..5; 2 blocks for version 6)
  const VERSIONS = [
    null,
    { size: 21, dataBytes: 19, ecPerBlock: 7, blocks: 1, align: [] },
    { size: 25, dataBytes: 34, ecPerBlock: 10, blocks: 1, align: [6, 18] },
    { size: 29, dataBytes: 55, ecPerBlock: 15, blocks: 1, align: [6, 22] },
    { size: 33, dataBytes: 80, ecPerBlock: 20, blocks: 1, align: [6, 26] },
    { size: 37, dataBytes: 108, ecPerBlock: 26, blocks: 1, align: [6, 30] },
    { size: 41, dataBytes: 136, ecPerBlock: 18, blocks: 2, align: [6, 34] },
  ];

  // Format info bits for ECC L (01) and Mask 0..7 (precomputed BCH(15,5) ^ 0x5412)
  const FORMAT_BITS_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
  ];

  function encodeData(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    while (ver <= 6 && bytes.length + 2 > VERSIONS[ver].dataBytes) ver++;
    if (ver > 6) throw new Error('Text too long for QR');
    const spec = VERSIONS[ver];

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = spec.dataBytes * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      codewords.push(v);
    }
    let pad = 0;
    while (codewords.length < spec.dataBytes) {
      codewords.push(pad % 2 === 0 ? 0xec : 0x11);
      pad++;
    }

    // Split into blocks & compute RS ECC
    const blockSize = Math.floor(spec.dataBytes / spec.blocks);
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = codewords.slice(b * blockSize, (b + 1) * blockSize);
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ecPerBlock));
    }

    const finalBytes = [];
    for (let i = 0; i < blockSize; i++) {
      for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i]);
    }

    return { ver, spec, finalBytes };
  }

  function buildMatrix(text) {
    const { spec, finalBytes } = encodeData(text);
    const n = spec.size;
    const m = Array.from({ length: n }, () => new Int8Array(n)); // 0 empty, 1 dark, -1 light
    const reserved = Array.from({ length: n }, () => new Uint8Array(n));

    const setMod = (r, c, dark, isFunc) => {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      m[r][c] = dark ? 1 : -1;
      if (isFunc) reserved[r][c] = 1;
    };

    const drawFinder = (tr, tc) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = tr + r, cc = tc + c;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          const dark = (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          setMod(rr, cc, dark, true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Alignment patterns
    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if (reserved[ar][ac]) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
            setMod(ar + r, ac + c, dark, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      if (!reserved[6][i]) setMod(6, i, i % 2 === 0, true);
      if (!reserved[i][6]) setMod(i, 6, i % 2 === 0, true);
    }

    // Reserve format areas + dark module
    for (let i = 0; i < 9; i++) {
      if (!reserved[8][i]) reserved[8][i] = 1;
      if (!reserved[i][8]) reserved[i][8] = 1;
    }
    for (let i = n - 8; i < n; i++) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
    setMod(n - 8, 8, true, true);

    // Place data bits in zigzag
    const dataBits = [];
    for (const b of finalBytes) {
      for (let i = 7; i >= 0; i--) dataBits.push((b >> i) & 1);
    }

    const maskId = 0; // (r + c) % 2 === 0
    let bitIdx = 0;
    let upward = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < n; step++) {
        const r = upward ? n - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!reserved[r][c]) {
            let bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
            if ((r + c) % 2 === 0) bit ^= 1;
            m[r][c] = bit ? 1 : -1;
          }
        }
      }
      upward = !upward;
    }

    // Write format info
    const fmt = FORMAT_BITS_L[maskId];
    for (let i = 0; i < 15; i++) {
      const bit = ((fmt >> i) & 1) === 1;
      if (i < 6) setMod(i, 8, bit, true);
      else if (i < 8) setMod(i + 1, 8, bit, true);
      else setMod(n - 15 + i, 8, bit, true);

      if (i < 8) setMod(8, n - 1 - i, bit, true);
      else if (i < 9) setMod(8, 15 - i, bit, true);
      else setMod(8, 15 - i - 1, bit, true);
    }

    return m;
  }

  function toSVG(text, sizePx) {
    const matrix = buildMatrix(text);
    const n = matrix.length;
    const quiet = 3;
    const total = n + quiet * 2;
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          d += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    const sz = sizePx || 168;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sz}" height="${sz}" shape-rendering="crispEdges" role="img" aria-label="Wi-Fi Sync QR Code"><rect width="${total}" height="${total}" rx="2" fill="#ffffff"/><path d="${d}" fill="#09090B"/></svg>`;
  }

  window.MizanQR = { toSVG };
})();
