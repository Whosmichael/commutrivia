import type {
  BilingualOptions,
  BilingualText,
  Difficulty,
  QuadTuple,
  TriviaQuestion,
} from "@/types/trivia";

/**
 * Deterministic 32-bit Mulberry32 PRNG.
 * Identical `seed` values produce identical random sequences across devices,
 * enabling synchronized 1v1 math questions in Phase 3.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function deriveSubSeed(seed: number, index: number): number {
  let h = (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function formatIdrThousands(units: number): string {
  const full = units * 1000;
  return `Rp${full.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function formatClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60)
    .toString()
    .padStart(2, "0");
  const mm = (normalized % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Builds 4 strictly unique numeric options (correct + 3 plausible distractors),
 * shuffles them deterministically with `rng`, and formats each for ID and EN.
 */
function buildOptions(
  rng: () => number,
  correct: number,
  candidateDistractors: number[],
  formatValue: {
    id: (v: number) => string;
    en: (v: number) => string;
  },
  options?: { minAllowed?: number; stepFallback?: number }
): { options: BilingualOptions; correctIndex: 0 | 1 | 2 | 3 } {
  const minAllowed = options?.minAllowed ?? 1;
  const step = options?.stepFallback ?? 1;

  const chosenValues: number[] = [correct];
  const seenLabelsId = new Set<string>([formatValue.id(correct)]);
  const seenLabelsEn = new Set<string>([formatValue.en(correct)]);

  const tryAdd = (val: number) => {
    if (chosenValues.length >= 4) return;
    if (!Number.isFinite(val) || val < minAllowed) return;
    const idStr = formatValue.id(val);
    const enStr = formatValue.en(val);
    if (seenLabelsId.has(idStr) || seenLabelsEn.has(enStr)) return;
    chosenValues.push(val);
    seenLabelsId.add(idStr);
    seenLabelsEn.add(enStr);
  };

  for (const cand of candidateDistractors) {
    tryAdd(cand);
  }

  let radius = 1;
  while (chosenValues.length < 4 && radius < 50) {
    const plus = correct + radius * step;
    const minus = correct - radius * step;
    if (rng() < 0.5) {
      tryAdd(plus);
      tryAdd(minus);
    } else {
      tryAdd(minus);
      tryAdd(plus);
    }
    radius += 1;
  }

  // Deterministic Fisher-Yates shuffle on indices [0, 1, 2, 3]
  const indices: [number, number, number, number] = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }

  const idOpts = indices.map((idx) => formatValue.id(chosenValues[idx])) as QuadTuple<string>;
  const enOpts = indices.map((idx) => formatValue.en(chosenValues[idx])) as QuadTuple<string>;
  const correctIndex = indices.indexOf(0) as 0 | 1 | 2 | 3;

  return {
    options: { id: idOpts, en: enOpts },
    correctIndex,
  };
}

interface GeneratedPayload {
  prompt: BilingualText;
  options: BilingualOptions;
  correctIndex: 0 | 1 | 2 | 3;
  stationNote: BilingualText;
}

