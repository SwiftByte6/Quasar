/**
 * Standard ISO/IEC 18004 Byte-mode QR Code Generator (Versions 1–6, ECC Level M).
 * Produces genuinely scannable QR matrices with Reed-Solomon error correction
 * and BCH format information — zero external dependencies.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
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

function rsRemainder(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// Version specs for ECC Level M: [totalDataCodewords, ecPerBlock, blocks, alignPositions]
const VERSION_M_SPECS = [
  null,
  { dataBytes: 16, ecPerBlock: 10, blocks: 1, align: [] },
  { dataBytes: 28, ecPerBlock: 16, blocks: 1, align: [6, 18] },
  { dataBytes: 44, ecPerBlock: 26, blocks: 1, align: [6, 22] },
  { dataBytes: 64, ecPerBlock: 18, blocks: 2, align: [6, 26] },
  { dataBytes: 86, ecPerBlock: 24, blocks: 2, align: [6, 30] },
  { dataBytes: 108, ecPerBlock: 16, blocks: 4, align: [6, 34] },
];

function encodeByteMode(bytes) {
  // Byte mode takes 4-bit mode (0100) + 8-bit count + payload bytes + 4-bit terminator (~2 bytes overhead)
  let version = 1;
  while (version < VERSION_M_SPECS.length && bytes.length + 2 > VERSION_M_SPECS[version].dataBytes) {
    version++;
  }
  if (version >= VERSION_M_SPECS.length) {
    version = VERSION_M_SPECS.length - 1;
  }

  const spec = VERSION_M_SPECS[version];
  const maxBytes = spec.dataBytes - 2;
  const payload = bytes.slice(0, maxBytes);

  const bits = [];
  const pushBits = (val, count) => {
    for (let i = count - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);

  const totalDataBits = spec.dataBytes * 8;
  const termLen = Math.min(4, totalDataBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    codewords.push(val);
  }

  const padCycle = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < spec.dataBytes) {
    codewords.push(padCycle[padIdx % 2]);
    padIdx++;
  }

  // Split into RS blocks & interleave
  const blockSize = Math.floor(spec.dataBytes / spec.blocks);
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let b = 0; b < spec.blocks; b++) {
    const slice = Uint8Array.from(codewords.slice(offset, offset + blockSize));
    offset += blockSize;
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
  }

  const interleaved = [];
  for (let i = 0; i < blockSize; i++) {
    for (let b = 0; b < spec.blocks; b++) interleaved.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) interleaved.push(ecBlocks[b][i]);
  }

  return { version, spec, stream: interleaved };
}

function formatInfoBits(mask) {
  // ECC Level M = 00
  const data = (0b00 << 3) | (mask & 0b111);
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function createEmptyGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill(false));
}

function placeFunctionPatterns(version, spec) {
  const size = 17 + 4 * version;
  const modules = createEmptyGrid(size);
  const isFunc = createEmptyGrid(size);

  const setFunc = (r, c, val) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = val;
    isFunc[r][c] = true;
  };

  // Finder patterns + white separators
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = r0 + dr;
        const cc = c0 + dc;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const border = inBox && (dr === 0 || dr === 6 || dc === 0 || dc === 6);
        const inner = inBox && dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(rr, cc, border || inner);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  for (const ar of spec.align) {
    for (const ac of spec.align) {
      if ((ar < 9 && ac < 9) || (ar < 9 && ac >= size - 8) || (ar >= size - 8 && ac < 9)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFunc(ar + dr, ac + dc, on);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Dark module
  setFunc(size - 8, 8, true);

  // Reserve format info cells
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      isFunc[8][i] = true;
      isFunc[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    isFunc[8][size - 1 - i] = true;
    if (i < 7) isFunc[size - 1 - i][8] = true;
  }

  return { size, modules, isFunc };
}

function drawFormatInfo(modules, size, mask) {
  const bits = formatInfoBits(mask);
  const bit = (idx) => ((bits >> idx) & 1) === 1;

  // Copy 1 (top-left)
  const copy1Coords = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = copy1Coords[i];
    modules[r][c] = bit(14 - i);
  }

  // Copy 2 (bottom-left vertical bits 14..8, top-right horizontal bits 7..0)
  for (let i = 0; i < 7; i++) {
    modules[size - 1 - i][8] = bit(14 - i);
  }
  for (let i = 0; i < 8; i++) {
    modules[8][size - 8 + i] = bit(7 - i);
  }
}

function applyMaskPattern(modules, isFunc, size, mask) {
  const masked = modules.map((row) => [...row]);
  const cond = (r, c) => {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  };
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunc[r][c] && cond(r, c)) masked[r][c] = !masked[r][c];
    }
  }
  drawFormatInfo(masked, size, mask);
  return masked;
}

function scorePenalty(grid) {
  const n = grid.length;
  let score = 0;
  // Rule 1: adjacent runs >= 5
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (grid[r][c] === grid[r][c - 1]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else {
        run = 1;
      }
    }
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (grid[r][c] === grid[r - 1][c]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else {
        run = 1;
      }
    }
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c];
      if (grid[r][c + 1] === v && grid[r + 1][c] === v && grid[r + 1][c + 1] === v) {
        score += 3;
      }
    }
  }
  return score;
}

/**
 * Generates an ISO/IEC 18004 standard QR matrix for `text`.
 * @returns {boolean[][]} 2D boolean matrix (true = dark module)
 */
export function buildQrMatrix(text) {
  const utf8 = new TextEncoder().encode(String(text || '/scan/tp-main-entrance'));
  const { version, spec, stream } = encodeByteMode(utf8);
  const { size, modules, isFunc } = placeFunctionPatterns(version, spec);

  // Place data bits in upward/downward zigzag
  let bitIndex = 0;
  const totalBits = stream.length * 8;
  let dirUp = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5;
    for (let step = 0; step < size; step++) {
      const r = dirUp ? size - 1 - step : step;
      for (const c of [rightCol, rightCol - 1]) {
        if (isFunc[r][c]) continue;
        let bit = false;
        if (bitIndex < totalBits) {
          const byte = stream[bitIndex >> 3];
          bit = ((byte >> (7 - (bitIndex & 7))) & 1) === 1;
        }
        modules[r][c] = bit;
        bitIndex++;
      }
    }
    dirUp = !dirUp;
  }

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = null;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = applyMaskPattern(modules, isFunc, size, mask);
    const s = scorePenalty(candidate);
    if (s < bestScore) {
      bestScore = s;
      bestMask = mask;
      bestGrid = candidate;
    }
  }

  void bestMask;
  return bestGrid;
}
