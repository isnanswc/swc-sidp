import { defineStore } from 'pinia';
import { db, saveSetting, getSetting } from '@/db';
import { markTableDirty, pushLocalToSupabase } from '@/services/syncService';
import { isMachineMatch, useConfigStore } from '@/stores/configStore';
import { isBlownMachine } from '@/stores/labelStore';

const MACHINE_ALIAS_MAP = {
  SLT: 'SLITTING',
  REW: 'REWIND',
  CST: 'CASTING',
  MET: 'METALIZE',
  MTL: 'METALIZE'
};

export function normalizeCodePackToken(val) {
  return String(val || '').toUpperCase().replace(/[\s-]/g, '');
}

export function getLabelFullCodePack(label) {
  if (!label) return '';
  const combined = `${label.kodePack || ''}${label.subKode || ''}`.trim().toUpperCase();
  return combined || String(label.noPack || '').trim().toUpperCase();
}

export function extractKodePackPrefix(kodePack) {
  const match = String(kodePack || '').trim().toUpperCase().match(/^([A-Z0-9]*?)3B\d{4}$/);
  return match ? match[1] : null;
}

export function getExpectedPrefixForMesin(mesinName, mesinList = []) {
  const target = String(mesinName || '').trim().toUpperCase();
  if (!target) return '';
  const matched = mesinList.find(m => String(m.nama || '').trim().toUpperCase() === target);
  if (matched && matched.praKodePack !== undefined && matched.praKodePack !== null && matched.praKodePack !== '') {
    return String(matched.praKodePack).trim().toUpperCase();
  }
  if (target === 'REWIND') return 'R';
  if (target === 'SML') return 'S';
  return '';
}

export function resolveLabelMesin(label, mesinList = []) {
  if (!label) return '';
  const rawMesin = String(label.mesin || '').trim().toUpperCase();
  if (rawMesin) return rawMesin;
  if (isBlownMachine('', label.lot)) return 'BLOWN';

  const prefix = extractKodePackPrefix(label.kodePack);
  if (prefix) {
    const matched = mesinList.find(m => String(m.praKodePack || '').trim().toUpperCase() === prefix);
    if (matched && matched.nama) return String(matched.nama).trim().toUpperCase();
    if (prefix === 'R') return 'REWIND';
    if (prefix === 'S') return 'SML';
  }
  return '';
}

export function matchesMesinFilter(label, targetMesin, mesinList = []) {
  const target = String(targetMesin || 'ALL').trim().toUpperCase();
  if (!target || target === 'ALL') return true;

  const targetIsBlown = isBlownMachine(target);
  const labelIsBlown = isBlownMachine(label?.mesin, label?.lot);
  if (targetIsBlown) return labelIsBlown;
  if (labelIsBlown) return false;

  const rawMesin = String(label?.mesin || '').trim().toUpperCase();
  if (rawMesin) {
    if (rawMesin === target || isMachineMatch(rawMesin, target)) return true;
    const rawPrefix = rawMesin.replace(/\d+$/, '');
    if (MACHINE_ALIAS_MAP[rawPrefix] === target) return true;
    return false;
  }

  const labelPrefix = extractKodePackPrefix(label?.kodePack);
  if (labelPrefix !== null) {
    return labelPrefix === getExpectedPrefixForMesin(target, mesinList);
  }
  return false;
}

export function parseCodePackQuery(query) {
  const clean = normalizeCodePackToken(query);
  if (!clean) return { type: 'empty', clean: '' };

  if (/^\d{1,4}$/.test(clean)) {
    const padded = clean.padStart(4, '0');
    return {
      type: 'subkode',
      clean,
      variants: clean === padded ? [clean] : [clean, padded]
    };
  }

  const fullMatch = clean.match(/^([A-Z0-9]*3B\d{4})([A-Z0-9]+)$/);
  if (fullMatch) {
    return {
      type: 'fullpack',
      clean,
      kodePackPart: fullMatch[1],
      subKodePart: fullMatch[2]
    };
  }

  if (/^[A-Z0-9]*3B\d{4}$/.test(clean)) {
    return { type: 'kodepack_only', clean };
  }

  const customFullMatch = clean.match(/^(.+?)(\d{4})$/);
  if (customFullMatch) {
    return {
      type: 'custom_fullpack',
      clean,
      kodePackPart: customFullMatch[1],
      subKodePart: customFullMatch[2]
    };
  }

  return { type: 'other', clean };
}