/** 1. Transit Speed / Distance / ETA */
function genTransitProblem(rng: () => number, difficulty: Difficulty): GeneratedPayload {
  if (difficulty === "easy") {
    const useClockEta = rng() < 0.5;
    if (useClockEta) {
      const startHour = randInt(rng, 6, 19);
      const startMin = pick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
      const stops = randInt(rng, 4, 9);
      const minsPerStop = pick(rng, [3, 4, 5]);
      const transferMins = pick(rng, [4, 5, 6, 8]);
      const startTotal = startHour * 60 + startMin;
      const travel = stops * minsPerStop + transferMins;
      const arrival = startTotal + travel;

      const built = buildOptions(
        rng,
        arrival,
        [
          arrival - transferMins,
          arrival + minsPerStop,
          arrival - minsPerStop,
          arrival + 10,
          arrival - 10,
        ],
        { id: formatClock, en: formatClock },
        { minAllowed: 60, stepFallback: 5 }
      );

      return {
        prompt: {
          id: `Kereta berangkat pukul ${formatClock(startTotal)}, melewati ${stops} stasiun (${minsPerStop} menit/stasiun) ditambah transit ${transferMins} menit. Pukul berapa kamu tiba?`,
          en: `A train departs at ${formatClock(startTotal)}, travels ${stops} stops (${minsPerStop} min/stop) plus a ${transferMins}-minute transfer. When do you arrive?`,
        },
        ...built,
        stationNote: {
          id: `Trik cepat: ${stops} × ${minsPerStop} = ${stops * minsPerStop} menit, tambah ${transferMins} menit transit = ${travel} menit dari pukul ${formatClock(startTotal)}.`,
          en: `Quick shortcut: ${stops} × ${minsPerStop} = ${stops * minsPerStop} min, plus ${transferMins} min transfer = ${travel} min after ${formatClock(startTotal)}.`,
        },
      };
    }

    const speed = pick(rng, [60, 72, 80, 90, 100, 120]);
    const minutes = pick(rng, [15, 20, 30, 40, 45]);
    // Ensure integer distance
    const validPairs: Array<[number, number]> = [
      [60, 15],
      [60, 20],
      [60, 30],
      [60, 45],
      [72, 20],
      [72, 25],
      [80, 15],
      [80, 30],
      [80, 45],
      [90, 20],
      [90, 40],
      [100, 15],
      [100, 30],
      [120, 15],
      [120, 20],
      [120, 25],
    ];
    const [v, m] = validPairs.some(([sv, sm]) => sv === speed && sm === minutes)
      ? [speed, minutes]
      : pick(rng, validPairs);
    const dist = (v * m) / 60;

    const built = buildOptions(
      rng,
      dist,
      [dist + 5, dist - 5, dist + 10, Math.round(v / 2), dist + 15],
      { id: (x) => `${x} km`, en: (x) => `${x} km` },
      { minAllowed: 5, stepFallback: 5 }
    );

    return {
      prompt: {
        id: `Kereta komuter melaju stabil ${v} km/jam selama ${m} menit tanpa berhenti. Berapa jarak yang ditempuh?`,
        en: `A commuter train cruises steadily at ${v} km/h for ${m} minutes nonstop. How far does it travel?`,
      },
      ...built,
      stationNote: {
        id: `${m} menit adalah ${m}/60 jam, jadi jaraknya ${v} × (${m}/60) = ${dist} km.`,
        en: `${m} minutes is ${m}/60 of an hour, so distance = ${v} × (${m}/60) = ${dist} km.`,
      },
    };
  }

  if (difficulty === "medium") {
    const pairs: Array<[number, number]> = [
      [24, 20],
      [30, 25],
      [35, 25],
      [36, 24],
      [40, 30],
      [45, 30],
      [48, 36],
      [50, 40],
      [54, 36],
      [60, 40],
    ];
    const [dist, mins] = pick(rng, pairs);
    const avgSpeed = Math.round((dist * 60) / mins);

    const built = buildOptions(
      rng,
      avgSpeed,
      [avgSpeed - 12, avgSpeed + 12, avgSpeed - 6, avgSpeed + 10, dist + mins],
      { id: (x) => `${x} km/jam`, en: (x) => `${x} km/h` },
      { minAllowed: 20, stepFallback: 6 }
    );

    return {
      prompt: {
        id: `Kereta ekspres bandara menempuh jarak ${dist} km dalam ${mins} menit. Berapa kecepatan rata-ratanya?`,
        en: `An airport express train covers ${dist} km in ${mins} minutes. What is its average speed?`,
      },
      ...built,
      stationNote: {
        id: `Kecepatan per menit = ${dist}/${mins} km; kalikan 60 menit: (${dist} × 60) ÷ ${mins} = ${avgSpeed} km/jam.`,
        en: `Multiply distance by 60 then divide by minutes: (${dist} × 60) ÷ ${mins} = ${avgSpeed} km/h.`,
      },
    };
  }

  // Hard: Two-leg transit journey total travel time
  const leg1Pairs: Array<[number, number]> = [
    [18, 72],
    [24, 96],
    [27, 81],
    [32, 96],
    [35, 105],
    [42, 84],
  ];
  const [d1, v1] = pick(rng, leg1Pairs);
  const t1 = (d1 * 60) / v1; // integer minutes
  const wait = randInt(rng, 4, 9);
  const feederStops = randInt(rng, 5, 8);
  const feederPerStop = pick(rng, [3, 4]);
  const t2 = feederStops * feederPerStop;
  const totalMins = t1 + wait + t2;

  const built = buildOptions(
    rng,
    totalMins,
    [
      totalMins - wait,
      totalMins + feederPerStop,
      totalMins - feederPerStop,
      totalMins + 6,
      t1 + t2 + 10,
    ],
    { id: (x) => `${x} menit`, en: (x) => `${x} min` },
    { minAllowed: 10, stepFallback: 3 }
  );

  return {
    prompt: {
      id: `Rute komuter terdiri dari ${d1} km kereta cepat (${v1} km/jam), tunggu transit ${wait} menit, lalu ${feederStops} halte LRT (${feederPerStop} menit/halte). Berapa total waktunya?`,
      en: `Your commute combines ${d1} km on express rail (${v1} km/h), a ${wait}-min transfer wait, and ${feederStops} LRT stops (${feederPerStop} min/stop). Total trip time?`,
    },
    ...built,
    stationNote: {
      id: `Kereta cepat = (${d1}/${v1}) × 60 = ${t1} mnt; LRT = ${feederStops} × ${feederPerStop} = ${t2} mnt. Total: ${t1} + ${wait} + ${t2} = ${totalMins} menit.`,
      en: `Express rail = (${d1}/${v1}) × 60 = ${t1} min; LRT = ${feederStops} × ${feederPerStop} = ${t2} min. Total: ${t1} + ${wait} + ${t2} = ${totalMins} min.`,
    },
  };
}

