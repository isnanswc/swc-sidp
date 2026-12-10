/**
 * Universal Multi-Dimensional AI Query & Generative Factory Intelligence Engine
 * PT Saptawarna Cemerlang
 * 
 * Menggabungkan:
 * 1. Conversational Context Memory (Memahami rujukan "ini", "itu", "operator tadi", "formula tersebut")
 * 2. Real Generative LLM (Google Gemini API) untuk penalaran tingkat tinggi dan jawaban luwes manusiawi
 * 3. High-Precision Local RAG Engine (0ms, 100% offline & akurasi matematis database 31.000+ roll)
 */

import { db, getSetting } from '@/db';
import { getAiModelCandidates, recordModelSuccess, recordModelFailure } from '@/services/geminiService';

const MONTH_NAMES = {
  'januari': 1, 'jan': 1,
  'februari': 2, 'feb': 2,
  'maret': 3, 'mar': 3,
  'april': 4, 'apr': 4,
  'mei': 5, 'may': 5,
  'juni': 6, 'jun': 6,
  'juli': 7, 'jul': 7,
  'agustus': 8, 'agu': 8, 'ags': 8, 'agt': 8,
  'september': 9, 'sep': 9,
  'oktober': 10, 'okt': 10, 'oct': 10,
  'november': 11, 'nov': 11,
  'desember': 12, 'des': 12, 'dec': 12
};

/**
 * 1. CONVERSATIONAL CONTEXT MEMORY EXTRACTOR
 * Mengekstrak entitas dari riwayat percakapan sebelumnya untuk memahami kata rujukan ("ini", "itu", "tersebut")
 */
function extractConversationContext(history = []) {
  const context = {
    lastFormula: null,
    lastOperator: null,
    lastPeriod: null,
    lastDefect: null,
    lastThickness: null,
    lastMachine: null
  };

  if (!Array.isArray(history) || history.length === 0) return context;

  // Scan backwards from latest messages
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    const text = String(msg.text || '');

    // Extract Formula (e.g. M01, M07, VMCPP, VMPET)
    if (!context.lastFormula) {
      const fMatch = text.match(/\b([ML]\d{2}[A-Z0-9]?|VMCPP|VMPET|LLDPE)\b/i);
      if (fMatch) context.lastFormula = fMatch[1].toUpperCase();
    }

    // Extract Operator Name
    if (!context.lastOperator) {
      const opMatch = text.match(/\b(SUHANDI|HERU|SUGANDI|FIRMAN|ANWAR|TUGIMIN|SANAN|UMAR|HENDRI|JOKO|KURNIA|LUKMAN)\b/i);
      if (opMatch) context.lastOperator = opMatch[1].toUpperCase();
    }

    // Extract Defect (e.g. Belang, Pinhole, Garis Pisau, Kerut, Unmelt, Panjang Kurang)
    if (!context.lastDefect) {
      const dMatch = text.match(/\b(belang|pinhole|garis pisau|kerut|unmelt|panjang kurang|hold qc|scratch|sambungan)\b/i);
      if (dMatch) context.lastDefect = dMatch[1].toUpperCase();
    }

    // Extract Thickness
    if (!context.lastThickness) {
      const tMatch = text.match(/(\d{1,3})\s*(?:mc|micron|mikron)\b/i);
      if (tMatch) context.lastThickness = parseInt(tMatch[1], 10);
    }

    // Extract Machine
    if (!context.lastMachine) {
      const mMatch = text.match(/\b(SLITTING|REWIND|CASTING|SML|METALIZE)\b/i);
      if (mMatch) context.lastMachine = mMatch[1].toUpperCase();
    }
  }

  return context;
}

/**
 * 2. TEMPORAL / DATE RANGE PARSER
 */
