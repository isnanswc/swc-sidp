import { getSetting, saveSetting, db } from '@/db';
import { getAiModelCandidates, recordModelSuccess, recordModelFailure } from '@/services/geminiService';
import { detectSupplier } from '@/services/dataRollParserService';

export const DEFAULT_DEFECT_TAGS = [
  'Kerut',
  'Bintik',
  'Garis Pisau',
  'Tebal Tidak Rata',
  'Sambungan',
  'Kurang Panjang',
  'Afval Pinggir',
  'Sample Lab'
];

/**
 * Format No Lot secara visual dengan spasi di antara bagiannya:
 * 1. Supplier INHOUSE:
 *    Contoh: M07250526C101/F103/GC01/J101 -> M07 250526 C101 / F103 / GC01 / J101
 *    (3 karakter formula, 6 karakter tanggal batch, kode mesin/proses, lalu spasi di sekitar '/')
 * 2. Supplier Luar / Selain INHOUSE yang memiliki karakter '/':
 *    Contoh: LOT123/ABC/456 -> LOT123 / ABC / 456
 * Catatan: Aktual data tersimpan tetap tanpa spasi.
 */
export function formatLotVisual(lotStr, supplier = '') {
  if (!lotStr) return '';
  const raw = String(lotStr).replace(/\s+/g, '').toUpperCase();
  if (!raw) return '';

  const isSupplierInhouse = String(supplier || '').trim().toUpperCase() === 'INHOUSE';

  // Khusus No Lot Mesin BLOWN: BF1-DDMMYY-GRUPSHIFT(-TURUNAN) -> pertahankan tanda hubung '-'
  if (/^BF\d+-/i.test(raw)) {
    return raw;
  }

  // Khusus No Lot Mesin CASTING: [Formula 3][Date 6][Op 1][Shift 1][Turunan Chart 1 + Urut 1-2]?
  // Contoh: L01011026A2B01 -> L01 011026 A2 B01 | L01011026A2 -> L01 011026 A2 (TANPA SLASH '/')
  const castingFullMatch = raw.match(/^([ML]0\d)(\d{6})([A-Z])(\d)([A-Z]\d{1,2})$/i);
  if (castingFullMatch) {
    return `${castingFullMatch[1]} ${castingFullMatch[2]} ${castingFullMatch[3]}${castingFullMatch[4]} ${castingFullMatch[5]}`;
  }
  const castingParentMatch = raw.match(/^([ML]0\d)(\d{6})([A-Z])(\d)$/i);
  if (castingParentMatch) {
    return `${castingParentMatch[1]} ${castingParentMatch[2]} ${castingParentMatch[3]}${castingParentMatch[4]}`;
  }

  const parts = raw.split('/');

  if (isSupplierInhouse) {
    const first = parts[0];
    let formattedFirst = first;
    if (first.length >= 10) {
      formattedFirst = `${first.slice(0, 3)} ${first.slice(3, 9)} ${first.slice(9)}`;
    } else if (first.length > 3) {
      formattedFirst = `${first.slice(0, 3)} ${first.slice(3)}`;
    }
    parts[0] = formattedFirst;
    return parts.join(' / ');
  } else {
    // Non-inhouse: jika ada '/', berikan spasi di sekitar '/'
    return parts.join(' / ');
  }
}

/**
 * Helper untuk menentukan apakah roll terindikasi sebagai supplier INHOUSE
 */
export function isSupplierInhouse(supplier = '', lot = '', spk = '') {
  const cleanSupplier = String(supplier || '').trim().toUpperCase();
  if (cleanSupplier !== '' && cleanSupplier !== 'INHOUSE') {
    return false;
  }
  if (spk && detectSupplier('', spk) !== 'INHOUSE') {
    return false;
  }
  if (lot && detectSupplier(lot, spk) !== 'INHOUSE') {
    return false;
  }
  return true;
}

/**
 * Auto-formatting input No. Lot:
 * - Khusus Roll yang TERINDIKASI INHOUSE:
 *   - Mengubah tanda titik (.), strip (-), dan spasi menjadi hilang atau garis miring (/)
 *   - Menghilangkan tanda antara formula dan tanggal (misal M07-250626 -> M07250626)
 *   - Mengubah tanda pemisah antar proses mesin menjadi '/' (misal M07250626C102-F103 -> M07250626C102/F103)
 * - Roll SELAIN INHOUSE (Supplier Luar):
 *   - Diperbolehkan menggunakan tanda lain (-, ., /, _, #, dll.)
 *   - KECUALI SPASI (spasi otomatis dihilangkan)
 */