/** 2. Shopping Discounts & Cashback */
function genDiscountProblem(rng: () => number, difficulty: Difficulty): GeneratedPayload {
  if (difficulty === "easy") {
    const pct = pick(rng, [10, 15, 20, 25, 30, 40]);
    const baseUnits = pick(rng, [40, 60, 80, 100, 120, 140, 160, 200]);
    const discount = (baseUnits * pct) / 100;
    const finalPrice = baseUnits - discount;

    const built = buildOptions(
      rng,
      finalPrice,
      [
        discount,
        finalPrice + 10,
        finalPrice - 10,
        baseUnits - pct,
        finalPrice + 5,
      ],
      {
        id: formatIdrThousands,
        en: (x) => `$${x}`,
      },
      { minAllowed: 5, stepFallback: 5 }
    );

    return {
      prompt: {
        id: `Kartu komuter bulanan seharga ${formatIdrThousands(baseUnits)} mendapat diskon ${pct}%. Berapa harga yang harus dibayar?`,
        en: `A monthly commuter pass priced at $${baseUnits} has a ${pct}% discount. How much do you pay?`,
      },
      ...built,
      stationNote: {
        id: `Potongan ${pct}% dari ${formatIdrThousands(baseUnits)} adalah ${formatIdrThousands(discount)}, sehingga sisanya ${formatIdrThousands(finalPrice)}.`,
        en: `${pct}% of $${baseUnits} is $${discount}, leaving $${baseUnits} − $${discount} = $${finalPrice}.`,
      },
    };
  }

  if (difficulty === "medium") {
    const pct = pick(rng, [20, 25, 30]);
    const baseUnits = pick(rng, [120, 160, 180, 200, 240, 280]);
    const cashback = pick(rng, [8, 10, 12, 15]);
    const discounted = baseUnits - (baseUnits * pct) / 100;
    const netCost = discounted - cashback;

    const built = buildOptions(
      rng,
      netCost,
      [
        discounted,
        netCost + cashback * 2,
        baseUnits - ((baseUnits + cashback) * pct) / 100,
        netCost - 10,
        netCost + 10,
      ].map(Math.round),
      {
        id: formatIdrThousands,
        en: (x) => `$${x}`,
      },
      { minAllowed: 10, stepFallback: 5 }
    );

    return {
      prompt: {
        id: `Belanja di stasiun ${formatIdrThousands(baseUnits)} diskon ${pct}%, ditambah cashback langsung ${formatIdrThousands(cashback)}. Berapa biaya bersihnya?`,
        en: `A $${baseUnits} station shop order gets ${pct}% off plus an instant $${cashback} cashback. What is the net cost?`,
      },
      ...built,
      stationNote: {
        id: `Setelah diskon ${pct}% menjadi ${formatIdrThousands(discounted)}, dikurangi cashback ${formatIdrThousands(cashback)} = ${formatIdrThousands(netCost)}.`,
        en: `After ${pct}% off it drops to $${discounted}; subtracting $${cashback} cashback gives $${netCost}.`,
      },
    };
  }

  // Hard: Sequential discount OR capped cashback trap
  const useCapTrap = rng() < 0.5;
  if (useCapTrap) {
    const pct = pick(rng, [30, 40, 50]);
    const baseUnits = pick(rng, [120, 150, 180, 200, 250]);
    const rawDiscount = (baseUnits * pct) / 100;
    const cap = Math.max(20, Math.round((rawDiscount * 0.6) / 5) * 5);
    const appliedDiscount = Math.min(rawDiscount, cap);
    const finalPay = baseUnits - appliedDiscount;

    const built = buildOptions(
      rng,
      finalPay,
      [
        baseUnits - rawDiscount, // trap: forgot max cap!
        finalPay - 10,
        finalPay + 10,
        baseUnits - Math.round(cap / 2),
      ],
      {
        id: formatIdrThousands,
        en: (x) => `$${x}`,
      },
      { minAllowed: 10, stepFallback: 5 }
    );

    return {
      prompt: {
        id: `Tagihan kopi & roti ${formatIdrThousands(baseUnits)} memakai promo diskon ${pct}% (maksimal potongan ${formatIdrThousands(cap)}). Berapa yang dibayar?`,
        en: `A $${baseUnits} cafe order uses a "${pct}% off, max discount $${cap}" promo. How much do you pay?`,
      },
      ...built,
      stationNote: {
        id: `${pct}% dari ${formatIdrThousands(baseUnits)} adalah ${formatIdrThousands(rawDiscount)}, melebihi batas ${formatIdrThousands(cap)}—jadi potongan yang berlaku ${formatIdrThousands(appliedDiscount)} → bayar ${formatIdrThousands(finalPay)}.`,
        en: `${pct}% of $${baseUnits} is $${rawDiscount}, which exceeds the $${cap} cap—so only $${appliedDiscount} comes off → $${finalPay}.`,
      },
    };
  }

  // Sequential discount: e.g. 20% + extra 10%
  const baseUnits = pick(rng, [100, 150, 200, 250, 300]);
  const [p1, p2] = pick(rng, [
    [20, 10],
    [30, 10],
    [20, 25],
    [25, 20],
  ] as const);
  const afterFirst = (baseUnits * (100 - p1)) / 100;
  const finalPay = (afterFirst * (100 - p2)) / 100;
  const naiveAdditive = (baseUnits * (100 - (p1 + p2))) / 100;

  const built = buildOptions(
    rng,
    finalPay,
    [
      naiveAdditive, // classic additive percentage trap!
      afterFirst,
      finalPay + 10,
      finalPay - 10,
    ].map(Math.round),
    {
      id: formatIdrThousands,
      en: (x) => `$${x}`,
    },
    { minAllowed: 10, stepFallback: 5 }
  );

  return {
    prompt: {
      id: `Jaket komuter ${formatIdrThousands(baseUnits)} diskon ${p1}%, lalu mendapat tambahan diskon member ${p2}% dari harga setelah diskon. Berapa harga akhirnya?`,
      en: `A $${baseUnits} commuter jacket is ${p1}% off, plus an extra ${p2}% member discount off the reduced price. Final price?`,
    },
    ...built,
    stationNote: {
      id: `Diskon bertingkat tidak dijumlah langsung: ${formatIdrThousands(baseUnits)} → ${formatIdrThousands(afterFirst)} (−${p1}%) → ${formatIdrThousands(finalPay)} (−${p2}%).`,
      en: `Stacked discounts multiply rather than add: $${baseUnits} → $${afterFirst} (−${p1}%) → $${finalPay} (−${p2}%).`,
    },
  };
}