function getStatusPriority(status) {
  const s = String(status || '').trim().toUpperCase();
  if (s === 'PASS' || s === 'OK') return 0;
  if (s === 'HOLD') return 2;
  if (s === 'REJECT') return 3;
  return 1;
}

export function sortLabelCandidates(list) {
  return [...list].sort((a, b) => {
    const prioDiff = getStatusPriority(a.status) - getStatusPriority(b.status);
    if (prioDiff !== 0) return prioDiff;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });
}

export function mapCandidateSummary(label, mesinList = []) {
  return {
    id: label.id,
    codePack: getLabelFullCodePack(label),
    kodePack: String(label.kodePack || '').trim().toUpperCase(),
    subKode: String(label.subKode || '').trim().toUpperCase(),
    mesin: resolveLabelMesin(label, mesinList),
    status: String(label.status || '').trim().toUpperCase(),
    lot: `${label.lot || ''}${label.turunan || ''}`,
    turunan: label.turunan || '',
    spk: label.spk || '',
    jenis: label.jenis || '',
    kode: label.kode || '',
    spec: `${label.thickness || ''}mc × ${label.width || ''}mm × ${label.length || ''}m`,
    netto: label.netto || '',
    keterangan: label.keterangan || ''
  };
}

export function mapStandardLabelToExport(matched, fallbackCodePack = '', mesinList = []) {
  const jenis = (matched.jenis || 'VMCPP').toUpperCase();
  const kodeFormula = (matched.kode || matched.kodeFormula || '').toUpperCase();
  const thickness = parseFloat(matched.thickness) || 0;
  const width = parseFloat(matched.width) || 0;
  const length = parseFloat(matched.length || matched.meter) || 0;
  const treatment = (matched.treatment || 'INSIDE').toUpperCase();

  // Aturan: JOIN di Label Export = JOIN METER di Label Biasa (matched.meter)
  const joinMeter = matched.meter !== undefined && matched.meter !== null && String(matched.meter) !== ''
    ? String(matched.meter).trim()
    : (matched.joint && parseInt(matched.joint, 10) > 0 ? String(matched.meter || '0') : '0');

  const fullCodePack = getLabelFullCodePack(matched) || fallbackCodePack;
  const calculatedNetto = calculateExportNetto(thickness, width, length, jenis);

  // Ikuti diameter & berat core asal dari Label Biasa; fallback mengikuti konvensi labelStore/LabelView.
  const rawDiameter = Number(matched.diameterCore);
  const rawPaperCore = parseFloat(matched.paperCore);
  const resolvedDiameter = (rawDiameter === 3 || rawDiameter === 6)
    ? rawDiameter
    : (rawPaperCore > 0 && rawPaperCore < 4.5 ? 3 : 6);
  const calculatedCore = (!isNaN(rawPaperCore) && rawPaperCore > 0)
    ? String(matched.paperCore)
    : calculateExportCore(width, resolvedDiameter);

  return {
    sourceId: matched.id,
    sourceCodePack: fullCodePack,
    sourceMesin: resolveLabelMesin(matched, mesinList),
    sourceStatus: String(matched.status || '').trim().toUpperCase(),
    sourceLot: matched.lot ? `${matched.lot}${matched.turunan || ''}` : '',
    sourceTurunan: matched.turunan || '',
    sourceKeterangan: matched.keterangan || '',
    codePack: fullCodePack,
    nomorOk: '',
    jenis,
    jenisDisplay: formatJenisDisplay(jenis),
    kodeFormula,
    type: formatExportType(kodeFormula, thickness),
    thickness,
    width,
    length,
    treatment,
    netto: matched.netto || calculatedNetto,
    core: calculatedCore,
    diameterCore: resolvedDiameter,
    join: joinMeter || '0',
    spk: matched.spk || ''
  };
}

async function querySubKodeExact(variants, rawClean) {
  const byId = new Map();
  const strMatches = await db.labels.where('subKode').anyOfIgnoreCase(variants).toArray();
  for (const label of strMatches) byId.set(label.id, label);

  if (/^\d+$/.test(rawClean)) {
    const numericVal = parseInt(rawClean, 10);
    if (!isNaN(numericVal)) {
      const numMatches = await db.labels.where('subKode').equals(numericVal).toArray();
      for (const label of numMatches) byId.set(label.id, label);
    }
  }
  return Array.from(byId.values());
}