export function formatInhouseLotInput(input, supplier = 'INHOUSE', spk = '') {
  if (!input) return '';
  let str = String(input).toUpperCase();

  // 1. Cek apakah roll terindikasi sebagai supplier INHOUSE
  if (!isSupplierInhouse(supplier, str, spk)) {
    // Selain INHOUSE: diperbolehkan menggunakan tanda lain (-, ., /, _, #, dll.),
    // KECUALI SPASI (spasi otomatis dihilangkan)
    return str.replace(/\s+/g, '');
  }

  // 1b. Khusus No Lot Mesin BLOWN (BF1-DDMMYY-GRUPSHIFT): pertahankan tanda hubung '-'
  if (/^BF\d+(?:-|$)/i.test(str.trim())) {
    return str.replace(/\s+/g, '').replace(/[^A-Z0-9\-]/g, '');
  }

  // 2. Khusus roll yang terindikasi supplier INHOUSE:
  // Ubah tanda . - spasi menjadi hilang atau garis miring (/)
  let inhouseStr = str.trim();

  // Jika ada pemisah (spasi, strip, titik, koma) tepat setelah formula 3 karakter (misal M07- atau M07.),
  // ubah pemisah tersebut menjadi HILANG agar formula dan tanggal langsung menyatu (M07250626)
  inhouseStr = inhouseStr.replace(/^([A-Z][0-9A-Z]{2})[\s\-_,\.]+(\d*)/i, '$1$2');

  // Ganti sisa spasi, strip, titik, koma, underscore antar proses mesin menjadi '/'
  inhouseStr = inhouseStr.replace(/[\s\-_,\.]+/g, '/');

  // Bersihkan karakter selain alfanumerik dan '/'
  inhouseStr = inhouseStr.replace(/[^A-Z0-9\/]/g, '');

  // Jika formula dan tanggal sempat terpisah oleh '/', gabungkan kembali (tanda menjadi hilang)
  const splitSlashes = inhouseStr.split('/').filter(Boolean);
  if (splitSlashes.length >= 2 && splitSlashes[0].length === 3 && /^\d{6}$/.test(splitSlashes[1])) {
    inhouseStr = splitSlashes[0] + splitSlashes[1] + (splitSlashes.slice(2).length > 0 ? '/' + splitSlashes.slice(2).join('/') : '');
  }

  // Cek kecocokan header inhouse (formula 3 karakter + tanggal 6 digit)
  const inhouseHeaderMatch = inhouseStr.match(/^([A-Z][0-9A-Z]{2})(\d{6})(.*)$/);
  if (!inhouseHeaderMatch) {
    return inhouseStr.replace(/\/+/g, '/');
  }

  const formula = inhouseHeaderMatch[1];
  const dateStr = inhouseHeaderMatch[2];
  let remainder = inhouseHeaderMatch[3].replace(/^\/+/, '');

  if (!remainder) {
    return `${formula}${dateStr}`;
  }

  // Khusus No Lot Mesin CASTING: [Formula: L0*][DDMMYY: 6][Op: 1][Shift: 1][Turunan Chart 1 + Urut 1-2]?
  // Contoh: L01011026A2 atau L01011026A2B01 -> kembalikan utuh TANPA SLASH '/'!
  const cleanRemainder = remainder.replace(/[\/\-_]/g, '');
  const castingRemainderMatch = cleanRemainder.match(/^([A-Z])(\d)([A-Z]\d{1,2})?$/i);
  if (castingRemainderMatch && /^L0\d/i.test(formula)) {
    const op = castingRemainderMatch[1].toUpperCase();
    const sh = castingRemainderMatch[2];
    const turunanPart = castingRemainderMatch[3] ? castingRemainderMatch[3].toUpperCase() : '';
    return `${formula}${dateStr}${op}${sh}${turunanPart}`;
  }

  // Segmentasi kode mesin proses lanjutan (contoh: C102, F103, GC01, J101)
  const segments = remainder.split('/').filter(Boolean);
  const parsedCodes = [];

  for (const seg of segments) {
    const matches = seg.match(/([A-Z]{1,2}\d{2,3}[A-C]?(?=[A-Z]|$)|[A-Z]{1,2}\d{1,3}|[A-Z0-9]+)/g);
    if (matches && matches.length > 0) {
      parsedCodes.push(...matches);
    } else {
      parsedCodes.push(seg);
    }
  }

  if (parsedCodes.length === 0) {
    return `${formula}${dateStr}`;
  }

  const baseMachine = parsedCodes[0];
  const subProcesses = parsedCodes.slice(1);

  let result = `${formula}${dateStr}${baseMachine}`;
  if (subProcesses.length > 0) {
    result += '/' + subProcesses.join('/');
  }

  if (/[\/\s\-_,\.]$/.test(input) && !result.endsWith('/')) {
    result += '/';
  }

  return result;
}