/** 3. Arithmetic & Growing-Step Sequences */
function genSequenceProblem(rng: () => number, difficulty: Difficulty): GeneratedPayload {
  if (difficulty === "easy") {
    const start = randInt(rng, 4, 25);
    const step = randInt(rng, 4, 13);
    const terms = [0, 1, 2, 3].map((i) => start + i * step);
    const next = start + 4 * step;

    const built = buildOptions(
      rng,
      next,
      [next + step, next - 2, next + 2, next - step + 1, next + 4],
      { id: String, en: String },
      { minAllowed: 1, stepFallback: 2 }
    );

    return {
      prompt: {
        id: `Lanjutkan pola angka jadwal berikut: ${terms.join(", ")}, ...`,
        en: `Find the next number in the sequence: ${terms.join(", ")}, ...`,
      },
      ...built,
      stationNote: {
        id: `Selisih tetap +${step} di setiap langkah: ${terms[3]} + ${step} = ${next}.`,
        en: `Constant step of +${step} each term: ${terms[3]} + ${step} = ${next}.`,
      },
    };
  }

  if (difficulty === "medium") {
    const start = randInt(rng, 3, 15);
    const baseDiff = randInt(rng, 2, 5);
    const accel = randInt(rng, 2, 4);
    const terms = [start];
    let diff = baseDiff;
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] + diff);
      diff += accel;
    }
    const visible = terms.slice(0, 4);
    const next = terms[4];
    const lastVisibleDiff = visible[3] - visible[2];
    const nextDiff = lastVisibleDiff + accel;

    const built = buildOptions(
      rng,
      next,
      [
        visible[3] + lastVisibleDiff, // forgot to increment the difference
        next + accel,
        next - accel,
        next + 2,
      ],
      { id: String, en: String },
      { minAllowed: 1, stepFallback: 2 }
    );

    return {
      prompt: {
        id: ` Angka berikutnya pada deret ${visible.join(", ")}, ... adalah?`.trim(),
        en: `What comes next in the sequence ${visible.join(", ")}, ...?`,
      },
      ...built,
      stationNote: {
        id: `Selisihnya bertambah +${accel} tiap langkah (+${baseDiff}, +${baseDiff + accel}, +${baseDiff + 2 * accel}, +${nextDiff}), maka ${visible[3]} + ${nextDiff} = ${next}.`,
        en: `Differences grow by +${accel} each step (+${baseDiff}, +${baseDiff + accel}, +${baseDiff + 2 * accel}, +${nextDiff}), so ${visible[3]} + ${nextDiff} = ${next}.`,
      },
    };
  }

  // Hard: x2 + k or Fibonacci-like progression
  const useDoubleOffset = rng() < 0.55;
  if (useDoubleOffset) {
    const start = randInt(rng, 3, 8);
    const offset = pick(rng, [-2, -1, 1, 2, 3]);
    const terms = [start];
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] * 2 + offset);
    }
    const visible = terms.slice(0, 4);
    const next = terms[4];
    const signLabel = offset >= 0 ? `+ ${offset}` : `− ${Math.abs(offset)}`;

    const built = buildOptions(
      rng,
      next,
      [visible[3] * 2, next - offset * 2, next + 4, next - 4],
      { id: String, en: String },
      { minAllowed: 1, stepFallback: 3 }
    );

    return {
      prompt: {
        id: `Temukan suku berikutnya: ${visible.join(", ")}, ...`,
        en: `Find the next term in the pattern: ${visible.join(", ")}, ...`,
      },
      ...built,
      stationNote: {
        id: `Aturan tiap suku adalah (×2 ${signLabel}): ${visible[3]} × 2 ${signLabel} = ${next}.`,
        en: `Each term follows (×2 ${signLabel}): ${visible[3]} × 2 ${signLabel} = ${next}.`,
      },
    };
  }

  const a = randInt(rng, 2, 7);
  const b = randInt(rng, 4, 11);
  const t2 = a + b;
  const t3 = b + t2;
  const t4 = t2 + t3;
  const next = t3 + t4;

  const built = buildOptions(
    rng,
    next,
    [t4 + (t4 - t3), next + a, next - b, next + 4],
    { id: String, en: String },
    { minAllowed: 1, stepFallback: 3 }
  );

  return {
    prompt: {
      id: `Setiap suku adalah jumlah dua suku sebelumnya: ${a}, ${b}, ${t2}, ${t3}, ${t4}, ...`,
      en: `Find the next term in this additive sequence: ${a}, ${b}, ${t2}, ${t3}, ${t4}, ...`,
    },
    ...built,
    stationNote: {
      id: `Jumlahkan dua suku terakhir (pola Fibonacci): ${t3} + ${t4} = ${next}.`,
      en: `Add the last two terms (Fibonacci rule): ${t3} + ${t4} = ${next}.`,
    },
  };
}