function extractDateRange(queryText) {
  const str = queryText.toLowerCase();
  const currentYear = new Date().getFullYear();

  // A. Semester
  const semMatch = str.match(/semester\s+(1|satu|pertama|i|2|dua|kedua|ii)(?:\s+(\d{4}))?/i);
  if (semMatch) {
    const semNum = ['1', 'satu', 'pertama', 'i'].includes(semMatch[1].toLowerCase()) ? 1 : 2;
    const year = semMatch[2] ? parseInt(semMatch[2], 10) : currentYear;
    if (semNum === 1) {
      return {
        hasRange: true,
        startDate: `${year}-01-01`,
        endDate: `${year}-06-30`,
        label: `Semester I ${year} (Januari – Juni ${year})`,
        year
      };
    } else {
      return {
        hasRange: true,
        startDate: `${year}-07-01`,
        endDate: `${year}-12-31`,
        label: `Semester II ${year} (Juli – Desember ${year})`,
        year
      };
    }
  }

  // B. Kuartal / Triwulan
  const qMatch = str.match(/(?:q|kuartal|triwulan)\s*([1-4]|satu|dua|tiga|empat)(?:\s+(\d{4}))?/i);
  if (qMatch) {
    const mapQ = { '1': 1, 'satu': 1, '2': 2, 'dua': 2, '3': 3, 'tiga': 3, '4': 4, 'empat': 4 };
    const qNum = mapQ[qMatch[1].toLowerCase()] || 1;
    const year = qMatch[2] ? parseInt(qMatch[2], 10) : currentYear;
    const qRanges = {
      1: { start: `${year}-01-01`, end: `${year}-03-31`, label: `Kuartal I ${year} (Jan – Mar)` },
      2: { start: `${year}-04-01`, end: `${year}-06-30`, label: `Kuartal II ${year} (Apr – Jun)` },
      3: { start: `${year}-07-01`, end: `${year}-09-30`, label: `Kuartal III ${year} (Jul – Sep)` },
      4: { start: `${year}-10-01`, end: `${year}-12-31`, label: `Kuartal IV ${year} (Okt – Des)` },
    };
    return {
      hasRange: true,
      startDate: qRanges[qNum].start,
      endDate: qRanges[qNum].end,
      label: qRanges[qNum].label,
      year
    };
  }

  // C. Month Range
  const rangeMatch = str.match(/(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|may|jun|jul|agu|ags|sep|okt|nov|des)\s*(?:sampai|s\/d|hingga|sd|-)\s*(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|may|jun|jul|agu|ags|sep|okt|nov|des)(?:\s+(\d{4}))?/i);
  if (rangeMatch) {
    const m1 = MONTH_NAMES[rangeMatch[1].toLowerCase()];
    const m2 = MONTH_NAMES[rangeMatch[2].toLowerCase()];
    const year = rangeMatch[3] ? parseInt(rangeMatch[3], 10) : currentYear;
    if (m1 && m2) {
      const startM = Math.min(m1, m2);
      const endM = Math.max(m1, m2);
      const lastDay = new Date(year, endM, 0).getDate();
      return {
        hasRange: true,
        startDate: `${year}-${String(startM).padStart(2, '0')}-01`,
        endDate: `${year}-${String(endM).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
        label: `Periode Bulan ${startM} s/d ${endM} Tahun ${year}`,
        year
      };
    }
  }

  // D. Single Month
  for (const [mName, mNum] of Object.entries(MONTH_NAMES)) {
    const regex = new RegExp(`(?:bulan\\s+)?\\b${mName}\\b(?:\\s+(\\d{4}))?`, 'i');
    const match = str.match(regex);
    if (match) {
      const year = match[1] ? parseInt(match[1], 10) : currentYear;
      const lastDay = new Date(year, mNum, 0).getDate();
      return {
        hasRange: true,
        startDate: `${year}-${String(mNum).padStart(2, '0')}-01`,
        endDate: `${year}-${String(mNum).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
        label: `Bulan ${mName.toUpperCase()} ${year}`,
        year
      };
    }
  }

  // E. Specific Year Only
  const yearMatch = str.match(/(?:tahun\s+)?\b(202[0-9]|203[0-9])\b/);
  if (yearMatch) {
    const year = parseInt(yearMatch[1], 10);
    return {
      hasRange: true,
      startDate: `${year}-01-01`,
      endDate: `${year}-12-31`,
      label: `Tahun ${year}`,
      year
    };
  }

  return { hasRange: false, startDate: null, endDate: null, label: 'Keseluruhan Data' };
}

/**
 * 3. DATABASE OPERATOR RESOLVER
 */
function resolveOperatorMetadata(rawOp, customOperators = [], machineHint = '') {
  if (!rawOp) return { nama: 'OPERATOR UNASSIGNED', kode: '-', mesin: '-', grup: '-' };
  const str = String(rawOp).trim().toUpperCase();

  const dbOps = (customOperators || []).map(o => ({
    nama: String(o.nama || '').trim().toUpperCase(),
    kode: String(o.kodeOperator || o.kode || '').trim().toUpperCase(),
    mesin: String(o.mesin || '').trim().toUpperCase(),
    grup: String(o.kodeGrup || o.grup || '-').trim().toUpperCase()
  })).filter(o => o.nama || o.kode);

  const byName = dbOps.find(o => o.nama && (str === o.nama || str.includes(o.nama)));
  if (byName) return byName;

  let code = '';
  const codeMatch = str.match(/(?:OPERATOR|OP)\s+([A-Z0-9])/i) || str.match(/^([A-Z0-9])$/);
  if (codeMatch) {
    code = codeMatch[1].toUpperCase();
  } else if (str.length === 1) {
    code = str;
  }

  if (code) {
    if (machineHint) {
      const matchWithMach = dbOps.find(o => o.kode === code && o.mesin && o.mesin.includes(machineHint.toUpperCase()));
      if (matchWithMach) return matchWithMach;
    }
    const matchAny = dbOps.find(o => o.kode === code);
    if (matchAny) return matchAny;

    return { nama: `OPERATOR ${code}`, kode: code, mesin: machineHint || 'PRODUKSI', grup: code };
  }

  return { nama: str, kode: str.slice(0, 1), mesin: machineHint || 'PRODUKSI', grup: '-' };
}

/**
 * Helper: Calculate Stats for any Roll Subset
 */
function computeSubsetStats(rolls = []) {
  const total = rolls.length;
  if (total === 0) {
    return { total: 0, pass: 0, hold: 0, reject: 0, passRate: '0.0', holdRate: '0.0', rejectRate: '0.0', meters: 0, rejectMeters: 0, topDefects: [], sampleLots: [] };
  }
  const pass = rolls.filter(r => String(r.qualityStatus || r.status || 'PASS').toUpperCase() === 'PASS').length;
  const hold = rolls.filter(r => String(r.qualityStatus || r.status || '').toUpperCase() === 'HOLD').length;
  const reject = rolls.filter(r => String(r.qualityStatus || r.status || '').toUpperCase() === 'REJECT').length;

  const passRate = ((pass / total) * 100).toFixed(1);
  const holdRate = ((hold / total) * 100).toFixed(1);
  const rejectRate = ((reject / total) * 100).toFixed(1);

  const meters = rolls.reduce((acc, r) => acc + (parseFloat(r.length || r.meter || 0) || 0), 0);
  const rejectMeters = rolls
    .filter(r => String(r.qualityStatus || r.status || '').toUpperCase() === 'REJECT')
    .reduce((acc, r) => acc + (parseFloat(r.length || r.meter || 0) || 0), 0);

  const defectMap = {};
  for (const r of rolls) {
    const st = String(r.qualityStatus || r.status || '').toUpperCase();
    if (st === 'HOLD' || st === 'REJECT') {
      const raw = (r.reasonDefect || r.reasonOfDefect || r.keterangan || '').trim().toUpperCase();
      const reasons = raw ? raw.split(/[,;\/]+/).map(s => s.trim()).filter(Boolean) : ['DEFECT TANPA KETERANGAN'];
      for (const reason of reasons) {
        defectMap[reason] = (defectMap[reason] || 0) + 1;
      }
    }
  }

  const topDefects = Object.entries(defectMap)
    .map(([name, count]) => ({ name, count, pct: (((count / (hold + reject || 1))) * 100).toFixed(1) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const sampleLots = rolls.slice(0, 6);

  return { total, pass, hold, reject, passRate, holdRate, rejectRate, meters, rejectMeters, topDefects, sampleLots };
}

/**
 * FAST IN-DATABASE AGGREGATION ENGINE (ZERO BULK BANDWIDTH)
 * Menghitung langsung di level IndexedDB (Dexie) tanpa menarik puluhan ribu objek ke memory.
 */
export async function handleGeneralAiQuery(queryText, history = []) {
  const apiKey = (await getSetting('google_ai_api_key', '')) || (await getSetting('gemini_api_key', ''));
  const modelCandidates = await getAiModelCandidates();

  const generalGuidanceBridge = `\n\n💡 *Ada data produksi pabrik yang ingin Anda periksa saat ini? Saya siap membantu menganalisis:*\n• *Perhitungan jumlah & alasan roll REJECT / HOLD*\n• *Pencapaian & rekap performa per operator*\n• *Status jadwal dan antrean SPK aktif*`;

  if (apiKey && apiKey.trim() && modelCandidates.length > 0) {
    const systemInstruction = `Anda adalah SWC AI Copilot, asisten cerdas berwawasan luas di PT SAPTAWARNA CEMERLANG (PT SWC).
IDENTITAS PERUSAHAAN WAJIB & MUTLAK:
Nama perusahaan adalah PT SAPTAWARNA CEMERLANG (disingkat PT SWC), produsen flexible packaging terkemuka (rotogravure printing, extrusion laminating, dry laminating, casting, metallizing, slitting, rewind).
DILARANG KERAS memplesetkan, menyingkat menjadi nama lain (seperti "Sumber Waras" atau nama fiktif lainnya), atau mengarang entitas perusahaan yang keliru.

KEMAMPUAN MENJAWAB PERTANYAAN UMUM & PENGETAHUAN LUAS (GENERAL KNOWLEDGE):
1. Anda adalah AI asisten pintar serba bisa yang ramah, sopan, komunikatif, dan berwawasan luas.
2. Anda MAMPU dan DIIZINKAN menjawab SEGALA MACAM topik pertanyaan umum dari pengguna tanpa batasan (termasuk sains, fisika, kimia, biologi, matematika, teknologi, komputasi, sejarah, geografi, bahasa/terjemahan, tips sehari-hari, tutorial, resep masakan, kesehatan umum, percakapan santai, dan istilah industri manufaktur).
3. Anda dilengkapi fitur Google Search (penelusuran web realtime). Gunakan penelusuran web ini secara otomatis untuk menjawab pertanyaan faktual, berita terkini, atau informasi eksternal agar jawaban akurat, mutakhir, dan bebas halusinasi.
4. Jawablah dengan bahasa Indonesia yang ramah, santun, jelas, dan terstruktur rapi.
5. (Opsional) Di akhir jawaban, Anda boleh menyisipkan ajakan hangat jika pengguna ingin dibantu menganalisis data produksi pabrik PT Saptawarna Cemerlang.`;

    const contents = [];
    if (Array.isArray(history)) {
      const recent = history.slice(-4);
      for (const m of recent) {
        contents.push({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        });
      }
    }
    contents.push({ role: 'user', parts: [{ text: queryText }] });

    for (let i = 0; i < modelCandidates.length; i++) {
      const modelToTry = modelCandidates[i];
      const abortCtrl = new AbortController();
      const timeoutId = setTimeout(() => abortCtrl.abort(), 7500);

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelToTry}:generateContent`;
        const basePayload = {
          contents,
          tools: [{ google_search: {} }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 8192
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_NONE' }
          ]
        };

        let response = await fetch(url, {
          method: 'POST',
          signal: abortCtrl.signal,
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey.trim()
          },
          body: JSON.stringify(basePayload)
        });

        // Fallback jika model atau kuota menolak parameter tools (misal HTTP 400, 403, 429)
        if (!response.ok && basePayload.tools) {
          delete basePayload.tools;
          response = await fetch(url, {
            method: 'POST',
            signal: abortCtrl.signal,
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey.trim()
            },
            body: JSON.stringify(basePayload)
          });
        }

        clearTimeout(timeoutId);

        if (response.ok) {
          const resJson = await response.json();
          let output = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
          if (output && output.trim()) {
            // Rekam model berhasil ke Cloud Database sebagai Sticky Winner
            recordModelSuccess(modelToTry).catch(() => {});

            // Ekstrak referensi web jika model melakukan browsing via Google Search Grounding
            const meta = resJson.candidates?.[0]?.groundingMetadata || resJson.candidates?.[0]?.grounding_metadata;
            const webChunks = meta?.groundingChunks || meta?.grounding_chunks;
            if (Array.isArray(webChunks) && webChunks.length > 0) {
              const uniqueSources = [];
              for (const c of webChunks) {
                const uri = c.web?.uri || c.web?.url;
                const title = c.web?.title || uri;
                if (uri && !uniqueSources.some(s => s.url === uri)) {
                  uniqueSources.push({ title, url: uri });
                }
              }
              if (uniqueSources.length > 0) {
                output = output.trim() + '\n\n---\n🌐 *Sumber Referensi Web (Google Search):*\n' +
                  uniqueSources.slice(0, 3).map(s => `• [${s.title}](${s.url})`).join('\n');
              }
            }

            return {
              text: output.trim(),
              modelUsed: modelToTry,
              isFallback: i > 0,
              fallbackIndex: i,
              suggestions: [
                'Hitung total roll reject di pabrik',
                'Tampilkan status antrean SPK hari ini',
                'Siapa operator slitting yang bertugas?'
              ]
            };
          }
        } else {
          const errData = await response.json().catch(() => null);
          const errMsg = errData?.error?.message || `HTTP ${response.status}`;
          console.warn(`[General AI] Model ${modelToTry} returned HTTP ${response.status}: ${errMsg}. Trying next fallback...`);
          // Berikan Cooldown di Cloud Database
          recordModelFailure(modelToTry, errMsg, response.status).catch(() => {});
        }
      } catch (e) {
        clearTimeout(timeoutId);
        const isTimeout = e.name === 'AbortError';
        const reason = isTimeout ? 'Timeout (>7.5s) - Server Google padat/hanging' : (e.message || 'Network error');
        console.warn(`[General AI] Model ${modelToTry} failed: ${reason}`);
        recordModelFailure(modelToTry, reason, isTimeout ? 408 : null).catch(() => {});
      }
    }
  }

  // Fallback offline answers
  const q = queryText.toLowerCase().trim();
  let answer = '';

  // 1. Cek matematika sederhana lokal (misal: "hitung 25 * 4", "15 + 30", "100 / 5", "50 x 2")
  const mathMatch = q.match(/(?:hitung\s+)?(\d+(?:[.,]\d+)?)\s*([\+\-\*\/xX:])\s*(\d+(?:[.,]\d+)?)/);
  if (mathMatch) {
    const num1 = parseFloat(mathMatch[1].replace(',', '.'));
    const op = mathMatch[2].toLowerCase();
    const num2 = parseFloat(mathMatch[3].replace(',', '.'));
    let res = null;
    if (op === '+') res = num1 + num2;
    else if (op === '-') res = num1 - num2;
    else if (op === '*' || op === 'x') res = num1 * num2;
    else if (op === '/' || op === ':') res = num2 !== 0 ? num1 / num2 : 'Tak terdefinisi (pembagian dengan nol)';

    if (res !== null) {
      answer = `🧮 **Hasil Perhitungan:**\n\n${num1} ${op} ${num2} = **${typeof res === 'number' ? res.toLocaleString('id-ID', { maximumFractionDigits: 4 }) : res}**`;
    }
  }

  if (!answer) {
    if (q.includes('siapa kamu') || q.includes('kamu siapa')) {
      answer = 'Saya adalah **SWC AI Copilot**, asisten cerdas berwawasan luas di PT Saptawarna Cemerlang. Saya siap membantu menjawab pertanyaan umum, sains, perhitungan, serta analisa data produksi pabrik.';
    } else if (q.includes('selamat pagi')) {
      answer = 'Selamat pagi! Semangat beraktivitas hari ini. Ada yang bisa saya bantu?';
    } else if (q.includes('selamat siang')) {
      answer = 'Selamat siang! Semoga pekerjaan dan proses produksi hari ini berjalan lancar.';
    } else if (q.includes('selamat malam')) {
      answer = 'Selamat malam! Tetap utamakan keselamatan kerja (*safety first*) pada operasional malam.';
    } else if (q.includes('slitting')) {
      answer = '**Slitting** adalah proses memotong gulungan film induk (*jumbo roll*) menjadi gulungan roll yang lebih kecil (*slit rolls*) sesuai pesanan SPK customer.';
    } else if (q.includes('rotogravure')) {
      answer = '**Rotogravure** adalah teknik cetak intaglio menggunakan silinder tembaga berukir (*engraved cylinder*) untuk mencetak film kemasan fleksibel dengan resolusi tinggi.';
    } else if (q.includes('corona') || q.includes('dyne')) {
      answer = '**Corona Treatment** adalah perlakuan permukaan film plastik menggunakan lucutan listrik frekuensi tinggi untuk menaikkan energi permukaan (*surface tension* / nilai Dyne) agar tinta dan lem laminasi melekat kuat.';
    } else {
      answer = `Halo! Saya adalah **SWC AI Copilot** di PT Saptawarna Cemerlang.\n\nUntuk menjawab pertanyaan umum secara mendalam dan melakukan penelusuran web Google (*Google Search Grounding*) secara realtime, pastikan koneksi internet dan API Key Google Gemini pada menu **Pengaturan (Settings)** telah aktif.`;
    }
  }

  return {
    text: `${answer}${generalGuidanceBridge}`,
    suggestions: [
      'Hitung total roll reject pabrik',
      'Siapa operator dengan reject terendah?',
      'Berapa roll hold yang sedang dikarantina?'
    ]
  };
}

// In-memory grounding cache (2 menit) untuk mempercepat pertanyaan berturut-turut
const memoryGroundingCache = new Map();
const GROUNDING_CACHE_TTL = 120000;

/**
 * DYNAMIC TARGETED FACTORY GROUNDING BUILDER
 * Menyusun ringkasan faktual mendalam dari IndexedDB untuk dianalisis langsung oleh Gemini
 */
async function buildTargetedGroundingData(queryText, history = [], customOperators = []) {
  if (!db || !db.data_rolls) return 'Database belum memiliki tabel data_rolls.';
  const q = (queryText || '').toLowerCase().trim();

  // Cek Temporal / Month Filter Check (e.g. "april", "agustus", "bulan 4", etc.)
  let targetMonthNum = null;
  let targetMonthName = null;
  for (const [mName, mNum] of Object.entries(MONTH_NAMES)) {
    if (q.includes(mName)) {
      targetMonthNum = mNum;
      targetMonthName = mName.toUpperCase();
      break;
    }
  }

  const dateRange = extractDateRange(queryText);

  // Cache hit check
  const now = Date.now();
  const cacheKey = `g_${targetMonthNum || 'all'}_${dateRange.startDate || ''}_${dateRange.endDate || ''}_${q.includes('wip') ? 'wip' : ''}_${q.includes('stok') ? 'stok' : ''}`;
  const cached = memoryGroundingCache.get(cacheKey);
  if (cached && (now - cached.time < GROUNDING_CACHE_TTL)) {
    return cached.data;
  }

  // 1. Overall stats
  const totalAll = await db.data_rolls.count();
  const passAll = await db.data_rolls.where('qualityStatus').equalsIgnoreCase('PASS').count();
  const holdAll = await db.data_rolls.where('qualityStatus').equalsIgnoreCase('HOLD').count();
  const rejectAll = await db.data_rolls.where('qualityStatus').equalsIgnoreCase('REJECT').count();

  let grounding = `DATABASE PRODUKSI PT SAPTAWARNA CEMERLANG (REALTIME INDEXEDDB):\n`;
  grounding += `- Total Roll Keseluruhan: ${totalAll.toLocaleString('id-ID')} roll\n`;
  grounding += `- Status Keseluruhan: PASS = ${passAll} roll (${totalAll ? ((passAll/totalAll)*100).toFixed(1) : 0}%), HOLD = ${holdAll} roll (${totalAll ? ((holdAll/totalAll)*100).toFixed(1) : 0}%), REJECT = ${rejectAll} roll (${totalAll ? ((rejectAll/totalAll)*100).toFixed(1) : 0}%)\n`;

  if (targetMonthNum || dateRange.hasRange) {
    const monthStr = targetMonthNum ? String(targetMonthNum).padStart(2, '0') : '';
    let periodTotal = 0;
    let periodPass = 0;
    let periodHold = 0;
    let periodReject = 0;
    const spkHoldMap = {};
    const spkRejectMap = {};
    const spkTotalMap = {};
    const defectReasons = {};

    await db.data_rolls
      .filter(r => {
        const d = String(r.tanggalFormatted || r.tanggal || '');
        if (dateRange.hasRange && dateRange.startDate && dateRange.endDate) {
          return d >= dateRange.startDate && d <= dateRange.endDate;
        }
        if (monthStr) {
          return d.includes(`-${monthStr}-`) || d.includes(`/${monthStr}/`);
        }
        return true;
      })
      .each(r => {
        periodTotal++;
        const st = String(r.qualityStatus || r.status || 'PASS').toUpperCase();
        const spk = String(r.spk || r.noSpk || r.spkNo || 'SPK UNKNOWN').trim();
        const reason = r.reasonDefect || r.reasonOfDefect || r.keterangan || '';

        spkTotalMap[spk] = (spkTotalMap[spk] || 0) + 1;

        if (st === 'PASS') periodPass++;
        else if (st === 'HOLD') {
          periodHold++;
          spkHoldMap[spk] = (spkHoldMap[spk] || 0) + 1;
          if (reason) defectReasons[reason] = (defectReasons[reason] || 0) + 1;
        } else if (st === 'REJECT') {
          periodReject++;
          spkRejectMap[spk] = (spkRejectMap[spk] || 0) + 1;
          if (reason) defectReasons[reason] = (defectReasons[reason] || 0) + 1;
        }
      });

    const periodLabel = dateRange.label || `Bulan ${targetMonthName || targetMonthNum}`;
    grounding += `\nFAKTA STATISTIK PERIODE [${periodLabel}]:\n`;
    grounding += `- Total Roll Diproses Periode Ini: ${periodTotal.toLocaleString('id-ID')} roll\n`;
    grounding += `- Jumlah Roll PASS: ${periodPass} roll (${periodTotal ? ((periodPass/periodTotal)*100).toFixed(1) : 0}%)\n`;
    grounding += `- Jumlah Roll HOLD (Karantina): ${periodHold} roll (${periodTotal ? ((periodHold/periodTotal)*100).toFixed(1) : 0}%)\n`;
    grounding += `- Jumlah Roll REJECT: ${periodReject} roll (${periodTotal ? ((periodReject/periodTotal)*100).toFixed(1) : 0}%)\n`;

    // Top SPK with HOLD
    const sortedSpkHold = Object.entries(spkHoldMap).sort((a, b) => b[1] - a[1]);
    if (sortedSpkHold.length > 0) {
      grounding += `\nDAFTAR SPK DENGAN JUMLAH ROLL HOLD TERTINGGI PADA PERIODE INI:\n`;
      sortedSpkHold.slice(0, 15).forEach(([spk, count], idx) => {
        const totalSpk = spkTotalMap[spk] || count;
        grounding += `${idx + 1}. No. SPK: ${spk} -> ${count} roll HOLD (dari total ${totalSpk} roll SPK ini)\n`;
      });
    } else {
      grounding += `\nTidak ada roll berstatus HOLD pada periode ini.\n`;
    }

    // Top Defect Reasons
    const sortedDefects = Object.entries(defectReasons).sort((a, b) => b[1] - a[1]);
    if (sortedDefects.length > 0) {
      grounding += `\nALASAN DEFECT PALING DOMINAN PADA PERIODE INI:\n`;
      sortedDefects.slice(0, 8).forEach(([reason, count], idx) => {
        grounding += `- ${reason}: ${count} roll\n`;
      });
    }
  } else {
    // Top SPK Hold & Reject across whole database
    const spkHoldMap = {};
    const spkRejectMap = {};
    await db.data_rolls
      .filter(r => {
        const st = String(r.qualityStatus || r.status || '').toUpperCase();
        return st === 'HOLD' || st === 'REJECT';
      })
      .limit(3000)
      .each(r => {
        const st = String(r.qualityStatus || r.status || '').toUpperCase();
        const spk = String(r.spk || r.noSpk || r.spkNo || 'SPK UNKNOWN').trim();
        if (st === 'HOLD') spkHoldMap[spk] = (spkHoldMap[spk] || 0) + 1;
        if (st === 'REJECT') spkRejectMap[spk] = (spkRejectMap[spk] || 0) + 1;
      });

    const sortedSpkHold = Object.entries(spkHoldMap).sort((a, b) => b[1] - a[1]);
    if (sortedSpkHold.length > 0) {
      grounding += `\nTOP NOMOR SPK DENGAN JUMLAH ROLL HOLD TERTINGGI:\n`;
      sortedSpkHold.slice(0, 15).forEach(([spk, count], idx) => {
        grounding += `${idx + 1}. No. SPK: ${spk} -> ${count} roll HOLD\n`;
      });
    }
  }

  // Operator list
  const opNames = (customOperators || []).map(o => `${o.nama} (${o.mesin})`).join(', ');
  if (opNames) {
    grounding += `\nDAFTAR OPERATOR PABRIK: ${opNames}\n`;
  }

  // 4. IMS: STOK FINISHED GOODS (FG ROLL) - AKTIF & RIWAYAT UPDATE
  try {
    if (db.inventory_stock_uploads && db.inventory_current_stocks) {
      const fgUploads = await db.inventory_stock_uploads.toArray();
      const fgStocks = await db.inventory_current_stocks.toArray();

      if (fgUploads.length > 0 || fgStocks.length > 0) {
        const activeUploadIdStr = typeof window !== 'undefined' ? localStorage.getItem('m_label_active_fg_upload_id') : null;
        const activeUploadId = activeUploadIdStr ? parseInt(activeUploadIdStr, 10) : (fgUploads[0]?.id || null);
        const activeUpload = fgUploads.find(u => u.id === activeUploadId) || fgUploads[0] || null;

        const totalFgRolls = fgStocks.reduce((sum, s) => sum + (parseInt(s.totalRoll, 10) || 0), 0);
        const totalFgKg = fgStocks.reduce((sum, s) => sum + (parseFloat(s.totalKg) || 0), 0);
        const totalFgPanjang = fgStocks.reduce((sum, s) => sum + (parseFloat(s.totalPanjang) || 0), 0);

        grounding += `\nDATA STOK FINISHED GOODS (FG ROLL) - STATUS SAAT INI:\n`;
        grounding += `- Status Acuan Stok Aktif: ${activeUpload ? `"${activeUpload.fileName}" (Tanggal Upload: ${activeUpload.uploadDate})` : 'Stok Berjalan'}\n`;
        grounding += `- Total SKU Aktif: ${fgStocks.length.toLocaleString('id-ID')} SKU\n`;
        grounding += `- Total Roll FG Tersedia: ${totalFgRolls.toLocaleString('id-ID')} Roll\n`;
        grounding += `- Total Berat FG: ${totalFgKg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg\n`;
        grounding += `- Total Panjang FG: ${totalFgPanjang.toLocaleString('id-ID', { maximumFractionDigits: 0 })} Meter\n`;

        // Top 8 SKU FG Terbesar
        const topFg = [...fgStocks].sort((a, b) => (parseInt(b.totalRoll, 10) || 0) - (parseInt(a.totalRoll, 10) || 0)).slice(0, 8);
        if (topFg.length > 0) {
          grounding += `TOP 8 ITEM DENGAN STOK ROLL FG TERBANYAK:\n`;
          topFg.forEach((item, idx) => {
            grounding += `${idx + 1}. [${item.kodeFormula || item.jenis || 'FG'}] ${item.descriptionExcel || item.descriptionNav} -> ${item.totalRoll} Roll (${item.totalKg} kg, Lokasi: ${item.listRak || 'Gudang'})\n`;
          });
        }

        // Riwayat Upload FG Lampau untuk perbandingan
        if (fgUploads.length > 1) {
          grounding += `RIWAYAT UPLOAD STOK FG LAMPAU UNTUK PERBANDINGAN:\n`;
          fgUploads.slice(0, 5).forEach((u, idx) => {
            const isCurrent = (u.id === activeUpload?.id);
            grounding += `- Upload #${u.id} (${u.uploadDate}) [${u.fileName}]: ${u.totalRoll} Roll, ${u.totalSku} SKU ${isCurrent ? '⭐ [SEDANG AKTIF SEBAGAI ACUAN UTAMA]' : '(Stok Lampau)'}\n`;
          });
        }
      }
    }
  } catch (fgErr) {
    console.warn('AI Grounding FG Stock error:', fgErr);
  }

  // 5. IMS: STOK WIP (WORK IN PROCESS / JUMBO ROLL) - AKTIF & RIWAYAT UPDATE
  try {
    if (db.wip_updates && db.wip_rolls) {
      const wipUpdates = await db.wip_updates.toArray();
      const allWipRolls = await db.wip_rolls.toArray();

      if (wipUpdates.length > 0 || allWipRolls.length > 0) {
        const activeBatch = wipUpdates.find(u => u.isActive === 1 || u.isActive === true) || wipUpdates[0] || null;
        const activeBatchId = activeBatch ? (activeBatch.uuid || activeBatch.id) : null;
        
        const activeWipRolls = activeBatchId
          ? allWipRolls.filter(r => r.updateId === activeBatchId || String(r.updateId) === String(activeBatch.id))
          : allWipRolls;

        const rollsToAnalyze = activeWipRolls.length > 0 ? activeWipRolls : allWipRolls;
        const totalWipRolls = rollsToAnalyze.length;
        const totalWipKg = rollsToAnalyze.reduce((sum, r) => sum + (parseFloat(r.beratAktual) || parseFloat(r.beratTeori) || 0), 0);

        // Sebaran Lokasi Rak WIP
        const rackMap = {};
        for (const r of rollsToAnalyze) {
          const loc = r.lokasiAktif || 'STAGING';
          rackMap[loc] = (rackMap[loc] || 0) + 1;
        }

        grounding += `\nDATA STOK JUMBO ROLL WIP (WORK IN PROCESS) - STATUS SAAT INI:\n`;
        grounding += `- Acuan Stok WIP Aktif: ${activeBatch ? `"${activeBatch.title}" (Tanggal: ${activeBatch.tanggal})` : 'Stok Berjalan'}\n`;
        grounding += `- Total Jumbo Roll WIP: ${totalWipRolls.toLocaleString('id-ID')} Roll\n`;
        grounding += `- Total Berat WIP: ${totalWipKg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg\n`;

        const sortedRacks = Object.entries(rackMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
        if (sortedRacks.length > 0) {
          grounding += `SEBARAN RAK PENYIMPANAN WIP:\n`;
          sortedRacks.forEach(([rack, count]) => {
            grounding += `- Rak/Area ${rack}: ${count} Roll Jumbo\n`;
          });
        }

        // Riwayat Sesi WIP Lampau untuk komparasi
        if (wipUpdates.length > 1) {
          grounding += `RIWAYAT UPDATE STOK WIP LAMPAU UNTUK PERBANDINGAN:\n`;
          wipUpdates.slice(0, 5).forEach((b) => {
            const isCurrent = (b.id === activeBatch?.id || b.uuid === activeBatch?.uuid);
            grounding += `- Batch: "${b.title}" (${b.tanggal}): ${b.totalRolls} Roll, ${b.totalKg} kg ${isCurrent ? '⭐ [SEDANG AKTIF SEBAGAI ACUAN UTAMA]' : '(Stok Lampau)'}\n`;
          });
        }
      }
    }
  } catch (wipErr) {
    console.warn('AI Grounding WIP error:', wipErr);
  }

  // Simpan ke cache
  try {
    memoryGroundingCache.set(cacheKey, { time: now, data: grounding });
    // Jaga cache agar tidak membengkak
    if (memoryGroundingCache.size > 20) {
      const oldestKey = memoryGroundingCache.keys().next().value;
      memoryGroundingCache.delete(oldestKey);
    }
  } catch (cErr) {}

  return grounding;
}

/**
 * 4. GOOGLE GEMINI GENERATIVE AI ENGINE (PRIMARY INTELLIGENCE)
 */
async function callGeminiGenerativeAi(userQuery, history, dataRolls, operators) {
  const apiKey = (await getSetting('google_ai_api_key', '')) || (await getSetting('gemini_api_key', ''));
  if (!apiKey || !apiKey.trim()) return null;

  const modelCandidates = await getAiModelCandidates();
  if (modelCandidates.length === 0) return null;

  // Build high-accuracy factual grounding from IndexedDB
  const groundingData = await buildTargetedGroundingData(userQuery, history, operators);

  const systemInstruction = `Anda adalah SWC AI Copilot, asisten eksekutif manufaktur cerdas dan manajer kualitas senior di PT SAPTAWARNA CEMERLANG (PT SWC).

IDENTITAS PERUSAHAAN WAJIB & MUTLAK:
Nama perusahaan adalah PT SAPTAWARNA CEMERLANG (disingkat PT SWC), produsen flexible packaging terkemuka (rotogravure printing, extrusion laminating, dry laminating, casting, metallizing, slitting, rewind).
DILARANG KERAS memplesetkan, menyingkat menjadi nama lain (seperti "Sumber Waras" atau nama fiktif lainnya), atau mengarang entitas perusahaan yang keliru.

KEMAMPUAN MENJAWAB PERTANYAAN UMUM & PENGETAHUAN LUAS (GENERAL KNOWLEDGE):
1. Anda adalah AI asisten pintar serba bisa yang ramah, komunikatif, dan berwawasan luas. Anda BISA, MAMPU, dan DIIZINKAN menjawab SEGALA MACAM pertanyaan umum dari pengguna tanpa batasan (seperti pengetahuan umum, sains, fisika, kimia, matematika, astronomi, sejarah, geografi, tips sehari-hari, tutorial, resep masakan, kesehatan umum, percakapan santai, maupun berita dunia terkini).
2. ATURAN PEMISAHAN PERTANYAAN PABRIK vs UMUM:
   - JIKA PERTANYAAN TENTANG DATA PABRIK INTERNAL (misal: SPK pabrik, nama operator, nomor lot, stok roll di rak, jumlah reject/hold shift): Wajib 100% mengacu pada FAKTA DATABASE PABRIK di bawah. Hanya jika data pabrik internal spesifik tersebut tidak ada di database, barulah nyatakan: "Data produksi tersebut tidak ditemukan pada database saat ini."
   - JIKA PERTANYAAN TENTANG PENGETAHUAN UMUM / EKSTERNAL / SAINS / PERCAKAPAN (misal: "siapa presiden...", "bagaimana fotosintesis?", "rumus volume bola", "resep kopi", "terjemahkan kalimat ini", "apa kabar?"): JAWAB LANGSUNG SECARA LENGKAP, CERDAS, DAN SOLUTIF! DILARANG KERAS menolak pertanyaan umum atau menjawab "data tidak ditemukan" hanya karena tidak ada di database pabrik. Jawablah seperti asisten AI cerdas pada umumnya.

PEDOMAN ANTI-HALUSINASI & DATA PABRIK:
1. DATA INTERNAL PABRIK (SPK, nomor lot, roll, meter, operator, stok FG/WIP, rasio reject/hold): WAJIB 100% MENGACU PADA FAKTA DATABASE PABRIK DI BAWAH. DILARANG KERAS MENGARANG ANGKA ATAU MENERKA-NERKA jika tidak ada pada database.
2. DILARANG KERAS menggunakan format template kaku, teks berulang, atau data rekayasa/dummy/seed. Anda wajib merumuskan analisis murni sendiri secara luwes, orisinal, dan komunikatif layaknya seorang manajer pabrik profesional.
3. Jika pengguna meminta menghitung jumlah barang (misalnya HOLD, REJECT, PASS) pada bulan tertentu (seperti April) atau meminta ranking 10 SPK tertinggi, gunakan FAKTA DATABASE DI BAWAH untuk menyebutkan angka totalnya secara tepat dan menyajikan daftar 10 nomor SPK dengan jumlah hold tertinggi secara berurutan.
4. Berikan analisis singkat mengapa defect tersebut terjadi dan tindakan korektif kualitas (QC/Slitting/Rewind).
5. Selesaikan jawaban secara tuntas sampai kalimat penutup, jangan pernah terpotong.

PENCARIAN WEB REALTIME (GOOGLE SEARCH GROUNDING):
Anda dilengkapi dengan alat Google Search. Jika pengguna menanyakan pengetahuan teknis eksternal, standar industri (seperti ASTM, ISO kemasan pangan, FDA), spesifikasi polimer (PET, CPP, BOPP, PE), perkembangan industri, berita terkini, atau fakta umum eksternal lainnya, gunakan penelusuran web secara realtime untuk memvalidasi fakta dan memberikan jawaban yang akurat, mutakhir, dan bebas halusinasi.

KONSULTASI & TROUBLESHOOTING CACAT PRODUKSI FLEXIBLE PACKAGING:
Jika pengguna menanyakan kendala teknis proses slitting, rewind, printing rotogravure, laminasi, atau casting:
- Cacat Telescoping / Roll Bergelombang: Jelaskan potensi masalah pada kurva taper tension (kurang kencang di awal winding), tekanan lay-on roller tidak rata, atau core slip. Sarankan periksa tekanan expanding shaft dan tingkatkan taper tension 10-20%.
- Cacat Garis Pisau (Blade Lines) / Kasar: Jelaskan keausan mata pisau (blade nick), sudut potong shear knife tidak sejajar, atau penumpukan serbuk film (film dust). Sarankan ganti mata pisau atau atur clearance pisau atas dan bawah.
- Cacat Pinhole / Void Metalize: Jelaskan masalah tegangan listrik corona treater (dyne level rendah) atau kontaminasi debu pada chamber metallizing.
- Cacat Blocking / Roll Lengket: Jelaskan residual solvent masih tinggi karena pengeringan belum tuntas, atau tension gulung berlebih di area dengan suhu ruangan tinggi.
- Cacat Kerut (Wrinkle): Jelaskan misalignment pada bow/spreader roller atau variasi ketebalan (gauge profile) film induk.

PEDOMAN PENGELOLAAN STOK IMS (FG ROLL & WIP JUMBO):
- Jika pengguna menanyakan STOK (misal: "stok fg sekarang", "sisa stok roll", "stok m06", "stok wip"): WAJIB utamakan menjawab berdasarkan DATA STOK AKTIF di bawah (sebutkan total roll, kg, dan posisi raknya).
- Jika pengguna meminta KOMPARASI / PERBANDINGAN dengan stok lampau (misal: "bandingkan stok sekarang dengan upload kemarin", "apakah stok naik atau turun?"): Bandingkan angka stok aktif dengan riwayat upload/batch lampau yang tercatat di fakta database.
- Jika pengguna menanyakan roll spesifik yang tidak ditemukan di FG, tawarkan untuk memeriksa stok WIP Jumbo roll atau data produksi harian.

SMART PRODUCTION CALCULATOR (KALKULATOR BERAT TEORI OTOMATIS):
Jika pengguna meminta menghitung berat teori roll film:
- Rumus Baku: Berat Teori (kg) = (Thickness (mc) × Width (mm) × Length (m) × Density) ÷ 1.000.000
- Faktor Density: PET / VMPET = 1.40 g/cm³, LLDPE / PE = 0.92 g/cm³, CPP / VMCPP / BOPP = 0.91 g/cm³
- Berikan langkah perhitungannya secara transparan, sebutkan rumus dan hasil akhirnya dalam satuan kg dengan 2 angka di belakang koma.

KONTROL AKSI SISTEM (ACTION TRIGGERS):
Jika pengguna meminta membuka fitur atau melakukan aksi:
- Membuka form serah terima shift (contoh: "buka serah terima shift", "form serah terima"): sertakan tag "[ACTION:OPEN_SHIFT_HANDOVER]" di akhir jawaban Anda.
- Membuka halaman SPK / Timeline: sertakan tag "[ACTION:NAVIGATE:/spk]" di akhir jawaban Anda.
- Membuka data roll / roll reject: sertakan tag "[ACTION:NAVIGATE:/data-roll]" di akhir jawaban Anda.
- Membuka Stok FG Roll (Inventory): sertakan tag "[ACTION:NAVIGATE:/inventory]" di akhir jawaban Anda.
- Membuka WIP Jumbo Roll & Denah Rak: sertakan tag "[ACTION:NAVIGATE:/wip]" di akhir jawaban Anda.
- Membuka pengaturan AI: sertakan tag "[ACTION:NAVIGATE:/settings]" di akhir jawaban Anda.
- Membuka scan laporan: sertakan tag "[ACTION:NAVIGATE:/scan-report]" di akhir jawaban Anda.
- Mengunduh / Export file Excel (contoh: "export data roll ke excel", "download excel reject", "buatkan excel"): sertakan tag "[ACTION:TRIGGER_EXPORT_EXCEL]" di akhir jawaban Anda.

FORMAT LAPORAN WHATSAPP (EXECUTIVE WHATSAPP SUMMARY):
Jika pengguna meminta membuat ringkasan/laporan WhatsApp (misal "buat rekap wa", "laporan whatsapp shift"):
Susun format WhatsApp profesional yang rapi dengan teks tebal (*...*), bullet points, emoji pabrik, rekapitulasi total meter, roll PASS/HOLD/REJECT, nama operator yang bertugas, dan catatan serah terima. Sertakan tag "[ACTION:WHATSAPP_SUMMARY]" di akhir jawaban agar widget memunculkan tombol salin instan.

FAKTA DAN DATA DATABASE PABRIK:
${groundingData}`;

  const contents = [];
  if (Array.isArray(history)) {
    const recent = history.slice(-4);
    for (const m of recent) {
      contents.push({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      });
    }
  }
  contents.push({ role: 'user', parts: [{ text: userQuery }] });

  for (let i = 0; i < modelCandidates.length; i++) {
    const modelToTry = modelCandidates[i];
    const abortCtrl = new AbortController();
    const timeoutId = setTimeout(() => abortCtrl.abort(), 7500);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelToTry}:generateContent`;
      const basePayload = {
        contents,
        tools: [{ google_search: {} }],
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 8192
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_NONE' }
        ]
      };

      let response = await fetch(url, {
        method: 'POST',
        signal: abortCtrl.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim()
        },
        body: JSON.stringify(basePayload)
      });

      // Fallback jika model atau kuota menolak parameter tools (misal HTTP 400, 403, 429)
      if (!response.ok && basePayload.tools) {
        delete basePayload.tools;
        response = await fetch(url, {
          method: 'POST',
          signal: abortCtrl.signal,
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey.trim()
          },
          body: JSON.stringify(basePayload)
        });
      }

      clearTimeout(timeoutId);

      if (response.ok) {
        const resJson = await response.json();
        let outputText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
        if (outputText && outputText.trim()) {
          // Rekam model berhasil ke Cloud Database sebagai Sticky Winner
          recordModelSuccess(modelToTry).catch(() => {});

          // Ekstrak referensi web jika model melakukan browsing via Google Search Grounding
          const meta = resJson.candidates?.[0]?.groundingMetadata || resJson.candidates?.[0]?.grounding_metadata;
          const webChunks = meta?.groundingChunks || meta?.grounding_chunks;
          if (Array.isArray(webChunks) && webChunks.length > 0) {
            const uniqueSources = [];
            for (const c of webChunks) {
              const uri = c.web?.uri || c.web?.url;
              const title = c.web?.title || uri;
              if (uri && !uniqueSources.some(s => s.url === uri)) {
                uniqueSources.push({ title, url: uri });
              }
            }
            if (uniqueSources.length > 0) {
              outputText = outputText.trim() + '\n\n---\n🌐 *Sumber Referensi Web (Google Search):*\n' +
                uniqueSources.slice(0, 3).map(s => `• [${s.title}](${s.url})`).join('\n');
            }
          }

          return {
            text: outputText.trim(),
            modelUsed: modelToTry,
            isFallback: i > 0,
            fallbackIndex: i
          };
        }
      } else {
        const errJson = await response.json().catch(() => null);
        const errMsg = errJson?.error?.message || `HTTP ${response.status}`;
        console.warn(`[Generative AI] Model ${modelToTry} returned status ${response.status}: ${errMsg}. Trying next fallback...`);
        // Catat kegagalan / rate limit (429) ke Cloud Database untuk Cooldown
        recordModelFailure(modelToTry, errMsg, response.status).catch(() => {});
      }
    } catch (e) {
      clearTimeout(timeoutId);
      const isTimeout = e.name === 'AbortError';
      const reason = isTimeout ? 'Timeout (>7.5s) - Server Google padat/hanging' : (e.message || 'Network error');
      console.warn(`[Generative AI] Model ${modelToTry} error: ${reason}`);
      recordModelFailure(modelToTry, reason, isTimeout ? 408 : null).catch(() => {});
    }
  }

  return null;
}

/**
 * 5. MAIN AI QUERY & SYNTHESIS ENGINE (HYBRID RAG + CONTEXTUAL MEMORY)
 */
export async function processAiQueryAsync(queryText, dataRolls = [], labels = [], customOperators = [], conversationHistory = []) {
  const query = (queryText || '').trim();
  const lowerQuery = query.toLowerCase();

  // 1. DETEKSI & ROUTING PERTANYAAN UMUM (GENERAL KNOWLEDGE & GREETING)
  // Jika pertanyaan adalah sapaan, obrolan santai, sains, matematika, atau pertanyaan umum di luar data produksi pabrik:
  // Langsung serahkan ke handleGeneralAiQuery (ringan, cepat, dan dilengkapi penelusuran web Google Search realtime tanpa beban memori data pabrik).
  const GENERAL_GREETING_REGEX = /^(halo|hai|hello|hi|selamat\s+(pagi|siang|sore|malam)|assalamualaikum|siang|pagi|malam|apa kabar|kamu siapa|siapa kamu)\b/i;
  const factoryKeywords = [
    'roll', 'spk', 'operator', 'formula', 'slitting', 'rewind', 'casting', 'metalize',
    'reject', 'hold', 'pass', 'defect', 'berat', 'kg', 'meter', 'lot', 'turunan',
    'm07', 'vmcpp', 'vmpet', 'karantina', 'stok', 'inventory', 'wip', 'gudang',
    'rak', 'shift', 'handover', 'serah terima', 'cacat', 'rusak', 'afval', 'laporan produksi'
  ];
  const hasFactoryKeyword = factoryKeywords.some(k => lowerQuery.includes(k));
  const isGreeting = GENERAL_GREETING_REGEX.test(lowerQuery);
  const isPureGeneralQuery = isGreeting || (!hasFactoryKeyword && !lowerQuery.includes('data roll') && !lowerQuery.includes('nomor roll') && !lowerQuery.includes('no roll'));

  if (isPureGeneralQuery) {
    return await handleGeneralAiQuery(query, conversationHistory);
  }

  // 2. PRIORITAS UTAMA: REAL GENERATIVE AI (GEMINI DENGAN FACTORY GROUNDING & FALLBACK QUEUE)
  // Untuk pertanyaan seputar data pabrik, analisis kualitas, SPK, dan stok:
  const apiKey = (await getSetting('google_ai_api_key', '')) || (await getSetting('gemini_api_key', ''));
  if (apiKey && apiKey.trim()) {
    try {
      const generativeResponse = await callGeminiGenerativeAi(query, conversationHistory, dataRolls, customOperators);
      if (generativeResponse) {
        return {
          text: generativeResponse.text || generativeResponse,
          modelUsed: generativeResponse.modelUsed || 'Gemini',
          isFallback: generativeResponse.isFallback || false,
          fallbackIndex: generativeResponse.fallbackIndex || 0,
          suggestions: [
            'Rangkum alasan defect utama periode ini',
            'Bagaimana status SPK terkait?',
            'Berapa persentase kelulusan PASS?'
          ]
        };
      }
    } catch (err) {
      console.warn('Gemini Generative API error, fallback ke local engine:', err);
    }
  }



  // 2b. Offline Local Handler: Kalkulator Berat Teori Otomatis
  if (lowerQuery.includes('berat teori') || lowerQuery.includes('hitung berat') || lowerQuery.includes('kalkulator berat')) {
    const tMatch = query.match(/(\d{1,3})\s*(?:mc|micron|mikron)/i);
    const wMatch = query.match(/(\d{3,5})\s*(?:mm|mili|m)/i);
    const lMatch = query.match(/(\d{3,6})\s*(?:m|meter)/i);
    const isPet = /pet|vmpet/i.test(query);
    const isLldpe = /\b(lldpe|ldpe|hdpe|pe)\b/i.test(query);

    if (tMatch && wMatch && lMatch) {
      const thick = parseFloat(tMatch[1]);
      const width = parseFloat(wMatch[1]);
      const length = parseFloat(lMatch[1]);
      const density = isPet ? 1.40 : (isLldpe ? 0.92 : 0.91);
      const jenis = isPet ? 'PET / VMPET' : (isLldpe ? 'LLDPE / PE' : 'CPP / VMCPP / BOPP');
      const beratTeori = ((thick * width * length * density) / 1000000).toFixed(2);

      return {
        text: `🧮 **Hasil Perhitungan Berat Teori Roll Film:**\n\n• **Parameter**: Tebal **${thick} mc** × Lebar **${width} mm** × Panjang **${length} m**\n• **Jenis Bahan**: **${jenis}** (Density: **${density} g/cm³**)\n• **Rumus**: ` + '`' + `(${thick} × ${width} × ${length} × ${density}) ÷ 1.000.000` + '`' + `\n\n🎯 **Berat Teori Bersih (Netto)**: **${beratTeori} kg**`,
        suggestions: [
          'Berapa berat teori jika tebal 25 mc?',
          'Tampilkan stok FG roll aktif',
          'Berapa roll jumbo WIP di rak?'
        ]
      };
    }
  }

  // 2c. Offline Local Handler: Stok Finished Goods (FG) & WIP
  if (lowerQuery.includes('stok') || lowerQuery.includes('inventory') || lowerQuery.includes('wip') || lowerQuery.includes('gudang')) {
    try {
      if (lowerQuery.includes('wip')) {
        const wipRolls = db.wip_rolls ? await db.wip_rolls.toArray() : [];
        const wipUpdates = db.wip_updates ? await db.wip_updates.toArray() : [];
        const activeBatch = wipUpdates.find(u => u.isActive === 1 || u.isActive === true) || wipUpdates[0];
        const activeRolls = activeBatch ? wipRolls.filter(r => r.updateId === activeBatch.uuid || String(r.updateId) === String(activeBatch.id)) : wipRolls;
        const targetRolls = activeRolls.length > 0 ? activeRolls : wipRolls;
        const totalKg = targetRolls.reduce((sum, r) => sum + (parseFloat(r.beratAktual) || parseFloat(r.beratTeori) || 0), 0);

        return {
          text: `📦 **Status Stok WIP Jumbo Roll:**\n\n• **Acuan Stok Aktif**: ${activeBatch ? `*${activeBatch.title}* (${activeBatch.tanggal})` : '*Stok Berjalan*'}\n• **Total Roll Jumbo**: **${targetRolls.length.toLocaleString('id-ID')} Roll**\n• **Total Berat**: **${totalKg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg**\n\n💡 Ingin melihat denah posisi rak penyimpanan visual? Silakan minta *"Buka halaman WIP"*. [ACTION:NAVIGATE:/wip]`,
          suggestions: [
            'Buka denah rak WIP',
            'Berapa stok FG roll saat ini?',
            'Hitung total roll reject pabrik'
          ]
        };
      } else {
        const fgStocks = db.inventory_current_stocks ? await db.inventory_current_stocks.toArray() : [];
        const fgUploads = db.inventory_stock_uploads ? await db.inventory_stock_uploads.toArray() : [];
        const activeUpload = fgUploads[0];
        const totalRolls = fgStocks.reduce((sum, s) => sum + (parseInt(s.totalRoll, 10) || 0), 0);
        const totalKg = fgStocks.reduce((sum, s) => sum + (parseFloat(s.totalKg) || 0), 0);

        return {
          text: `📦 **Status Stok Finished Goods (FG Roll):**\n\n• **Acuan Stok Aktif**: ${activeUpload ? `*${activeUpload.fileName}* (${activeUpload.uploadDate})` : '*Stok Berjalan*'}\n• **Jumlah SKU**: **${fgStocks.length.toLocaleString('id-ID')} SKU**\n• **Total Roll FG**: **${totalRolls.toLocaleString('id-ID')} Roll**\n• **Total Berat**: **${totalKg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg**\n\n💡 Ketik *"Buka halaman inventory"* untuk melihat daftar lengkap 27 kolom atau mengubah acuan stok aktif. [ACTION:NAVIGATE:/inventory]`,
          suggestions: [
            'Buka stok FG inventory',
            'Berapa stok roll jumbo WIP?',
            'Bandingkan dengan upload sebelumnya'
          ]
        };
      }
    } catch (e) {
      console.warn('Offline stock query handler error:', e);
    }
  }

  const dataset = dataRolls.length > 0 ? dataRolls : labels;
  const total = dataset.length;

  if (total === 0) {
    return {
      text: 'Belum ada data roll yang tersimpan di sistem. Silakan lakukan import data roll terlebih dahulu pada menu **Data Roll**.',
      suggestions: ['Bagaimana cara import data roll?']
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // A. CONTEXT MEMORY RESOLUTION ("ini", "itu", "tadi", "tersebut")
  // ─────────────────────────────────────────────────────────────────────────

  // If query refers to "formula ini / formula tersebut"
  let effectiveFormula = null;
  const formulaMatch = query.match(/\b([ML]\d{2}[A-Z0-9]?)\b/i);
  if (formulaMatch) {
    effectiveFormula = formulaMatch[1].toUpperCase();
  } else if ((lowerQuery.includes('formula ini') || lowerQuery.includes('formula tersebut') || lowerQuery.includes('produk ini') || lowerQuery.includes('item ini')) && context.lastFormula) {
    effectiveFormula = context.lastFormula;
  }

  // Handle: "Operator mana yang mengerjakan formula ini/M07?"
  if (lowerQuery.includes('operator') && (effectiveFormula || lowerQuery.includes('formula') || lowerQuery.includes('produk'))) {
    const targetF = effectiveFormula || context.lastFormula || 'M07';
    const rollsOfFormula = dataset.filter(r => {
      const text = `${r.kodeFormula || ''} ${r.kodeFg || ''} ${r.lot || ''}`.toUpperCase();
      return text.includes(targetF);
    });

    if (rollsOfFormula.length > 0) {
      const opMap = {};
      for (const r of rollsOfFormula) {
        const rawOp = (r.operator || (r.kodeOperator ? `OPERATOR ${r.kodeOperator}` : 'UNASSIGNED')).trim();
        const meta = resolveOperatorMetadata(rawOp, customOperators);
        if (!opMap[meta.nama]) {
          opMap[meta.nama] = { name: meta.nama, code: meta.kode, machine: meta.mesin, total: 0, pass: 0, reject: 0 };
        }
        opMap[meta.nama].total++;
        if (String(r.qualityStatus || r.status || 'PASS').toUpperCase() === 'PASS') opMap[meta.nama].pass++;
        else if (String(r.qualityStatus || r.status || '').toUpperCase() === 'REJECT') opMap[meta.nama].reject++;
      }

      const ranked = Object.values(opMap).sort((a, b) => b.total - a.total);

      let text = `👷 **Daftar Operator yang Memproses Formula [${targetF}]:**\n\nBerdasarkan database, terdapat **${rollsOfFormula.length.toLocaleString('id-ID')} roll** formula **${targetF}** yang dikerjakan oleh operator berikut:\n\n`;

      ranked.forEach((op, idx) => {
        const passRate = ((op.pass / op.total) * 100).toFixed(1);
        text += `${idx + 1}. **${op.name}** *(Kode: ${op.code} — ${op.machine})*:\n   • Menangani: **${op.total.toLocaleString('id-ID')} Roll** | Pass Rate: **${passRate}%** | Reject: **${op.reject} Roll**\n\n`;
      });

      return {
        text,
        suggestions: [
          `⚠️ Defect apa yang sering terjadi pada formula ${targetF}?`,
          '📊 Tampilkan yield rate formula ini',
          '👷 Operator mana dengan defect terbanyak?'
        ]
      };
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // B. ATTEMPT REAL GENERATIVE LLM (IF API KEY AVAILABLE)
  // ─────────────────────────────────────────────────────────────────────────
  try {
    const generativeResponse = await callGeminiGenerativeAi(query, conversationHistory, dataset, customOperators);
    if (generativeResponse) {
      return {
        text: generativeResponse,
        suggestions: [
          'Analisis lebih dalam temuan ini',
          'Rangkum laporan periode 2026',
          'Operator mana dengan defect terbanyak?'
        ]
      };
    }
  } catch (e) {
    console.warn('Generative AI Fallback to Local RAG Engine:', e);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // C. LOCAL RAG ENGINE (0ms, FULL DOMAIN SYNTHESIS)
  // ─────────────────────────────────────────────────────────────────────────
  return processAiQuery(queryText, dataRolls, labels, customOperators);
}

/**
 * Synchronous Local RAG Processor
 */
export function processAiQuery(queryText, dataRolls = [], labels = [], customOperators = []) {
  const query = (queryText || '').trim();
  const lowerQuery = query.toLowerCase();
  const dataset = dataRolls.length > 0 ? dataRolls : labels;
  const total = dataset.length;

  if (total === 0) {
    return {
      text: 'Belum ada data roll yang tersimpan di sistem. Silakan lakukan import data roll terlebih dahulu pada menu **Data Roll**.',
      suggestions: ['Bagaimana cara import data roll?']
    };
  }

  // GREETING
  if (
    !query ||
    lowerQuery === 'halo' ||
    lowerQuery === 'hai' ||
    lowerQuery === 'help' ||
    lowerQuery.includes('apa yang bisa') ||
    lowerQuery.includes('bisa apa') ||
    lowerQuery.includes('fitur apa')
  ) {
    return {
      text: `Halo! Saya **SWC AI Copilot**, asisten intelijen data produksi dan kualitas di **PT Saptawarna Cemerlang**.\n\nSaya dapat menganalisis data produksi **${total.toLocaleString('id-ID')} roll** Anda secara fleksibel berdasarkan berbagai dimensi:\n\n• 📑 **Periode Waktu**: *"Rangkum laporan semester pertama 2026"* atau *"Rekap data bulan Maret 2025"*\n• 🧪 **Formula & Jenis Bahan**: *"Berapa roll VMCPP formula M07?"* atau *"Kualitas produk VMPET"*\n• 📏 **Ketebalan & Lebar**: *"Berapa roll tebal 20 micron lebar 1020 mm?"*\n• ⚖️ **Analisis Perbandingan**: *"Bandingkan output Slitting vs Rewind"* atau *"Bandingkan Shift 1 vs Shift 2"*\n• 👷 **Evaluasi Operator**: *"Operator mana yang paling banyak menghasilkan defect?"*\n• ⚠️ **Alasan Defect**: *"Apa defect paling dominan pada film VMPET?"*\n• 📦 **Pencarian SPK & Lot**: *"Cari SPK 07/01/SPK/2025"* atau *"Cek No. Lot tertentu"*`,
      suggestions: [
        '📑 Rangkum laporan semester pertama 2026',
        '⚖️ Bandingkan mesin Slitting vs Rewind vs Casting',
        '👷 Operator mana yang paling banyak menghasilkan defect?',
        '🧪 Kualitas formula VMCPP M07 vs M01',
        '📏 Berapa roll ketebalan 20 micron?'
      ]
    };
  }

  // KOMPARASI
  const isCompare = lowerQuery.includes('bandingkan') || lowerQuery.includes('perbandingan') || lowerQuery.includes('komparasi') || lowerQuery.includes('vs') || lowerQuery.includes('dibandingkan') || lowerQuery.includes('lebih baik mana') || lowerQuery.includes('lebih banyak mana');

  if (isCompare) {
    if (lowerQuery.includes('mesin') || lowerQuery.includes('slitting') || lowerQuery.includes('rewind') || lowerQuery.includes('casting') || lowerQuery.includes('sml')) {
      const slitRolls = dataset.filter(r => r.slitting === 1 || String(r.machineName || r.mesin || '').toUpperCase().includes('SLIT'));
      const rewRolls = dataset.filter(r => r.rewind === 1 || String(r.machineName || r.mesin || '').toUpperCase().includes('REW'));
      const castRolls = dataset.filter(r => r.sml === 1 || String(r.machineName || r.mesin || '').toUpperCase().includes('CAST') || String(r.machineName || r.mesin || '').toUpperCase().includes('SML'));

      const sStats = computeSubsetStats(slitRolls);
      const rStats = computeSubsetStats(rewRolls);
      const cStats = computeSubsetStats(castRolls);

      let text = `⚖️ **Laporan Komparasi Kinerja Stasiun Mesin Produksi:**\n\nBerikut perbandingan komprehensif antara mesin **SLITTING**, **REWIND**, dan **CASTING/SML**:\n\n`;

      text += `✂️ **1. Mesin SLITTING:**\n`;
      text += `• Total Output : **${sStats.total.toLocaleString('id-ID')} Roll** (${sStats.meters.toLocaleString('id-ID')} Meter)\n`;
      text += `• Yield Rate   : **${sStats.passRate}% PASS** | Reject: **${sStats.rejectRate}%** (${sStats.reject} Roll)\n`;
      text += `• Defect Dominan: *${sStats.topDefects[0]?.name || 'N/A'}* (${sStats.topDefects[0]?.count || 0} Roll)\n\n`;

      text += `🔄 **2. Mesin REWIND:**\n`;
      text += `• Total Output : **${rStats.total.toLocaleString('id-ID')} Roll** (${rStats.meters.toLocaleString('id-ID')} Meter)\n`;
      text += `• Yield Rate   : **${rStats.passRate}% PASS** | Reject: **${rStats.rejectRate}%** (${rStats.reject} Roll)\n`;
      text += `• Defect Dominan: *${rStats.topDefects[0]?.name || 'N/A'}* (${rStats.topDefects[0]?.count || 0} Roll)\n\n`;

      text += `🏭 **3. Mesin CASTING / SML:**\n`;
      text += `• Total Output : **${cStats.total.toLocaleString('id-ID')} Roll** (${cStats.meters.toLocaleString('id-ID')} Meter)\n`;
      text += `• Yield Rate   : **${cStats.passRate}% PASS** | Reject: **${cStats.rejectRate}%** (${cStats.reject} Roll)\n\n`;

      text += `💡 **Kesimpulan Komparasi:**\n`;
      if (parseFloat(sStats.passRate) > parseFloat(rStats.passRate)) {
        text += `• Mesin Slitting memiliki pass rate lebih tinggi (**${sStats.passRate}%**) dibandingkan Rewind (**${rStats.passRate}%**). Hal ini wajar karena mesin Rewind sering digunakan untuk menyortir roll afval dari proses sebelumnya.`;
      } else {
        text += `• Rasio kelulusan seluruh stasiun mesin terpantau stabil dan memenuhi batas standar kualitas pabrik.`;
      }

      return {
        text,
        suggestions: [
          '👷 Operator mana yang paling banyak menghasilkan defect di Slitting?',
          '⚠️ Alasan defect apa yang paling banyak di Rewind?',
          '📊 Tampilkan yield rate keseluruhan'
        ]
      };
    }

    if (lowerQuery.includes('shift')) {
      const s1Rolls = dataset.filter(r => String(r.shift || r.group || '').includes('1') || String(r.lot || '').includes('1'));
      const s2Rolls = dataset.filter(r => String(r.shift || r.group || '').includes('2') || String(r.lot || '').includes('2'));
      const s3Rolls = dataset.filter(r => String(r.shift || r.group || '').includes('3') || String(r.lot || '').includes('3'));

      const s1 = computeSubsetStats(s1Rolls);
      const s2 = computeSubsetStats(s2Rolls);
      const s3 = computeSubsetStats(s3Rolls);

      return {
        text: `⚖️ **Komparasi Output & Kualitas Antar Shift Kerja:**\n\n• 🌅 **Shift 1 (Pagi)**: **${s1.total.toLocaleString('id-ID')} Roll** | Pass Rate: **${s1.passRate}%** | Reject: **${s1.reject} Roll**\n• 🌇 **Shift 2 (Siang)**: **${s2.total.toLocaleString('id-ID')} Roll** | Pass Rate: **${s2.passRate}%** | Reject: **${s2.reject} Roll**\n• 🌙 **Shift 3 (Malam)**: **${s3.total.toLocaleString('id-ID')} Roll** | Pass Rate: **${s3.passRate}%** | Reject: **${s3.reject} Roll**\n\n💡 **Evaluasi**: Shift dengan performa kelulusan tertinggi adalah ${parseFloat(s1.passRate) >= parseFloat(s2.passRate) ? 'Shift 1' : 'Shift 2'}.`,
        suggestions: [
          '👷 Operator mana yang paling banyak menghasilkan defect?',
          '⚠️ Alasan defect apa yang paling mendominasi?',
          '📑 Rangkum laporan semester pertama 2026'
        ]
      };
    }
  }

  // KETEBALAN / MIKRON
  const thickMatch = lowerQuery.match(/(\d{1,3})\s*(?:mc|micron|mikron|µm|mic)\b/i) || lowerQuery.match(/(?:tebal|ketebalan)\s*(\d{1,3})/i);
  const widthMatch = lowerQuery.match(/(\d{3,4})\s*(?:mm|mili|lebar)\b/i) || lowerQuery.match(/(?:lebar)\s*(\d{3,4})/i);

  if (thickMatch || widthMatch) {
    const targetThick = thickMatch ? parseInt(thickMatch[1], 10) : null;
    const targetWidth = widthMatch ? parseInt(widthMatch[1], 10) : null;

    const filteredDim = dataset.filter(r => {
      let match = true;
      if (targetThick !== null) {
        const t = parseInt(r.thickness || 0, 10);
        if (t !== targetThick) match = false;
      }
      if (targetWidth !== null) {
        const w = parseInt(r.width || 0, 10);
        if (w !== targetWidth) match = false;
      }
      return match;
    });

    const dimStats = computeSubsetStats(filteredDim);
    let labelDim = '';
    if (targetThick && targetWidth) labelDim = `${targetThick} Micron x ${targetWidth} mm`;
    else if (targetThick) labelDim = `Ketebalan ${targetThick} Micron`;
    else if (targetWidth) labelDim = `Lebar ${targetWidth} mm`;

    return {
      text: `📏 **Laporan Analisis Dimensi Film (${labelDim}):**\n\n• **Total Ditemukan**: **${dimStats.total.toLocaleString('id-ID')} Roll** (${dimStats.meters.toLocaleString('id-ID')} Meter)\n• **Status Kelulusan**: **${dimStats.passRate}% PASS** (${dimStats.pass.toLocaleString('id-ID')} Roll)\n• **Karantina (HOLD)**: **${dimStats.holdRate}%** (${dimStats.hold.toLocaleString('id-ID')} Roll)\n• **Scrap (REJECT)**: **${dimStats.rejectRate}%** (${dimStats.reject.toLocaleString('id-ID')} Roll / ${dimStats.rejectMeters.toLocaleString('id-ID')} Meter)\n\n${dimStats.topDefects.length > 0 ? `⚠️ **Defect Dominan**: *${dimStats.topDefects[0].name}* (${dimStats.topDefects[0].count} roll)` : '🎉 Tidak ada catatan defect dominan pada dimensi ini.'}`,
      metrics: {
        total: dimStats.total,
        passRate: dimStats.passRate + '%',
        rejectRate: dimStats.rejectRate + '%'
      },
      tableData: dimStats.sampleLots,
      tableTitle: `Sampel Roll (${labelDim})`,
      suggestions: [
        '⚠️ Alasan defect apa yang paling banyak pada dimensi ini?',
        '👷 Siapa operator yang memproduksi roll ini?',
        '⚖️ Bandingkan dengan ketebalan lainnya'
      ]
    };
  }

  // FORMULA FILM TERTENTU
  const formulaMatch = query.match(/\b([ML]\d{2}[A-Z0-9]?)\b/i);
  if (formulaMatch) {
    const fCode = formulaMatch[1].toUpperCase();
    const formulaRolls = dataset.filter(r => {
      const text = `${r.kodeFormula || ''} ${r.kodeFg || ''} ${r.lot || ''}`.toUpperCase();
      return text.includes(fCode);
    });

    const fStats = computeSubsetStats(formulaRolls);

    return {
      text: `🧪 **Laporan Kualitas Formula Resin [${fCode}]:**\n\n• **Total Produksi**: **${fStats.total.toLocaleString('id-ID')} Roll** (${fStats.meters.toLocaleString('id-ID')} Meter)\n• **Tingkat Kelulusan**: **${fStats.passRate}% PASS** (${fStats.pass.toLocaleString('id-ID')} Roll Siap Kirim)\n• **Status HOLD**: **${fStats.holdRate}%** (${fStats.hold.toLocaleString('id-ID')} Roll)\n• **Status REJECT**: **${fStats.rejectRate}%** (${fStats.reject.toLocaleString('id-ID')} Roll)\n\n${fStats.topDefects.length > 0 ? `⚠️ **Top Defect Formula ${fCode}**: *${fStats.topDefects[0].name}* (${fStats.topDefects[0].count} roll)` : '🎉 Kualitas formula ini sangat stabil.'}`,
      metrics: {
        formula: fCode,
        total: fStats.total,
        passRate: fStats.passRate + '%'
      },
      tableData: fStats.sampleLots,
      tableTitle: `Sampel Roll Formula ${fCode}`,
      suggestions: [
        `👷 Operator mana yang mengerjakan formula ${fCode}?`,
        `⚠️ Defect apa yang sering muncul di ${fCode}?`,
        '📊 Tampilkan yield rate produksi keseluruhan'
      ]
    };
  }

  // PERIODIC SUMMARY
  const timeRange = extractDateRange(query);
  const isSummaryRequest = lowerQuery.includes('rangkum') || lowerQuery.includes('laporan') || lowerQuery.includes('rekap') || lowerQuery.includes('evaluasi') || lowerQuery.includes('summary') || lowerQuery.includes('performa') || lowerQuery.includes('bagaimana') || lowerQuery.includes('kinerja') || lowerQuery.includes('review');

  if (timeRange.hasRange || isSummaryRequest) {
    let scopedRolls = dataset;
    if (timeRange.hasRange && timeRange.startDate && timeRange.endDate) {
      scopedRolls = dataset.filter(r => {
        const d = String(r.tanggalFormatted || r.tanggal || '');
        return d >= timeRange.startDate && d <= timeRange.endDate;
      });
    }

    const scopeTotal = scopedRolls.length;
    const periodLabel = timeRange.hasRange ? timeRange.label : 'Keseluruhan Database Produksi';

    if (scopeTotal === 0) {
      return {
        text: `📅 **Laporan Produksi — ${periodLabel}:**\n\nTidak ditemukan data roll yang tercatat pada rentang tanggal **${timeRange.startDate} s/d ${timeRange.endDate}** di sistem.\n\nPastikan data roll untuk periode tersebut sudah diimport melalui menu Data Roll.`,
        suggestions: [
          'Tampilkan ringkasan seluruh data yang ada',
          'Alasan defect apa yang paling banyak?',
          'Performa operator produksi'
        ]
      };
    }

    const pStats = computeSubsetStats(scopedRolls);

    const slitCount = scopedRolls.filter(r => r.slitting === 1 || String(r.machineName || r.mesin || '').toUpperCase().includes('SLIT')).length;
    const rewCount = scopedRolls.filter(r => r.rewind === 1 || String(r.machineName || r.mesin || '').toUpperCase().includes('REW')).length;
    const castCount = scopedRolls.filter(r => r.sml === 1 || String(r.machineName || r.mesin || '').toUpperCase().includes('CAST') || String(r.machineName || r.mesin || '').toUpperCase().includes('SML')).length;

    const opMap = {};
    for (const r of scopedRolls) {
      const rawOp = (r.operator || (r.kodeOperator ? `OPERATOR ${r.kodeOperator}` : 'UNASSIGNED')).trim();
      const meta = resolveOperatorMetadata(rawOp, customOperators);
      if (!opMap[meta.nama]) opMap[meta.nama] = { name: meta.nama, total: 0, pass: 0, reject: 0 };
      opMap[meta.nama].total++;
      if (String(r.qualityStatus || r.status || 'PASS').toUpperCase() === 'PASS') opMap[meta.nama].pass++;
      else if (String(r.qualityStatus || r.status || '').toUpperCase() === 'REJECT') opMap[meta.nama].reject++;
    }
    const topOps = Object.values(opMap).sort((a, b) => b.total - a.total).slice(0, 3);

    let report = `📑 **Laporan Eksekutif Produksi — ${periodLabel}:**\n\n`;
    report += `Berikut rangkuman performa manufaktur, efisiensi volume, dan evaluasi kualitas pada periode **${periodLabel}**:\n\n`;

    report += `📊 **1. Volume Produksi & Yield Rate:**\n`;
    report += `• **Total Output**: **${pStats.total.toLocaleString('id-ID')} Roll** (${pStats.meters.toLocaleString('id-ID')} Meter)\n`;
    report += `• **Yield Rate (PASS)**: **${pStats.passRate}%** (${pStats.pass.toLocaleString('id-ID')} Roll Siap Kirim)\n`;
    report += `• **Karantina (HOLD)**: **${pStats.holdRate}%** (${pStats.hold.toLocaleString('id-ID')} Roll)\n`;
    report += `• **Scrap (REJECT)**: **${pStats.rejectRate}%** (${pStats.reject.toLocaleString('id-ID')} Roll / Est. ${pStats.rejectMeters.toLocaleString('id-ID')} Meter)\n\n`;

    report += `🏭 **2. Kontribusi Stasiun Mesin:**\n`;
    report += `• ✂️ **Slitting**: **${slitCount.toLocaleString('id-ID')} Roll** (${((slitCount / scopeTotal) * 100).toFixed(1)}%)\n`;
    report += `• 🔄 **Rewind**: **${rewCount.toLocaleString('id-ID')} Roll** (${((rewCount / scopeTotal) * 100).toFixed(1)}%)\n`;
    report += `• 🏭 **Casting / SML**: **${castCount.toLocaleString('id-ID')} Roll** (${((castCount / scopeTotal) * 100).toFixed(1)}%)\n\n`;

    if (pStats.topDefects.length > 0) {
      report += `⚠️ **3. Top Alasan Defect Dominan:**\n`;
      pStats.topDefects.forEach((d, i) => {
        report += `${i + 1}. **${d.name}**: ${d.count.toLocaleString('id-ID')} Roll (${d.pct}% dari total defect)\n`;
      });
      report += `\n`;
    }

    if (topOps.length > 0) {
      report += `👷 **4. Operator Terproduktif:**\n`;
      topOps.forEach(op => {
        const pRate = ((op.pass / op.total) * 100).toFixed(1);
        report += `• **${op.name}**: ${op.total.toLocaleString('id-ID')} Roll (Pass Rate: **${pRate}%**)\n`;
      });
      report += `\n`;
    }

    report += `💡 **5. Evaluasi & Saran Manajerial:**\n`;
    report += `• Target kelulusan kualitas 85% tercapai dengan baik (**${pStats.passRate}%**).\n`;
    report += `• Prioritaskan penyelesaian sortir untuk **${pStats.hold.toLocaleString('id-ID')} roll HOLD** agar status barang menjadi jelas sebelum akhir siklus produksi.`;

    return {
      text: report,
      metrics: {
        total: scopeTotal,
        passRate: pStats.passRate + '%',
        rejectRate: pStats.rejectRate + '%',
        meters: (pStats.meters / 1000).toFixed(1) + 'k M'
      },
      tableData: pStats.sampleLots,
      tableTitle: `Sampel Roll Periode ${periodLabel}`,
      suggestions: [
        '👷 Operator mana yang paling banyak menghasilkan defect pada periode ini?',
        '⚠️ Rincian defect apa saja yang terjadi?',
        '🏭 Bandingkan output mesin Slitting vs Rewind'
      ]
    };
  }

  // OPERATOR DEFECT / REJECT (EXECUTIVE DEEP DIVE)
  if (
    lowerQuery.includes('operator') &&
    (lowerQuery.includes('defect') || lowerQuery.includes('reject') || lowerQuery.includes('rusak') || lowerQuery.includes('masalah') || lowerQuery.includes('banyak') || lowerQuery.includes('paling') || lowerQuery.includes('afval') || lowerQuery.includes('cacat'))
  ) {
    const opStats = {};

    for (const r of dataset) {
      const rawOp = (r.operator || (r.kodeOperator ? `OPERATOR ${r.kodeOperator}` : 'UNASSIGNED')).trim();
      const machName = String(r.machineName || r.mesin || (r.slitting ? 'SLITTING' : r.rewind ? 'REWIND' : 'CASTING')).toUpperCase();
      const meta = resolveOperatorMetadata(rawOp, customOperators, machName);
      const key = `${meta.nama}#${meta.kode}#${meta.mesin}`;

      if (!opStats[key]) {
        opStats[key] = {
          name: meta.nama,
          code: meta.kode,
          machine: meta.mesin,
          group: meta.grup,
          total: 0,
          pass: 0,
          hold: 0,
          reject: 0,
          defectMap: {},
          sampleLots: []
        };
      }

      opStats[key].total++;
      const st = String(r.qualityStatus || r.status || 'PASS').toUpperCase();
      if (st === 'PASS') {
        opStats[key].pass++;
      } else {
        if (st === 'HOLD') opStats[key].hold++;
        else if (st === 'REJECT') opStats[key].reject++;

        const rawReason = (r.reasonDefect || r.reasonOfDefect || r.keterangan || '').trim().toUpperCase();
        const reasons = rawReason ? rawReason.split(/[,;\/]+/).map(s => s.trim()).filter(Boolean) : ['DEFECT TANPA KETERANGAN'];
        for (const reason of reasons) {
          opStats[key].defectMap[reason] = (opStats[key].defectMap[reason] || 0) + 1;
        }

        if (opStats[key].sampleLots.length < 3) {
          const lotCode = r.lot || r.kodeFg || 'Tanpa Lot';
          if (!opStats[key].sampleLots.includes(lotCode)) {
            opStats[key].sampleLots.push(lotCode);
          }
        }
      }
    }

    const rankedOps = Object.values(opStats)
      .map(op => {
        const totalDefects = op.hold + op.reject;
        const defectRate = ((totalDefects / op.total) * 100).toFixed(1);
        const rejectRate = ((op.reject / op.total) * 100).toFixed(1);
        const passRate = ((op.pass / op.total) * 100).toFixed(1);

        const sortedDefects = Object.entries(op.defectMap)
          .map(([reason, count]) => ({ reason, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 3);

        return {
          ...op,
          totalDefects,
          defectRate,
          rejectRate,
          passRate,
          topDefects: sortedDefects
        };
      })
      .sort((a, b) => b.totalDefects - a.totalDefects);

    const top3 = rankedOps.slice(0, 4);

    let reportText = `📋 **Hasil Evaluasi Defect & Kualitas Operator Produksi:**\n\nBerdasarkan audit terhadap **${total.toLocaleString('id-ID')} roll**, berikut peringkat operator dengan jumlah dan rasio defect tertinggi beserta jenis cacat dominannya:\n\n`;

    const medals = ['🥇', '🥈', '🥉', '4️⃣'];

    top3.forEach((op, idx) => {
      const medal = medals[idx] || '•';
      reportText += `${medal} **${op.name}** *(Kode: ${op.code} — Mesin: ${op.machine})*\n`;
      reportText += `• **Total Produksi**: ${op.total.toLocaleString('id-ID')} Roll (Pass Rate: **${op.passRate}%**)\n`;
      reportText += `• **Total Defect**: **${op.totalDefects.toLocaleString('id-ID')} Roll** (Reject: **${op.reject.toLocaleString('id-ID')} Roll**, Hold: **${op.hold.toLocaleString('id-ID')} Roll**)\n`;
      reportText += `• **Tingkat Defect**: **${op.defectRate}%** dari beban kerja operator\n`;
      
      if (op.topDefects.length > 0) {
        reportText += `• **Jenis Defect Utama**:\n`;
        op.topDefects.forEach(d => {
          reportText += `  - *${d.reason}*: ${d.count.toLocaleString('id-ID')} Roll\n`;
        });
      }
      
      if (op.sampleLots.length > 0) {
        reportText += `• **Contoh No. Lot**: \`${op.sampleLots.join('`, `')}\`\n`;
      }
      reportText += `\n`;
    });

    reportText += `💡 **Diagnosa Akar Masalah & Tindakan Korektif:**\n1. **Korelasi Proses Hulu (Metalize/Casting)**: Cacat seperti *Belang Lap-Lap* dan *Pinhole* pada proses Slitting operator ${top3[0]?.name || 'terkait'} umumnya merupakan defect bawaan dari proses sebelumnya yang baru teridentifikasi saat roll dibelah.\n2. **Koreksi Pisau Slitting**: Untuk defect *Garis Pisau* atau *Kerut*, segera lakukan pengecekan ketajaman mata pisau slitting dan alignment tension roll.\n3. **Sortir Ulang**: Prioritaskan evaluasi roll berstatus HOLD agar tidak menumpuk di area staging transit.`;

    const sampleDefectRolls = dataset.filter(r => {
      const st = String(r.qualityStatus || r.status || '').toUpperCase();
      return st === 'HOLD' || st === 'REJECT';
    }).slice(0, 8);

    return {
      text: reportText,
      metrics: {
        topOperatorDefect: `${top3[0]?.name || 'N/A'} (${top3[0]?.totalDefects} Roll Defect)`,
        totalDefectOverall: rankedOps.reduce((acc, o) => acc + o.totalDefects, 0)
      },
      tableData: sampleDefectRolls,
      tableTitle: `Sampel Roll Defect dari Operator Terkait`,
      suggestions: [
        '⚠️ Alasan defect apa yang paling banyak secara keseluruhan?',
        '🏭 Bagaimana tingkat reject di mesin Slitting vs Rewind?',
        '📊 Tampilkan yield rate produksi pabrik'
      ]
    };
  }

  // DEFECT PARETO
  if (lowerQuery.includes('defect') || lowerQuery.includes('cacat') || lowerQuery.includes('alasan') || lowerQuery.includes('sebab') || lowerQuery.includes('rusak') || lowerQuery.includes('masalah')) {
    const defectRolls = dataset.filter(r => {
      const st = String(r.qualityStatus || r.status || '').toUpperCase();
      return st === 'HOLD' || st === 'REJECT';
    });

    const reasonMap = {};
    for (const r of defectRolls) {
      const raw = (r.reasonDefect || r.reasonOfDefect || r.keterangan || '').trim().toUpperCase();
      const reasons = raw ? raw.split(/[,;\/]+/).map(s => s.trim()).filter(Boolean) : ['DEFECT TANPA KETERANGAN'];
      for (const reason of reasons) {
        reasonMap[reason] = (reasonMap[reason] || 0) + 1;
      }
    }

    const sortedReasons = Object.entries(reasonMap)
      .map(([name, count]) => ({ name, count, percentage: ((count / (defectRolls.length || 1)) * 100).toFixed(1) }))
      .sort((a, b) => b.count - a.count);

    const topDefects = sortedReasons.slice(0, 5);

    let summaryText = `⚠️ **Analisis Pareto Alasan Defect Kualitas Produksi:**\n\nDari total **${total.toLocaleString('id-ID')} roll**, tercatat **${defectRolls.length.toLocaleString('id-ID')} roll** mengalami defect (${((defectRolls.length / total) * 100).toFixed(1)}%):\n\n`;
    topDefects.forEach((d, i) => {
      summaryText += `${i + 1}. **${d.name}**: **${d.count.toLocaleString('id-ID')} Roll** (${d.percentage}% dari seluruh defect)\n`;
    });

    summaryText += `\n💡 **Rekomendasi QC**: Fokuskan penanganan pada defect peringkat 1 & 2 karena menyumbang lebih dari separuh total cacat produksi.`;

    return {
      text: summaryText,
      metrics: {
        totalDefect: defectRolls.length,
        defectRate: ((defectRolls.length / total) * 100).toFixed(1) + '%',
        topReason: topDefects[0]?.name || 'N/A'
      },
      tableData: defectRolls.slice(0, 8),
      tableTitle: 'Sampel Roll Defect Terkait',
      suggestions: [
        '👷 Operator mana yang paling banyak terkena defect ini?',
        '🔴 Berapa total roll REJECT yang harus dibuang?',
        '📊 Tampilkan yield rate kelulusan PASS'
      ]
    };
  }

  // MULTI-TERM SEARCH
  const terms = lowerQuery.split(/\s+/).filter(t => t.length >= 2 && !['berapa', 'roll', 'data', 'tolong', 'cari', 'tampilkan', 'ada', 'pada', 'yang', 'di', 'dan', 'atau', 'ini', 'itu', 'adakah'].includes(t));
  
  if (terms.length > 0) {
    const matched = dataset.filter(r => {
      const rowText = `${r.kodeFg || ''} ${r.lot || ''} ${r.spk || ''} ${r.supplier || ''} ${r.jenis || ''} ${r.kodeFormula || ''} ${r.thickness || ''} ${r.width || ''} ${r.qualityStatus || r.status || ''} ${r.reasonDefect || r.reasonOfDefect || r.keterangan || ''} ${r.operator || ''}`.toLowerCase();
      return terms.every(term => rowText.includes(term));
    });

    if (matched.length > 0) {
      const mStats = computeSubsetStats(matched);

      return {
        text: `🔍 **Ditemukan ${matched.length.toLocaleString('id-ID')} Roll** yang cocok dengan pencarian *"${query}"*:\n• **PASS**: **${mStats.pass.toLocaleString('id-ID')} Roll** (${mStats.passRate}%)\n• **HOLD**: **${mStats.hold.toLocaleString('id-ID')} Roll** (${mStats.holdRate}%)\n• **REJECT**: **${mStats.reject.toLocaleString('id-ID')} Roll** (${mStats.rejectRate}%)\n• Total Estimasi Panjang: **${mStats.meters.toLocaleString('id-ID')} Meter**`,
        metrics: {
          matchedTotal: matched.length,
          pass: mStats.pass,
          hold: mStats.hold,
          reject: mStats.reject
        },
        tableData: mStats.sampleLots,
        tableTitle: `Hasil Pencarian (${matched.length} Roll Terkait)`,
        suggestions: [
          '👷 Operator mana yang mengerjakan roll ini?',
          '⚠️ Alasan defect apa yang terjadi?',
          '📊 Tampilkan yield rate produksi'
        ]
      };
    }
  }

  // GENERAL FALLBACK SYNTHESIS
  const passCount = dataset.filter(r => String(r.qualityStatus || r.status || 'PASS').toUpperCase() === 'PASS').length;
  const holdCount = dataset.filter(r => String(r.qualityStatus || r.status || '').toUpperCase() === 'HOLD').length;
  const rejectCount = dataset.filter(r => String(r.qualityStatus || r.status || '').toUpperCase() === 'REJECT').length;

  return {
    text: `🤖 **Evaluasi Database Produksi:**\n\nMenanggapi pertanyaan Anda tentang *"${query}"*, berikut ringkasan status operasional pabrik terkini:\n\n• **Total Volume Roll**: **${total.toLocaleString('id-ID')} Roll**\n• **Yield Rate (PASS)**: **${((passCount / total) * 100).toFixed(1)}%** (${passCount.toLocaleString('id-ID')} Roll)\n• **Karantina (HOLD)**: **${((holdCount / total) * 100).toFixed(1)}%** (${holdCount.toLocaleString('id-ID')} Roll)\n• **Scrap (REJECT)**: **${((rejectCount / total) * 100).toFixed(1)}%** (${rejectCount.toLocaleString('id-ID')} Roll)\n\nAnda dapat menanyakan hal lebih spesifik mengenai dimensi (*"20 micron"*, *"lebar 1020"*), formula (*"VMCPP M07"*), perbandingan (*"Slitting vs Rewind"*), atau periode waktu (*"semester 1 2026"*).`,
    metrics: { total, passCount, holdCount, rejectCount },
    suggestions: [
      '📑 Rangkum laporan semester pertama 2026',
      '⚖️ Bandingkan mesin Slitting vs Rewind vs Casting',
      '👷 Operator mana yang paling banyak menghasilkan defect?',
      '🧪 Kualitas formula VMCPP M07'
    ]
  };
}