const DEFAULT_AUTOMATION_CONFIG = {
  id: 'defect_quick_tags',
  name: 'Ekstraksi Rekomendasi Tag Cepat Defect (Hold & Reject)',
  description: 'AI membaca riwayat keterangan roll berstatus HOLD dan REJECT untuk memperbarui daftar rekomendasi tag cepat pada form label.',
  enabled: true,
  frequencyDays: 3,
  lastRun: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  nextRun: new Date().toISOString(),
  targetStatus: ['HOLD', 'REJECT'],
  tags: [...DEFAULT_DEFECT_TAGS],
  history: [
    {
      id: 'init-01',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'SUCCESS',
      scannedCount: 8,
      tagsCount: 8,
      tagsExtracted: [...DEFAULT_DEFECT_TAGS],
      method: 'Inisialisasi Sistem Standar',
      message: 'Inisialisasi awal 8 tag cepat standar manufaktur film.'
    }
  ]
};

/**
 * Mendapatkan konfigurasi otomatisasi AI saat ini
 */
export async function getAutomationConfig() {
  try {
    const config = await getSetting('ai_automation_defect_tags', null);
    if (!config) {
      await saveSetting('ai_automation_defect_tags', DEFAULT_AUTOMATION_CONFIG);
      await saveSetting('ai_quick_tags', DEFAULT_DEFECT_TAGS);
      return JSON.parse(JSON.stringify(DEFAULT_AUTOMATION_CONFIG));
    }
    return config;
  } catch (e) {
    console.error('Error reading AI automation config:', e);
    return JSON.parse(JSON.stringify(DEFAULT_AUTOMATION_CONFIG));
  }
}

/**
 * Menyimpan konfigurasi otomatisasi AI
 */
export async function saveAutomationConfig(config) {
  try {
    await saveSetting('ai_automation_defect_tags', config);
    if (config.tags && Array.isArray(config.tags)) {
      await saveSetting('ai_quick_tags', config.tags);
    }
    return true;
  } catch (e) {
    console.error('Error saving AI automation config:', e);
    return false;
  }
}

/**
 * Mendapatkan daftar tag cepat aktif untuk form
 */
export async function getActiveQuickTags() {
  try {
    const tags = await getSetting('ai_quick_tags', null);
    if (Array.isArray(tags) && tags.length > 0) {
      return tags;
    }
    const config = await getAutomationConfig();
    return config.tags || DEFAULT_DEFECT_TAGS;
  } catch {
    return DEFAULT_DEFECT_TAGS;
  }
}

/**
 * Ekstraktor lokal cerdas jika tanpa koneksi Gemini
 */