/** 4. Quick Squares & Roots */
function genSquaresProblem(rng: () => number, difficulty: Difficulty): GeneratedPayload {
  if (difficulty === "easy") {
    const askRoot = rng() < 0.5;
    if (askRoot) {
      const root = pick(rng, [9, 11, 12, 13, 14, 15, 16, 17, 18, 20, 25]);
      const sq = root * root;
      const offset = randInt(rng, 4, 15);
      const ans = root + offset;

      const built = buildOptions(
        rng,
        ans,
        [ans + 2, ans - 2, ans + 1, ans - 1, root * 2],
        { id: String, en: String },
        { minAllowed: 1, stepFallback: 1 }
      );

      return {
        prompt: {
          id: `Hitung cepat: √${sq} + ${offset} = ?`,
          en: `Quick mental math: √${sq} + ${offset} = ?`,
        },
        ...built,
        stationNote: {
          id: `√${sq} = ${root} (karena ${root} × ${root} = ${sq}), lalu ${root} + ${offset} = ${ans}.`,
          en: `√${sq} = ${root} (since ${root} × ${root} = ${sq}), and ${root} + ${offset} = ${ans}.`,
        },
      };
    }

    const base = pick(rng, [11, 12, 13, 14, 15, 16, 19, 21, 25]);
    const ans = base * base;
    const built = buildOptions(
      rng,
      ans,
      [ans + 10, ans - 10, ans + base, ans - base, ans + 20],
      { id: String, en: String },
      { minAllowed: 10, stepFallback: 10 }
    );

    return {
      prompt: {
        id: `Berapa hasil dari ${base}²?`,
        en: `What is ${base}²?`,
      },
      ...built,
      stationNote: {
        id: `${base} × ${base} = ${ans}.`,
        en: `${base} × ${base} = ${ans}.`,
      },
    };
  }

  if (difficulty === "medium") {
    // Near-square multiplication: (n - d)(n + d) = n^2 - d^2
    const center = pick(rng, [20, 25, 30, 40, 50]);
    const delta = pick(rng, [1, 2, 3]);
    const low = center - delta;
    const high = center + delta;
    const ans = center * center - delta * delta;

    const built = buildOptions(
      rng,
      ans,
      [
        center * center,
        center * center + delta * delta,
        ans - 10,
        ans + 10,
      ],
      { id: String, en: String },
      { minAllowed: 10, stepFallback: 5 }
    );

    return {
      prompt: {
        id: `Hitung cepat tanpa kalkulator: ${low} × ${high} = ?`,
        en: `Mental shortcut challenge: ${low} × ${high} = ?`,
      },
      ...built,
      stationNote: {
        id: `Gunakan selisih kuadrat (${center} − ${delta})(${center} + ${delta}) = ${center}² − ${delta}² = ${center * center} − ${delta * delta} = ${ans}.`,
        en: `Use difference of squares: (${center} − ${delta})(${center} + ${delta}) = ${center}² − ${delta}² = ${center * center} − ${delta * delta} = ${ans}.`,
      },
    };
  }

  // Hard: Difference of squares a^2 - b^2 = (a - b)(a + b) or (n5)^2 trick
  const useDiffSquares = rng() < 0.55;
  if (useDiffSquares) {
    const sum = pick(rng, [50, 60, 70, 80, 100]);
    const halfDiff = pick(rng, [3, 4, 6, 7, 8]);
    const a = sum / 2 + halfDiff;
    const b = sum / 2 - halfDiff;
    const ans = (a - b) * (a + b);

    const built = buildOptions(
      rng,
      ans,
      [ans + 100, ans - 100, (a - b) * a, ans + (a - b) * 10],
      { id: String, en: String },
      { minAllowed: 10, stepFallback: 20 }
    );

    return {
      prompt: {
        id: `Hitung cepat: ${a}² − ${b}² = ?`,
        en: `Compute mentally: ${a}² − ${b}² = ?`,
      },
      ...built,
      stationNote: {
        id: `Faktorkan (${a} − ${b}) × (${a} + ${b}) = ${a - b} × ${a + b} = ${ans}—selesai dalam 2 detik!`,
        en: `Factor as (${a} − ${b}) × (${a} + ${b}) = ${a - b} × ${a + b} = ${ans}—no long multiplication needed!`,
      },
    };
  }

  const tens = pick(rng, [3, 4, 5, 6, 7, 8]);
  const n = tens * 10 + 5;
  const sq = tens * (tens + 1) * 100 + 25;
  const subtract = pick(rng, [25, 50, 125]);
  const ans = sq - subtract;

  const built = buildOptions(
    rng,
    ans,
    [ans + 100, ans - 100, tens * tens * 100 + 25 - subtract, sq],
    { id: String, en: String },
    { minAllowed: 50, stepFallback: 50 }
  );

  return {
    prompt: {
      id: `Berapa hasil dari ${n}² − ${subtract}?`,
      en: `What is ${n}² − ${subtract}?`,
    },
    ...built,
    stationNote: {
      id: `Trik kuadrat akhiran 5: ${tens} × ${tens + 1} = ${tens * (tens + 1)}, tempel 25 → ${n}² = ${sq}. Dikurangi ${subtract} = ${ans}.`,
      en: `Ending-in-5 square trick: ${tens} × ${tens + 1} = ${tens * (tens + 1)}, append 25 → ${n}² = ${sq}. Subtract ${subtract} = ${ans}.`,
    },
  };
}