export function filterAndClassifyCandidates(rawMatches, parsed, options = {}) {
  const mesin = options.mesin || 'ALL';
  const mesinList = options.mesinList || [];

  const exactMatches = rawMatches.filter(label => {
    if (!matchesMesinFilter(label, mesin, mesinList)) return false;

    if (parsed.type === 'subkode') {
      const subNorm = normalizeCodePackToken(label.subKode);
      return parsed.variants.includes(subNorm) || (subNorm !== '' && subNorm.padStart(4, '0') === parsed.clean.padStart(4, '0'));
    }

    if (parsed.type === 'kodepack_only') {
      return normalizeCodePackToken(label.kodePack) === parsed.clean;
    }

    if (parsed.type === 'fullpack' || parsed.type === 'custom_fullpack') {
      return normalizeCodePackToken(getLabelFullCodePack(label)) === parsed.clean;
    }

    const fullNorm = normalizeCodePackToken(getLabelFullCodePack(label));
    return (
      fullNorm === parsed.clean ||
      normalizeCodePackToken(label.kodePack) === parsed.clean ||
      normalizeCodePackToken(label.noPack) === parsed.clean ||
      normalizeCodePackToken(label.subKode) === parsed.clean
    );
  });

  const sorted = sortLabelCandidates(exactMatches);
  if (sorted.length === 0) {
    return { status: 'not_found', item: null, candidates: [], totalMatches: 0 };
  }
  if (sorted.length === 1) {
    return {
      status: 'found',
      item: mapStandardLabelToExport(sorted[0], parsed.clean, mesinList),
      candidates: [mapCandidateSummary(sorted[0], mesinList)],
      totalMatches: 1
    };
  }
  return {
    status: 'multiple',
    item: null,
    candidates: sorted.slice(0, 30).map(l => mapCandidateSummary(l, mesinList)),
    totalMatches: sorted.length
  };
}

export function formatJenisDisplay(jenis) {
  if (!jenis) return 'MET CPP FILM';
  const j = String(jenis).trim().toUpperCase();
  if (j === 'VMCPP') return 'MET CPP FILM';
  if (j === 'CPP') return 'CLEAR CPP FILM';
  if (j === 'VMPET') return 'MET PET FILM';
  if (j === 'PET') return 'CLEAR PET FILM';
  if (j.includes('VM') || j.includes('MET')) return `MET ${j.replace('VM', '').trim()} FILM`;
  return `${j} FILM`;
}

export function formatExportType(kodeFormula, thickness) {
  const k = String(kodeFormula || '').trim().toUpperCase();
  const t = String(thickness || '').trim();
  if (!k && !t) return '';
  // Strip leading E if user already included it, e.g. EM04 -> M04
  const cleanCode = k.startsWith('E') && k.length > 1 ? k.slice(1) : k;
  return `E${cleanCode}${t ? `-${t}` : ''}`;
}

export function calculateExportNetto(thickness, width, length, jenis = 'VMCPP') {
  const thick = parseFloat(thickness);
  const w = parseFloat(width);
  const l = parseFloat(length);
  if (isNaN(thick) || isNaN(w) || isNaN(l) || !thick || !w || !l) return '0.00';

  const j = String(jenis || '').toUpperCase();
  const density = ['VMPET', 'PET'].includes(j) ? 1.4 : 0.91;
  const netto = (thick * w * l * density) / 1000000;
  return isNaN(netto) ? '0.00' : netto.toFixed(2);
}

export function calculateExportCore(width, diameter = 3) {
  const w = parseFloat(width);
  if (isNaN(w) || !w) return '0.00';
  const d = parseFloat(diameter) || 3;
  const core = ((0.003077 * w + 3.01532) * d) / 6;
  return isNaN(core) ? '0.00' : core.toFixed(2);
}