function extractDefectTagsLocally(defectTexts) {
  const commonDefects = [
    { keyword: 'kerut', tag: 'Kerut' },
    { keyword: 'bintik', tag: 'Bintik' },
    { keyword: 'garis', tag: 'Garis Pisau' },
    { keyword: 'pisau', tag: 'Garis Pisau' },
    { keyword: 'tebal', tag: 'Tebal Tidak Rata' },
    { keyword: 'rata', tag: 'Tebal Tidak Rata' },
    { keyword: 'sambung', tag: 'Sambungan' },
    { keyword: 'joint', tag: 'Sambungan' },
    { keyword: 'panjang', tag: 'Kurang Panjang' },
    { keyword: 'pendek', tag: 'Kurang Panjang' },
    { keyword: 'afval', tag: 'Afval Pinggir' },
    { keyword: 'pinggir', tag: 'Afval Pinggir' },
    { keyword: 'sobek', tag: 'Sobek Pinggir' },
    { keyword: 'putus', tag: 'Putus Gulungan' },
    { keyword: 'lab', tag: 'Sample Lab' },
    { keyword: 'test', tag: 'Test Lab' },
    { keyword: 'corona', tag: 'Corona Drop' },
    { keyword: 'dyne', tag: 'Dyne Low' },
    { keyword: 'buram', tag: 'Haze / Buram' },
    { keyword: 'kasar', tag: 'Permukaan Kasar' },
    { keyword: 'gelombang', tag: 'Gelombang' }
  ];

  const foundCounts = new Map();

  // Inisialisasi default
  for (const def of DEFAULT_DEFECT_TAGS) {
    foundCounts.set(def, 1);
  }

  for (const text of defectTexts) {
    const lower = text.toLowerCase();
    for (const item of commonDefects) {
      if (lower.includes(item.keyword)) {
        foundCounts.set(item.tag, (foundCounts.get(item.tag) || 0) + 2);
      }
    }

    // Jika ada frasa pendek spesifik (1-3 kata)
    const cleaned = text.trim();
    if (cleaned.length >= 3 && cleaned.length <= 25 && !cleaned.includes('http')) {
      const formatted = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      foundCounts.set(formatted, (foundCounts.get(formatted) || 0) + 1);
    }
  }

  // Urutkan berdasarkan frekuensi tertinggi
  const sorted = Array.from(foundCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(entry => entry[0]);

  return sorted.slice(0, 10);
}

/**
 * Menjalankan Analisis AI untuk merekomendasikan daftar tag cepat defect
 */
export async function runDefectTagAnalysis(force = false) {
  const config = await getAutomationConfig();
  if (!config.enabled && !force) {
    return { success: false, message: 'Otomatisasi AI dinonaktifkan.' };
  }

  try {
    // 1. Ambil data label berstatus HOLD / REJECT
    let labels = [];
    try {
      labels = await db.labels.toArray();
    } catch {
      labels = [];
    }

    const defectLabels = labels.filter(l => {
      const st = String(l.status || '').toUpperCase();
      const sk = String(l.subKode || '').toUpperCase();
      return st === 'HOLD' || st === 'REJECT' || sk === 'REJECT' || sk === '0000' || sk.includes('HOLD');
    });

    const defectTexts = defectLabels
      .map(l => (l.keterangan || '').trim())
      .filter(t => t.length > 1);

    const apiKey = (await getSetting('google_ai_api_key', '')) || (await getSetting('gemini_api_key', ''));
    let candidates = await getAiModelCandidates();
    if (!candidates || candidates.length === 0) {
      candidates = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-2.0-pro-exp-02-05'];
    }
    candidates = candidates.filter(m => m && !m.includes('1.') && !m.includes('2.5') && !m.includes('3.5'));

    let extractedTags = [];
    let methodUsed = 'Analisis Pola Lokal NLP';

    // 2. Jika API Key tersedia & ada teks keterangan, gunakan Google Gemini AI
    if (apiKey && apiKey.trim().length > 10 && defectTexts.length > 0) {
      const prompt = `Anda adalah asisten AI Quality Assurance untuk manufaktur film plastik packaging di PT SAPTAWARNA CEMERLANG (PT SWC).
Berikut adalah catatan/keterangan kerusakan (HOLD & REJECT) asli dari operator produksi di lapangan:
${JSON.stringify(defectTexts.slice(-60), null, 2)}

Tugas:
Analisis dan rangkum menjadi 8-10 kata kunci singkat (Quick Tag Defect) yang paling sering muncul & paling berguna untuk tombol klik cepat operator.
Aturan:
- Tiap tag maksimal 2-3 kata (contoh: "Kerut", "Bintik", "Garis Pisau", "Tebal Tidak Rata", "Sambungan", "Kurang Panjang", "Afval Pinggir", "Sample Lab", "Dyne Low", "Sobek").
- Gunakan bahasa Indonesia baku / istilah pabrik yang umum.
- Kembalikan HANYA format JSON Array murni: ["Tag 1", "Tag 2", ...] tanpa markdown atau penjelasan tambahan.`;

      for (const modelToTry of candidates) {
        const abortCtrl = new AbortController();
        const timeoutId = setTimeout(() => abortCtrl.abort(), 12000);

        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelToTry}:generateContent`;
          const response = await fetch(url, {
            method: 'POST',
            signal: abortCtrl.signal,
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey.trim()
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2, maxOutputTokens: 500 }
            })
          });

          clearTimeout(timeoutId);

          if (response.ok) {
            const resData = await response.json();
            const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const cleanedText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
            try {
              const parsed = JSON.parse(cleanedText);
              if (Array.isArray(parsed) && parsed.length > 0) {
                extractedTags = parsed.map(t => String(t).trim()).filter(Boolean);
                methodUsed = `Google Gemini (${modelToTry})`;
                recordModelSuccess(modelToTry).catch(() => {});
                break;
              }
            } catch (parseErr) {
              console.warn('Gagal mem-parse tag JSON dari Gemini:', parseErr);
              recordModelFailure(modelToTry, 'Format JSON tag rusak', null).catch(() => {});
            }
          } else {
            recordModelFailure(modelToTry, `HTTP ${response.status}`, response.status).catch(() => {});
          }
        } catch (geminiErr) {
          clearTimeout(timeoutId);
          const isTimeout = geminiErr.name === 'AbortError';
          recordModelFailure(modelToTry, isTimeout ? 'Timeout (>12s)' : (geminiErr.message || 'Error'), isTimeout ? 408 : null).catch(() => {});
          console.warn(`Gemini AI (${modelToTry}) execution error, trying next fallback:`, geminiErr);
        }
      }
    }

    // 3. Fallback jika AI gagal atau tanpa koneksi
    if (!extractedTags || extractedTags.length === 0) {
      extractedTags = extractDefectTagsLocally(defectTexts);
      methodUsed = defectTexts.length > 0 ? 'Analisis Pola Lokal NLP' : 'Preset Standar Manufaktur';
    }

    // Pastikan tidak ada duplikat & maksimal 10 tag
    const uniqueTags = Array.from(new Set([...extractedTags, ...DEFAULT_DEFECT_TAGS])).slice(0, 10);

    const now = new Date();
    const nextRunDate = new Date(now.getTime() + (config.frequencyDays || 3) * 24 * 60 * 60 * 1000);

    const historyRecord = {
      id: `run-${Date.now()}`,
      timestamp: now.toISOString(),
      status: 'SUCCESS',
      scannedCount: defectLabels.length,
      tagsCount: uniqueTags.length,
      tagsExtracted: uniqueTags,
      method: methodUsed,
      message: `Berhasil memindai ${defectLabels.length} data HOLD/REJECT (${defectTexts.length} keterangan). Menghasilkan ${uniqueTags.length} rekomendasi tag aktif.`
    };

    config.tags = uniqueTags;
    config.lastRun = now.toISOString();
    config.nextRun = nextRunDate.toISOString();
    config.history = [historyRecord, ...(config.history || [])].slice(0, 30);

    await saveAutomationConfig(config);

    return {
      success: true,
      message: historyRecord.message,
      tags: uniqueTags,
      history: historyRecord
    };
  } catch (err) {
    console.error('Error running AI defect tag analysis:', err);
    return { success: false, message: `Gagal menjalankan analisis AI: ${err.message}` };
  }
}

/**
 * Pemeriksaan terjadwal otomatis di background (dipanggil saat mount)
 */
export async function checkAndRunScheduledAutomation() {
  try {
    const config = await getAutomationConfig();
    if (!config.enabled) return;

    const now = Date.now();
    const lastRunTime = config.lastRun ? new Date(config.lastRun).getTime() : 0;
    const intervalMs = (config.frequencyDays || 3) * 24 * 60 * 60 * 1000;

    if (now - lastRunTime >= intervalMs) {
      console.log('⚡ [AI Automation] Menjalankan pembaruan terjadwal rekomendasi tag cepat defect...');
      await runDefectTagAnalysis(false);
    }
  } catch (e) {
    console.warn('Scheduled AI automation check skipped:', e);
  }
}