/** 5. Split-Bill & Commuter Card Balance */
function genSplitBillProblem(rng: () => number, difficulty: Difficulty): GeneratedPayload {
  if (difficulty === "easy") {
    const people = pick(rng, [3, 4, 5, 6]);
    const perPerson = pick(rng, [18, 22, 24, 25, 28, 32, 35, 45]);
    const total = people * perPerson;

    const built = buildOptions(
      rng,
      perPerson,
      [perPerson + 4, perPerson - 3, perPerson + 2, perPerson - 2, perPerson + 5],
      {
        id: formatIdrThousands,
        en: (x) => `$${x}`,
      },
      { minAllowed: 5, stepFallback: 2 }
    );

    return {
      prompt: {
        id: `${people} rekan komuter patungan makan siang senilai ${formatIdrThousands(total)} sama rata. Berapa bagian per orang?`,
        en: `${people} commuters split a $${total} lunch tab evenly. How much does each person pay?`,
      },
      ...built,
      stationNote: {
        id: `Bagi totalnya langsung: ${formatIdrThousands(total)} ÷ ${people} = ${formatIdrThousands(perPerson)} per orang.`,
        en: `Divide evenly: $${total} ÷ ${people} = $${perPerson} per person.`,
      },
    };
  }

  if (difficulty === "medium") {
    // Bill + 10% service split evenly
    const people = pick(rng, [3, 4, 5]);
    // Choose base bill divisible by people * 10 so +10% divides cleanly into an integer!
    const unitChunk = randInt(rng, 2, 7);
    const baseBill = people * 10 * unitChunk; // e.g., 4 * 10 * 3 = 120
    const withService = Math.round(baseBill * 1.1); // 132
    const each = withService / people; // 33

    const built = buildOptions(
      rng,
      each,
      [
        baseBill / people, // forgot +10% service
        each + 3,
        each - 2,
        each + 5,
      ],
      {
        id: formatIdrThousands,
        en: (x) => `$${x}`,
      },
      { minAllowed: 5, stepFallback: 2 }
    );

    return {
      prompt: {
        id: `Tagihan makan malam ${formatIdrThousands(baseBill)} ditambah biaya layanan 10%, dibagi rata untuk ${people} orang. Berapa per orang?`,
        en: `A $${baseBill} dinner bill plus a 10% service charge is split equally among ${people} friends. How much per person?`,
      },
      ...built,
      stationNote: {
        id: `Bagi dulu baru tambah 10% lebih mudah: ${formatIdrThousands(baseBill)} ÷ ${people} = ${formatIdrThousands(baseBill / people)}, tambah 10% = ${formatIdrThousands(each)}.`,
        en: `Divide first, then add 10%: $${baseBill} ÷ ${people} = $${baseBill / people}, plus 10% = $${each}.`,
      },
    };
  }

  // Hard: Shared bill + 10% tax/service minus voucher, split among N people
  const people = pick(rng, [4, 5, 6]);
  const basePerPersonPreTax = randInt(rng, 3, 7) * 10; // 30..70
  const subtotal = basePerPersonPreTax * people;
  const withTax = Math.round(subtotal * 1.1);
  const voucherPerPerson = pick(rng, [4, 5, 6, 8]);
  const voucher = voucherPerPerson * people;
  const each = (withTax - voucher) / people;

  const built = buildOptions(
    rng,
    each,
    [
      withTax / people, // forgot voucher
      (subtotal - voucher) / people, // forgot 10% tax
      each + voucherPerPerson,
      each - 3,
    ],
    {
      id: formatIdrThousands,
      en: (x) => `$${x}`,
    },
    { minAllowed: 5, stepFallback: 2 }
  );

  return {
    prompt: {
      id: `Subtotal makan ${formatIdrThousands(subtotal)} kena pajak & layanan 10%, lalu dikurangi voucher ${formatIdrThousands(voucher)} dan dibagi rata ke ${people} orang. Berapa per orang?`,
      en: `A $${subtotal} meal gets +10% tax & service, minus a $${voucher} voucher, then splits evenly among ${people} people. Each pays?`,
    },
    ...built,
    stationNote: {
      id: `Per orang sebelum voucher = (${formatIdrThousands(subtotal)} ÷ ${people}) × 1,1 = ${formatIdrThousands(withTax / people)}; kurangi bagian voucher (${formatIdrThousands(voucherPerPerson)}) = ${formatIdrThousands(each)}.`,
      en: `Per person with tax = ($${subtotal} ÷ ${people}) × 1.1 = $${withTax / people}; minus each share of voucher ($${voucherPerPerson}) = $${each}.`,
    },
  };
}