export const useLabelExportStore = defineStore('labelExportStore', {
  state: () => ({
    items: [],
    loading: false,
    searchQuery: '',
    filterJenis: 'ALL',
    selectedIds: [],
    isModalOpen: false,
    editingItem: null,
    isPrintModalOpen: false,
    printItems: [],
    isCloudSynced: true,
    syncNotice: ''
  }),

  getters: {
    filteredItems(state) {
      const q = state.searchQuery.trim().toLowerCase();
      const fj = state.filterJenis;

      return state.items.filter(item => {
        // Filter Jenis
        if (fj !== 'ALL') {
          const itemJenis = (item.jenis || '').toUpperCase();
          if (fj === 'VMCPP' && itemJenis !== 'VMCPP') return false;
          if (fj === 'CPP' && itemJenis !== 'CPP') return false;
        }

        if (!q) return true;

        const pack = (item.codePack || '').toLowerCase();
        const ok = (item.nomorOk || '').toLowerCase();
        const type = (item.type || '').toLowerCase();
        const kf = (item.kodeFormula || '').toLowerCase();
        const jDisplay = (item.jenisDisplay || '').toLowerCase();

        return (
          pack.includes(q) ||
          ok.includes(q) ||
          type.includes(q) ||
          kf.includes(q) ||
          jDisplay.includes(q)
        );
      });
    },

    totalRolls(state) {
      return state.items.length;
    },

    totalNettoKg(state) {
      return state.items.reduce((acc, curr) => acc + (parseFloat(curr.netto) || 0), 0).toFixed(2);
    }
  },

  actions: {
    // Sinkronisasi data ke Cloud Supabase (melalui Settings registry & push)
    async syncToCloud() {
      try {
        if (!db.export_labels) return;
        const all = await db.export_labels.toArray();
        await saveSetting('export_labels_registry', all);
        markTableDirty('export_labels');
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          pushLocalToSupabase('export_labels').catch(() => {});
        }
        this.isCloudSynced = true;
      } catch (err) {
        console.warn('[labelExportStore] Cloud sync warning:', err.message || err);
      }
    },

    // Tarik data terbaru dari Cloud Supabase jika ada update
    async pullFromCloud() {
      try {
        const cloudData = await getSetting('export_labels_registry', null);
        if (Array.isArray(cloudData) && cloudData.length > 0 && db.export_labels) {
          const localItems = await db.export_labels.toArray();
          const localMap = new Map(localItems.map(i => [i.uuid || i.id, i]));
          let hasNew = false;

          for (const item of cloudData) {
            const key = item.uuid || item.id;
            const exist = localMap.get(key);
            if (!exist) {
              const { id, ...cleanItem } = item;
              await db.export_labels.add(cleanItem);
              hasNew = true;
            } else if (new Date(item.updatedAt || 0) > new Date(exist.updatedAt || 0)) {
              await db.export_labels.update(exist.id, {
                ...item,
                id: exist.id
              });
              hasNew = true;
            }
          }

          if (hasNew) {
            await this.loadExportLabels(false);
          }
        }
      } catch (e) {
        console.warn('[labelExportStore] Cloud pull notice:', e);
      }
    },

    async loadExportLabels(withPull = true) {
      this.loading = true;
      try {
        if (db.export_labels) {
          const all = await db.export_labels.toArray();
          // Sort latest created first
          all.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          this.items = all;
        } else {
          this.items = [];
        }

        // Pull background dari cloud jika online
        if (withPull && typeof navigator !== 'undefined' && navigator.onLine) {
          this.pullFromCloud().catch(() => {});
        }
      } catch (err) {
        console.error('Error loading export labels:', err);
      } finally {
        this.loading = false;
      }
    },

    async saveExportLabel(payload) {
      try {
        const now = new Date().toISOString();
        const netto = payload.netto || calculateExportNetto(payload.thickness, payload.width, payload.length, payload.jenis);
        const core = payload.core || calculateExportCore(payload.width, payload.diameterCore || 3);
        const type = payload.type || formatExportType(payload.kodeFormula, payload.thickness);
        const jenisDisplay = payload.jenisDisplay || formatJenisDisplay(payload.jenis);

        const record = {
          codePack: String(payload.codePack || '').trim().toUpperCase(),
          nomorOk: String(payload.nomorOk || '').trim().toUpperCase(),
          jenis: String(payload.jenis || 'VMCPP').trim().toUpperCase(),
          jenisDisplay,
          kodeFormula: String(payload.kodeFormula || '').trim().toUpperCase(),
          type,
          thickness: parseFloat(payload.thickness) || 0,
          width: parseFloat(payload.width) || 0,
          length: parseFloat(payload.length) || 0,
          treatment: String(payload.treatment || 'INSIDE').trim().toUpperCase(),
          netto: String(netto),
          core: String(core),
          diameterCore: parseFloat(payload.diameterCore) || 3,
          join: String(payload.join !== undefined && payload.join !== null ? payload.join : '0').trim(),
          updatedAt: now
        };

        if (payload.id) {
          // Update existing
          await db.export_labels.update(payload.id, record);
        } else {
          // Create new
          record.uuid = crypto.randomUUID ? crypto.randomUUID() : `EXP_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
          record.createdAt = now;
          await db.export_labels.add(record);
        }

        await this.loadExportLabels(false);
        // Sync ke cloud di latar belakang
        this.syncToCloud().catch(() => {});
        return true;
      } catch (err) {
        console.error('Failed to save export label:', err);
        throw err;
      }
    },

    async deleteExportLabel(id) {
      try {
        await db.export_labels.delete(id);
        this.selectedIds = this.selectedIds.filter(x => x !== id);
        await this.loadExportLabels(false);
        this.syncToCloud().catch(() => {});
      } catch (err) {
        console.error('Failed to delete export label:', err);
        throw err;
      }
    },

    async deleteMultipleExportLabels(ids) {
      try {
        if (!ids || ids.length === 0) return;
        await db.export_labels.bulkDelete(ids);
        this.selectedIds = [];
        await this.loadExportLabels(false);
        this.syncToCloud().catch(() => {});
      } catch (err) {
        console.error('Failed to bulk delete export labels:', err);
        throw err;
      }
    },

    /**
     * Ambil satu data Label Biasa berdasarkan Dexie ID (dipakai saat user klik saran/kandidat).
     * MURNI READ-ONLY: Tidak mengubah data label biasa.
     */
    async lookupStandardLabelById(sourceId) {
      if (sourceId === null || sourceId === undefined || !db.labels) return null;
      try {
        const numericId = typeof sourceId === 'string' && /^\d+$/.test(sourceId)
          ? parseInt(sourceId, 10)
          : sourceId;
        const matched = await db.labels.get(numericId);
        if (!matched) return null;
        const configStore = useConfigStore();
        return mapStandardLabelToExport(matched, '', configStore.mesinList || []);
      } catch (err) {
        console.error('Error looking up standard label by id:', err);
        return null;
      }
    },

    /**
     * Cari kandidat Label Biasa dengan pencocokan eksak terindeks & filter mesin.
     * Tidak lagi memakai fallback `includes()` lintas prefix/mesin.
     */
    async searchStandardLabelCandidates(codePackQuery, options = {}) {
      const parsed = parseCodePackQuery(codePackQuery);
      if (parsed.type === 'empty') {
        return { status: 'not_found', item: null, candidates: [], totalMatches: 0 };
      }

      try {
        if (!db.labels) {
          return { status: 'not_found', item: null, candidates: [], totalMatches: 0 };
        }

        const configStore = useConfigStore();
        const mesinList = options.mesinList || configStore.mesinList || [];
        let rawMatches = [];

        if (parsed.type === 'subkode') {
          rawMatches = await querySubKodeExact(parsed.variants, parsed.clean);
        } else if (parsed.type === 'fullpack') {
          rawMatches = await db.labels.where('kodePack').equalsIgnoreCase(parsed.kodePackPart).toArray();
        } else if (parsed.type === 'kodepack_only') {
          rawMatches = await db.labels.where('kodePack').equalsIgnoreCase(parsed.clean).toArray();
        } else if (parsed.type === 'custom_fullpack') {
          const byId = new Map();
          const byKodePack = await db.labels.where('kodePack').equalsIgnoreCase(parsed.kodePackPart).toArray();
          for (const label of byKodePack) byId.set(label.id, label);
          const bySubKode = await querySubKodeExact([parsed.subKodePart], parsed.subKodePart);
          for (const label of bySubKode) byId.set(label.id, label);
          rawMatches = Array.from(byId.values());
        } else {
          const byId = new Map();
          const [byKodePack, byNoPack, bySubKode] = await Promise.all([
            db.labels.where('kodePack').equalsIgnoreCase(parsed.clean).toArray(),
            db.labels.where('noPack').equalsIgnoreCase(parsed.clean).toArray(),
            querySubKodeExact([parsed.clean], parsed.clean)
          ]);
          for (const label of [...byKodePack, ...byNoPack, ...bySubKode]) {
            byId.set(label.id, label);
          }
          rawMatches = Array.from(byId.values());
        }

        return filterAndClassifyCandidates(rawMatches, parsed, {
          mesin: options.mesin || 'ALL',
          mesinList
        });
      } catch (err) {
        console.error('Error searching standard label candidates:', err);
        throw err;
      }
    },

    async lookupStandardLabel(codePackQuery, options = {}) {
      const result = await this.searchStandardLabelCandidates(codePackQuery, options);
      return result.status === 'found' ? result.item : null;
    },

    /**
     * Dapatkan daftar saran Code Pack dari Manajemen Label Biasa untuk auto-suggest.
     * Deduplikasi per ID agar roll dengan nomor sama di mesin berbeda tetap terlihat jelas.
     */
    async getStandardLabelSuggestions(query, options = {}) {
      const parsed = parseCodePackQuery(query);
      if (parsed.type === 'empty' || parsed.clean.length < 2) return [];

      try {
        if (!db.labels) return [];
        const configStore = useConfigStore();
        const mesinList = options.mesinList || configStore.mesinList || [];
        const mesin = options.mesin || 'ALL';
        const byId = new Map();

        if (parsed.type === 'subkode') {
          const exactSub = await querySubKodeExact(parsed.variants, parsed.clean);
          for (const label of exactSub) byId.set(label.id, label);

          if (parsed.clean.length < 4) {
            const prefixSub = await db.labels.where('subKode').startsWithIgnoreCase(parsed.clean).limit(200).toArray();
            for (const label of prefixSub) byId.set(label.id, label);
            const padded = parsed.clean.padStart(4, '0');
            if (padded !== parsed.clean) {
              const prefixZero = await db.labels.where('subKode').startsWithIgnoreCase(padded).limit(100).toArray();
              for (const label of prefixZero) byId.set(label.id, label);
            }
          }
        } else if (parsed.type === 'fullpack' || parsed.type === 'kodepack_only') {
          const kodePackKey = parsed.kodePackPart || parsed.clean;
          const byKodePack = await db.labels.where('kodePack').equalsIgnoreCase(kodePackKey).toArray();
          for (const label of byKodePack) {
            if (normalizeCodePackToken(getLabelFullCodePack(label)).startsWith(parsed.clean)) {
              byId.set(label.id, label);
            }
          }
        } else if (parsed.type === 'custom_fullpack') {
          const byKodePack = await db.labels.where('kodePack').equalsIgnoreCase(parsed.kodePackPart).toArray();
          const bySubKode = await db.labels.where('subKode').startsWithIgnoreCase(parsed.subKodePart).limit(200).toArray();
          for (const label of [...byKodePack, ...bySubKode]) {
            if (normalizeCodePackToken(getLabelFullCodePack(label)).startsWith(parsed.clean)) {
              byId.set(label.id, label);
            }
          }
        } else {
          const [byKodePack, bySubKode] = await Promise.all([
            db.labels.where('kodePack').startsWithIgnoreCase(parsed.clean).limit(150).toArray(),
            db.labels.where('subKode').startsWithIgnoreCase(parsed.clean).limit(150).toArray()
          ]);
          for (const label of [...byKodePack, ...bySubKode]) {
            byId.set(label.id, label);
          }
        }

        const filtered = Array.from(byId.values()).filter(label =>
          matchesMesinFilter(label, mesin, mesinList)
        );
        return sortLabelCandidates(filtered)
          .slice(0, 12)
          .map(label => mapCandidateSummary(label, mesinList));
      } catch (err) {
        console.error('Error getting standard label suggestions:', err);
        return [];
      }
    },

    openCreateModal() {
      this.editingItem = null;
      this.isModalOpen = true;
    },

    openEditModal(item) {
      this.editingItem = { ...item };
      this.isModalOpen = true;
    },

    closeModal() {
      this.isModalOpen = false;
      this.editingItem = null;
    },

    openPrintModal(itemsToPrint) {
      this.printItems = itemsToPrint && itemsToPrint.length > 0 ? itemsToPrint : [];
      this.isPrintModalOpen = true;
    },

    closePrintModal() {
      this.isPrintModalOpen = false;
      this.printItems = [];
    },

    toggleSelect(id) {
      const idx = this.selectedIds.indexOf(id);
      if (idx === -1) {
        this.selectedIds.push(id);
      } else {
        this.selectedIds.splice(idx, 1);
      }
    },

    selectAllFiltered() {
      const allFilteredIds = this.filteredItems.map(i => i.id);
      if (this.selectedIds.length === allFilteredIds.length) {
        this.selectedIds = [];
      } else {
        this.selectedIds = allFilteredIds;
      }
    }
  }
});