const GENERATORS = [
  genTransitProblem,
  genDiscountProblem,
  genSequenceProblem,
  genSquaresProblem,
  genSplitBillProblem,
] as const;

/**
 * Deterministically generates a single mental math question from `seed` and `index`.
 */
export function generateMathQuestion(
  seed: number,
  difficulty: Difficulty = "medium",
  index = 0
): TriviaQuestion {
  const subSeed = deriveSubSeed(seed, index);
  const rng = mulberry32(subSeed);

  // Rotate evenly across the 5 problem families while keeping seed variety
  const familyOffset = Math.floor(mulberry32(seed >>> 0)() * GENERATORS.length);
  const familyIdx = (familyOffset + index) % GENERATORS.length;
  const payload = GENERATORS[familyIdx](rng, difficulty);

  return {
    id: `math-${seed >>> 0}-${index}-${difficulty}`,
    category: "math",
    difficulty,
    ...payload,
  };
}

/**
 * Deterministically generates `count` seeded math questions.
 */
export function generateMathBatch(
  seed: number,
  count: number,
  difficulties: Difficulty | Difficulty[] = "medium"
): TriviaQuestion[] {
  const list: TriviaQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const diff = Array.isArray(difficulties)
      ? difficulties[i % difficulties.length]
      : difficulties;
    list.push(generateMathQuestion(seed, diff, i));
  }
  return list;
}
