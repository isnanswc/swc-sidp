<template>
  <div class="space-y-6">
    <!-- STICKY / FROZEN TOP CONTROL BAR (SWC Corporate Theme: Red, White, Onyx Black) -->
    <div ref="controlBarRef" class="sticky top-16 z-30 bg-white p-3 sm:p-4 rounded-2xl border border-zinc-200 shadow-md shadow-zinc-900/5 space-y-3 transition-colors">
      
      <!-- ══════ SHEET MESIN TABS BAR ══════ -->
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-zinc-200/80">
        <button
          v-for="sheet in machineSheets"
          :key="sheet.id"
          @click="selectMachineSheet(sheet.id)"
          :class="[
            'px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 border select-none',
            labelStore.filterMesin === sheet.id
              ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm shadow-zinc-900/20 scale-[1.02]'
              : 'bg-white text-zinc-600 border-zinc-200/80 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300'
          ]"
        >
          <!-- Dynamic Machine Icon -->
          <svg v-if="sheet.id === 'ALL'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>
          </svg>
          <svg v-else-if="sheet.id.includes('SLIT')" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <line x1="20" y1="4" x2="8.12" y2="15.88" />
            <line x1="14.47" y1="14.48" x2="20" y2="20" />
            <line x1="8.12" y1="8.12" x2="12" y2="12" />
          </svg>
          <svg v-else-if="sheet.id.includes('REWIND')" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          <svg v-else class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>

          <span>{{ sheet.label }}</span>
          <span
            :class="[
              'px-1.5 py-0.2 rounded-full text-[9.5px] font-black font-mono',
              labelStore.filterMesin === sheet.id
                ? 'bg-red-600 text-white'
                : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
            ]"
          >
            {{ getCountByMesin(sheet.id) }}
          </span>
        </button>
      </div>

      <!-- MAIN ROW: Action Buttons + Search + Filters + Sort + Export -->
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        
        <!-- Left: Tambah Data + Bulk Selection Actions -->
        <div class="flex items-center flex-wrap gap-2">
          <!-- Tambah Data Button (SWC Red, Machine-Aware) -->
          <button
            @click="openModal(-1)"
            class="px-3.5 py-1.5 rounded-xl text-xs font-black bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/25 transition-all flex items-center gap-1.5 shrink-0"
            :title="labelStore.filterMesin !== 'ALL' ? `Tambah data label baru khusus mesin ${labelStore.filterMesin}` : 'Tambah data label baru'"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
            </svg>
            <span>Tambah Data {{ labelStore.filterMesin !== 'ALL' ? `(${labelStore.filterMesin})` : '' }}</span>
          </button>

          <!-- Bulk Action Buttons (Visible when checkboxes are checked) -->
          <div v-if="selectedIds.length > 0" class="flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded-xl animate-fade-in text-xs shrink-0">
            <span class="font-black text-red-900">{{ selectedIds.length }} dipilih:</span>
            <button
              v-if="selectedIds.length < (labelStore.filteredLabels?.length || 0)"
              @click="selectAllFiltered"
              class="px-2 py-1 rounded-lg text-[11px] font-bold bg-red-100 hover:bg-red-200 text-red-800 transition-all"
              title="Pilih seluruh data hasil filter"
            >
              Pilih Semua ({{ labelStore.filteredLabels?.length || 0 }})
            </button>
            <button
              @click="previewSelected"
              class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-600 hover:bg-red-700 text-white transition-all flex items-center gap-1 shadow-xs"
              title="Cetak label yang dipilih"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18,3H6V7H18M19,12A1,1 0 0,1 18,11A1,1 0 0,1 19,10A1,1 0 0,1 20,11A1,1 0 0,1 19,12M16,19H8V14H16M19,8H5A3,3 0 0,0 2,11V17H6V21H18V17H22V11A3,3 0 0,0 19,8Z" />
              </svg>
              <span>🖨️ Cetak</span>
            </button>
            <button
              @click="deleteSelected"
              class="px-2 py-1 rounded-lg text-[11px] font-bold bg-zinc-200 hover:bg-red-100 hover:text-red-700 text-zinc-700 transition-all flex items-center gap-1"
              title="Hapus data yang dipilih"
            >
              🗑️ Hapus
            </button>
            <button
              @click="selectedIds = []"
              class="px-1.5 py-1 rounded-lg text-[11px] font-bold text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-all"
              title="Batalkan pilihan"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Center: Minimalist Search Input Bar (Full width on mobile, flexible on desktop) -->
        <div class="w-full sm:flex-1 min-w-0 sm:min-w-[200px] relative order-2 sm:order-none">
          <input
            ref="searchInputRef"
            :value="localSearchTerm"
            @input="onSearchInput"
            type="text"
            placeholder="Cari SPK, Lot, Turunan, Operator... (Tekan /)"
            class="w-full pl-7 pr-16 py-1 text-xs border border-zinc-200 rounded-lg focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none bg-white font-medium placeholder-zinc-400 h-8 shadow-2xs"
          />
          <svg class="w-3.5 h-3.5 text-zinc-400 absolute left-2 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <div class="absolute right-2 top-1.5 flex items-center gap-1.5">
            <span
              v-if="labelStore.searchTerm"
              class="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-red-50 text-red-600 border border-red-100"
              title="Jumlah label ditemukan"
            >
              {{ labelStore.filteredLabels.length }}
            </span>
            <button
              v-if="localSearchTerm || labelStore.searchTerm"
              @click="clearSearchTerm"
              class="text-zinc-400 hover:text-zinc-600 font-bold text-xs cursor-pointer p-0.5"
              title="Hapus pencarian (Esc)"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Right: Filters, View Mode Toggle, and Actions -->
        <div class="flex items-center flex-wrap gap-1.5 w-full sm:w-auto justify-between sm:justify-end order-3 sm:order-none">
          <!-- Filter Mesin -->
          <select
            v-model="labelStore.filterMesin"
            class="px-2 py-1 text-xs border border-zinc-200 rounded-lg outline-none bg-white font-bold text-zinc-700 hover:border-zinc-300 focus:ring-1 focus:ring-red-500 h-8 flex-1 sm:flex-initial min-w-[110px]"
            title="Filter Mesin"
          >
            <option value="ALL">Semua Mesin</option>
            <option v-for="m in mesinOptions" :key="m" :value="m">{{ m }}</option>
          </select>

          <!-- Filter Status -->
          <select
            v-model="labelStore.filterStatus"
            class="px-2 py-1 text-xs border border-zinc-200 rounded-lg outline-none bg-white font-bold text-zinc-700 hover:border-zinc-300 focus:ring-1 focus:ring-red-500 h-8 flex-1 sm:flex-initial min-w-[95px]"
            title="Filter Status"
          >
            <option value="ALL">Status: Semua</option>
            <option value="PASS">PASS</option>
            <option value="HOLD">HOLD</option>
            <option value="REJECT">REJECT</option>
          </select>

          <!-- Sort Dropdown (Only in Table Mode) -->
          <div v-if="viewMode === 'table'" class="flex items-center rounded-lg border border-zinc-200 bg-white overflow-hidden h-8">
            <select
              v-model="labelStore.sortBy"
              class="px-2 py-1 text-xs outline-none bg-transparent font-semibold text-zinc-700 cursor-pointer max-w-[130px] sm:max-w-none truncate"
            >
              <option value="hierarki">🎯 Hierarki Slitting (Alur Produksi)</option>
              <option value="id">Terbaru (ID)</option>
              <option value="tanggal">Tanggal</option>
              <option value="lot">No Lot & Turunan</option>
              <option value="kodePack">Kode Pack</option>
              <option value="spk">SPK</option>
              <option value="netto">Netto</option>
            </select>
            <button
              type="button"
              @click="toggleSortOrder"
              class="px-2 py-1 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 font-bold text-[10px] border-l border-zinc-200"
              :title="labelStore.sortOrder === 'asc' ? 'ASC' : 'DESC'"
            >
              {{ labelStore.sortOrder === 'asc' ? '↑' : '↓' }}
            </button>
          </div>

          <!-- View Mode Switcher (Tabel Flat vs Parent-Child) -->
          <div class="flex items-center rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-bold shrink-0 h-8">
            <button
              type="button"
              @click="viewMode = 'table'"
              :class="[
                'px-2 py-0.5 rounded-md transition-all flex items-center gap-1 text-xs',
                viewMode === 'table' ? 'bg-white text-zinc-900 shadow-2xs font-black' : 'text-zinc-500 hover:text-zinc-800'
              ]"
              title="Tampilan Tabel Standar"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18" />
              </svg>
              <span class="hidden sm:inline">Tabel</span>
            </button>
            <button
              type="button"
              @click="viewMode = 'hierarchy'"
              :class="[
                'px-2 py-0.5 rounded-md transition-all flex items-center gap-1 text-xs',
                viewMode === 'hierarchy' ? 'bg-white text-red-600 shadow-2xs font-black' : 'text-zinc-500 hover:text-zinc-800'
              ]"
              title="Tampilan Hierarki Parent-Child (Tanggal > No Lot > Turunan)"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 12H9M9 6v12M9 6l-5 6 5 6" />
              </svg>
              <span>Hierarki</span>
            </button>
          </div>

          <!-- Single Toggle Buka / Tutup Button in Toolbar (Mode Hierarki) -->
          <button
            v-if="viewMode === 'hierarchy'"
            type="button"
            @click="toggleAllHierarchy"
            class="px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200 flex items-center gap-1.5 h-8 transition-colors shrink-0"
            :title="isAllHierarchyExpanded ? 'Tutup Seluruh Parent' : 'Buka Seluruh Parent'"
          >
            <span>{{ isAllHierarchyExpanded ? '▸ Tutup Semua' : '▾ Buka Semua' }}</span>
          </button>

          <!-- Kolom Settings Button (Only in Table Mode) -->
          <button
            v-if="viewMode === 'table'"
            @click="openColumnModal"
            class="px-2 py-1 rounded-lg text-xs font-bold bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border border-zinc-200 transition-all flex items-center gap-1 shrink-0 h-8"
            title="Atur kolom tabel"
          >
            <span>⚙️ Kolom</span>
          </button>

          <!-- Export Excel Button -->
          <button
            @click="labelStore.exportToExcel()"
            class="px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-900 hover:bg-black text-white transition-all flex items-center gap-1.5 border border-zinc-800 shrink-0 h-8"
            title="Export data ke Excel"
          >
            <svg class="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
            </svg>
            <span class="hidden sm:inline">Excel</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Active Sheet Context Banner -->
    <div class="flex items-center justify-between px-1">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-red-600"></span>
        <span class="font-extrabold text-xs text-zinc-800 uppercase tracking-wider">
          Sheet: {{ labelStore.filterMesin === 'ALL' ? 'Semua Mesin' : `Mesin ${labelStore.filterMesin}` }}
        </span>
        <span class="text-xs text-zinc-400 font-medium font-mono">({{ labelStore.filteredLabels.length }} Label)</span>
      </div>
      <span v-if="viewMode === 'table'" class="text-[11px] text-zinc-400 font-medium">
        Halaman {{ labelStore.currentPage }} dari {{ labelStore.totalPages || 1 }}
      </span>
    </div>

    <!-- Cross-Machine Search Match Notice Banner -->
    <div
      v-if="labelStore.crossMachineMatches && labelStore.crossMachineMatches.length > 0"
      class="bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-blue-900 shadow-2xs animate-fade-in"
    >
      <div class="flex items-center gap-2">
        <span class="text-sm">🔍</span>
        <div>
          <span>Kata kunci <strong>"{{ labelStore.searchTerm }}"</strong> tidak ditemukan di sheet <strong>Mesin {{ labelStore.filterMesin }}</strong>, tetapi ada di:</span>
          <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
            <button
              v-for="item in labelStore.crossMachineMatches"
              :key="item.mesin"
              @click="selectMachineSheet(item.mesin)"
              class="px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-bold text-[11px] transition-all cursor-pointer shadow-2xs flex items-center gap-1"
            >
              <span>Mesin {{ item.mesin }}</span>
              <span class="bg-blue-800 text-blue-100 px-1 rounded text-[10px]">{{ item.count }}</span>
            </button>
          </div>
        </div>
      </div>
      <button
        @click="selectMachineSheet('ALL')"
        class="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-700 border border-blue-300 rounded-lg font-bold text-[11px] transition-all cursor-pointer shrink-0"
      >
        Tampilkan Semua Mesin
      </button>
    </div>

    <!-- Windowed Loading Notice Banner (Only shown if database has > 5000 records) -->
    <div v-if="labelStore.isWindowed" class="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-amber-900 shadow-2xs animate-fade-in">
      <div class="flex items-center gap-2">
        <span class="text-sm">⚡</span>
        <span>Menampilkan <strong>{{ labelStore.labels.length.toLocaleString('id-ID') }}</strong> data terbaru dari total <strong>{{ labelStore.totalDbCount.toLocaleString('id-ID') }}</strong> label di database lokal.</span>
      </div>
      <button
        @click="labelStore.loadAllLabels()"
        class="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] transition-all cursor-pointer shrink-0 shadow-xs"
        title="Muat seluruh data riwayat arsip ke memori"
      >
        Muat Seluruh Arsip
      </button>
    </div>

    <!-- Data Table Container (MODE 1: FLAT TABLE) -->
    <div v-if="viewMode === 'table'" id="label-table-top-anchor" class="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead @contextmenu.prevent="openColumnModal" title="Klik kanan untuk atur kolom tabel">
            <tr class="bg-zinc-100/90 text-zinc-800 border-b border-zinc-200 font-bold uppercase tracking-wider text-[11px] whitespace-nowrap select-none">
              <th class="py-3 px-3 w-10 text-center">
                <button
                  type="button"
                  @click="toggleAll"
                  class="w-4 h-4 mx-auto rounded-full border-2 transition-all flex items-center justify-center cursor-pointer select-none"
                  :class="isAllSelected ? 'bg-red-600 border-red-600 text-white shadow-2xs' : 'border-zinc-400 bg-white hover:border-red-500'"
                  :title="isAllSelected ? 'Batalkan pilihan semua' : 'Pilih semua di halaman ini'"
                >
                  <svg v-if="isAllSelected" class="w-2.5 h-2.5 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </button>
              </th>
              
              <!-- NO / ID -->
              <th v-if="visibleColumns.id" class="py-3 px-3 text-center cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('id')">
                <div class="flex items-center justify-center gap-1">
                  <span>No</span>
                  <span v-if="labelStore.sortBy === 'id'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- UNIQ ID -->
              <th v-if="visibleColumns.uniqId" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('uniqId')">
                <div class="flex items-center gap-1">
                  <span>UNIQ ID</span>
                  <span v-if="labelStore.sortBy === 'uniqId'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- TANGGAL -->
              <th v-if="visibleColumns.tanggal" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('tanggal')">
                <div class="flex items-center gap-1">
                  <span>Tanggal</span>
                  <span v-if="labelStore.sortBy === 'tanggal'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- MESIN -->
              <th v-if="visibleColumns.mesin" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('mesin')">
                <div class="flex items-center gap-1">
                  <span>Mesin</span>
                  <span v-if="labelStore.sortBy === 'mesin'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- OPERATOR -->
              <th v-if="visibleColumns.operator" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('operator')">
                <div class="flex items-center gap-1">
                  <span>Operator</span>
                  <span v-if="labelStore.sortBy === 'operator'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- SUPPLIER -->
              <th v-if="visibleColumns.supplier" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('supplier')">
                <div class="flex items-center gap-1">
                  <span>Supplier</span>
                  <span v-if="labelStore.sortBy === 'supplier'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- SPK -->
              <th v-if="visibleColumns.spk" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('spk')">
                <div class="flex items-center gap-1">
                  <span>SPK</span>
                  <span v-if="labelStore.sortBy === 'spk'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- NO LOT AKHIR -->
              <th v-if="visibleColumns.lot" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('lot')">
                <div class="flex items-center gap-1">
                  <span>No Lot Akhir</span>
                  <span v-if="labelStore.sortBy === 'lot'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- DIMENSI -->
              <th v-if="visibleColumns.dimensi" class="py-3 px-4 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('netto')">
                <div class="flex items-center gap-1">
                  <span>Dimensi & Berat</span>
                  <span v-if="labelStore.sortBy === 'netto'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- KODE PACK -->
              <th v-if="visibleColumns.kodePack" class="py-3 px-3 cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('kodePack')">
                <div class="flex items-center gap-1">
                  <span>Kode Pack</span>
                  <span v-if="labelStore.sortBy === 'kodePack'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- STATUS -->
              <th v-if="visibleColumns.status" class="py-3 px-3 text-center cursor-pointer hover:bg-zinc-200/70 transition-colors" @click="sortByColumn('status')">
                <div class="flex items-center justify-center gap-1">
                  <span>Status</span>
                  <span v-if="labelStore.sortBy === 'status'" class="text-red-600 font-black">{{ labelStore.sortOrder === 'asc' ? '▲' : '▼' }}</span>
                </div>
              </th>

              <!-- BULAN -->
              <th v-if="visibleColumns.bulan" class="py-3 px-3">Bulan</th>

              <!-- AKSI -->
              <th v-if="visibleColumns.aksi" class="py-3 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-100 text-zinc-700">
            <tr
              v-for="(item, idx) in labelStore.paginatedLabels"
              :key="item.id"
              @contextmenu.prevent="openRowActionModal(item)"
              :class="[
                'transition-all duration-150 cursor-pointer select-none group/row border-b border-zinc-100/70',
                selectedIds.includes(item.id)
                  ? '!bg-red-50/80 ring-1 ring-inset ring-red-200/70 shadow-2xs font-semibold'
                  : idx % 2 === 0
                    ? 'bg-white hover:bg-red-50/30'
                    : 'bg-slate-50/60 hover:bg-red-50/40'
              ]"
              title="Klik kanan pada baris ini untuk membuka Menu Aksi"
            >
              <!-- Checkbox Row -->
              <td class="py-2.5 px-3 text-center whitespace-nowrap relative" @click.stop>
                <!-- Left Accent Bar on Hover -->
                <div class="absolute left-0 inset-y-0 w-1 bg-red-600 opacity-0 group-hover/row:opacity-100 transition-opacity duration-150 rounded-r"></div>

                <button
                  type="button"
                  @click="toggleSelectItem(item.id)"
                  class="w-4 h-4 mx-auto rounded-full border-2 transition-all flex items-center justify-center cursor-pointer select-none"
                  :class="selectedIds.includes(item.id) ? 'bg-red-600 border-red-600 text-white shadow-2xs' : 'border-zinc-300 bg-white hover:border-red-500'"
                  :title="selectedIds.includes(item.id) ? 'Batalkan pilihan' : 'Pilih data ini untuk cetak'"
                >
                  <svg v-if="selectedIds.includes(item.id)" class="w-2.5 h-2.5 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </button>
              </td>

              <!-- No / ID Record -->
              <td v-if="visibleColumns.id" class="py-2.5 px-3 font-mono text-zinc-600 font-bold text-center whitespace-nowrap">
                #{{ item.id }}
              </td>

              <!-- UNIQ ID -->
              <td v-if="visibleColumns.uniqId" class="py-2.5 px-3 font-mono text-[11px] text-zinc-500 font-bold whitespace-nowrap">
                {{ item.uniqId || '-' }}
              </td>

              <!-- Tanggal -->
              <td v-if="visibleColumns.tanggal" class="py-2.5 px-3 whitespace-nowrap font-medium text-zinc-900">
                {{ formatTanggalIndonesia(item.tanggal) }}
              </td>

              <!-- Mesin -->
              <td v-if="visibleColumns.mesin" class="py-2.5 px-3 whitespace-nowrap">
                <span :class="[
                  'px-2 py-0.5 rounded text-[10px] font-bold border uppercase',
                  item.mesin === 'CASTING' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                  item.mesin === 'METALIZE' ? 'bg-sky-100 text-sky-900 border-sky-300' :
                  item.mesin === 'REWIND' ? 'bg-purple-100 text-purple-900 border-purple-300' :
                  'bg-emerald-100 text-emerald-900 border-emerald-300'
                ]">
                  {{ item.mesin }}
                </span>
              </td>

              <!-- Operator (Database Resolved) -->
              <td v-if="visibleColumns.operator" class="py-2.5 px-3 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] font-black shrink-0 shadow-2xs border border-zinc-700">
                    {{ getOperatorInitial(item) }}
                  </span>
                  <div class="flex flex-col text-left leading-tight">
                    <div class="flex items-center gap-1.5">
                      <span class="font-bold text-zinc-900 text-xs">{{ getOperatorDisplayName(item) }}</span>
                      <span v-if="getOperatorCode(item)" class="px-1 py-0.2 rounded bg-zinc-100 text-zinc-700 font-mono text-[9px] font-black border border-zinc-300">
                        {{ getOperatorCode(item) }}
                      </span>
                    </div>
                    <span v-if="getOperatorGroup(item)" class="text-[9.5px] text-zinc-400 font-medium">
                      Grup {{ getOperatorGroup(item) }} • {{ item.mesin || 'SLITTING' }}
                    </span>
                  </div>
                </div>
              </td>

              <!-- Supplier -->
              <td v-if="visibleColumns.supplier" class="py-2.5 px-3 font-semibold text-zinc-600 whitespace-nowrap">
                {{ item.supplier || 'INHOUSE' }}
              </td>

              <!-- SPK -->
              <td v-if="visibleColumns.spk" class="py-2.5 px-3 font-bold text-zinc-800 whitespace-nowrap font-mono">
                {{ item.spk }}
              </td>

              <!-- No Lot Akhir (Clear Distinction: Parent Lot vs Child Turunan) -->
              <td v-if="visibleColumns.lot" class="py-2.5 px-3 whitespace-nowrap font-mono">
                <div class="flex items-center gap-1.5 text-xs">
                  <span class="text-zinc-600 font-semibold tracking-tight" :title="`No. Lot Induk (Parent): ${formatLotTable(item).parentLot}`">
                    {{ formatLotTable(item).parentLot }}
                  </span>
                  <span v-if="(formatLotTable(item).childTurunan || item.turunan) && item.mesin !== 'CASTING'" class="text-zinc-400 font-bold">/</span>
                  <span
                    v-if="formatLotTable(item).childTurunan || item.turunan"
                    class="px-2 py-0.5 rounded-md font-black bg-red-100 text-red-700 border border-red-200 shadow-2xs text-[11px]"
                    :title="`Turunan / Child Roll: ${formatTurunanDisplay(formatLotTable(item).childTurunan || item.turunan)}`"
                  >
                    {{ formatTurunanDisplay(formatLotTable(item).childTurunan || item.turunan) }}
                  </span>
                  <span
                    v-if="item._lotTotalSessions > 1 && item._lotSessionPart"
                    class="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-black font-sans uppercase tracking-wider shrink-0"
                    :title="`No. Lot Induk kembar di shift ini — Sesi Pengerjaan ke-${item._lotSessionPart} dari ${item._lotTotalSessions}`"
                  >
                    Sesi {{ item._lotSessionPart }}
                  </span>
                </div>
              </td>

              <!-- Dimensi (NO WRAP) -->
              <td v-if="visibleColumns.dimensi" class="py-2.5 px-4 whitespace-nowrap font-medium text-zinc-700">
                {{ item.jenis }} <span class="text-red-600 font-bold">{{ item.kode }}</span> {{ item.thickness }} MC × {{ item.width }} MM = {{ item.length }}
              </td>

              <!-- Kode Pack (Red highlight if DUPLICATE, Yellow highlight if LOMPAT) -->
              <td v-if="visibleColumns.kodePack" class="py-2.5 px-3 whitespace-nowrap">
                <div v-if="isDuplicateKodePack(item)" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white font-black font-mono text-[11px] shadow-xs border border-red-700" title="🚨 Duplikasi Kode Pack Terdeteksi!">
                  <span>{{ item.kodePack }}</span><span>{{ item.subKode }}</span>
                  <span class="text-[9px] bg-red-800 text-red-100 px-1 py-0.2 rounded font-sans uppercase ml-0.5">DOUBLE</span>
                </div>
                <div v-else-if="isSkippedKodePack(item)" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-300 text-amber-950 font-black font-mono text-[11px] shadow-xs border border-amber-500" :title="`⚠️ Nomor ini melompat dari ${skippedKodePackInfo(item)?.fromPack || 'sebelumnya'} (Terlewat ${skippedKodePackInfo(item)?.skippedCount || 0} nomor: ${skippedKodePackInfo(item)?.skippedRange || ''})`">
                  <span>{{ item.kodePack }}</span><span>{{ item.subKode }}</span>
                  <span class="text-[9px] bg-amber-400 text-amber-950 px-1 py-0.2 rounded font-sans uppercase ml-0.5 border border-amber-500/50">LOMPAT</span>
                </div>
                <div v-else class="font-mono text-xs">
                  <span class="text-zinc-800 font-semibold">{{ item.kodePack }}</span>
                  <span class="text-red-600 font-black">{{ item.subKode }}</span>
                </div>
              </td>

              <!-- Status Badge (Hijau = PASS, Kuning = HOLD, Merah = REJECT) -->
              <td v-if="visibleColumns.status" class="py-2.5 px-3 text-center whitespace-nowrap">
                <span :class="[
                  'px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border inline-block tracking-wider',
                  item.status === 'PASS' || item.status === 'OK'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                  item.status === 'HOLD'
                    ? 'bg-amber-100 text-amber-800 border-amber-300' :
                    'bg-red-100 text-red-800 border-red-300'
                ]">
                  {{ item.status }}
                </span>
              </td>

              <!-- Bulan -->
              <td v-if="visibleColumns.bulan" class="py-2.5 px-3 text-zinc-500 whitespace-nowrap">
                {{ getMonthName(item.tanggal) }}
              </td>

              <!-- Aksi Buttons (MINIMALIST ICON BUTTONS) -->
              <td v-if="visibleColumns.aksi" class="py-2.5 px-3 text-center whitespace-nowrap" @click.stop>
                <div class="flex items-center justify-center gap-1">
                  <!-- Single Preview Icon Button -->
                  <button
                    @click="previewSingle(item)"
                    class="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800 transition-colors"
                    title="Pratinjau Label"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>

                  <!-- Edit Icon Button -->
                  <button
                    v-if="!isLockedForUser(item)"
                    @click="openModal(item)"
                    class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                    title="Edit Data"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <span
                    v-else
                    class="p-1.5 inline-flex items-center text-amber-500 cursor-not-allowed"
                    title="🔒 Terkunci: Label telah diapprove oleh Admin di DE Report. Hanya level Admin yang dapat mengedit."
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>

                  <!-- Duplikat Icon Button -->
                  <button
                    @click="duplicateData(item)"
                    class="p-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                    title="Duplikat Data"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>

                  <!-- Hapus Icon Button -->
                  <button
                    v-if="!isLockedForUser(item)"
                    @click="deleteData(item)"
                    class="p-1.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors"
                    title="Hapus Data"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                  <span
                    v-else
                    class="p-1.5 inline-flex items-center text-zinc-300 cursor-not-allowed"
                    title="🔒 Terkunci: Label telah diapprove oleh Admin di DE Report."
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </span>
                </div>
              </td>
            </tr>

            <!-- Latest Entry Bottom Anchor for auto-scroll to newest row -->
            <tr ref="latestRowAnchorRef" id="latest-label-row-anchor" class="h-0 p-0 m-0 border-0 pointer-events-none">
              <td :colspan="activeColumnCount + 1" class="h-0 p-0 m-0 border-0 leading-none"></td>
            </tr>

            <tr v-if="labelStore.paginatedLabels.length === 0">
              <td :colspan="activeColumnCount + 1" class="py-12 text-center text-zinc-400">
                <div class="text-3xl mb-2">🏷️</div>
                <p class="font-bold text-sm text-zinc-800">Tidak ada data label yang ditemukan.</p>
                <p class="text-xs text-zinc-400 mt-1 mb-3">
                  {{ labelStore.searchTerm ? `Tidak ada data yang cocok dengan kata kunci "${labelStore.searchTerm}" pada filter aktif.` : 'Database label saat ini kosong atau filter aktif tidak menemukan kecocokan.' }}
                </p>

                <!-- Saran pindah mesin jika ada match di mesin lain -->
                <div v-if="labelStore.crossMachineMatches && labelStore.crossMachineMatches.length > 0" class="mb-4 inline-flex flex-col items-center bg-blue-50/80 border border-blue-200 rounded-xl p-3 max-w-md">
                  <span class="text-xs font-semibold text-blue-800 mb-2">Ditemukan pada sheet mesin lain:</span>
                  <div class="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      v-for="m in labelStore.crossMachineMatches"
                      :key="m.mesin"
                      @click="selectMachineSheet(m.mesin)"
                      class="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all cursor-pointer shadow-xs flex items-center gap-1"
                    >
                      <span>Mesin {{ m.mesin }}</span>
                      <span class="bg-blue-800 text-blue-100 px-1.5 py-0.2 rounded-full text-[10px]">{{ m.count }} label</span>
                    </button>
                  </div>
                </div>

                <div class="flex items-center justify-center gap-2">
                  <button
                    v-if="labelStore.searchTerm"
                    @click="clearSearchTerm"
                    class="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs transition-all cursor-pointer border border-red-200"
                  >
                    Hapus Pencarian
                  </button>
                  <button
                    v-if="labelStore.filterMesin !== 'ALL' || labelStore.filterStatus !== 'ALL'"
                    @click="selectMachineSheet('ALL')"
                    class="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs transition-all cursor-pointer"
                  >
                    Reset Filter (Tampilkan Semua Mesin)
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer (STICKY / FROZEN DI BAWAH HALAMAN) -->
      <div class="sticky bottom-0 z-10 bg-white/95 backdrop-blur-md p-2.5 sm:p-4 border-t border-zinc-200 shadow-md shadow-zinc-900/5 flex flex-col md:flex-row items-center justify-between gap-2.5 text-xs text-zinc-600">
        <!-- Info Left -->
        <div class="flex items-center flex-wrap justify-between w-full md:w-auto gap-2">
          <div class="flex items-center gap-1.5">
            <span class="text-zinc-500">Hal</span>
            <span class="font-black text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">{{ labelPagination.current }}</span>
            <span class="text-zinc-500">/ <strong class="text-zinc-900">{{ labelPagination.total }}</strong></span>
            <span class="text-zinc-300">•</span>
            <span class="text-zinc-500 font-mono"><strong class="text-red-600">{{ labelStore.filteredLabels.length }}</strong> label</span>
          </div>
          
          <!-- Rows Per Page Selector -->
          <div class="flex items-center gap-1.5 ml-auto md:ml-3">
            <span class="text-[11px] text-zinc-400 font-semibold">Tampil:</span>
            <select
              v-model.number="labelStore.rowsPerPage"
              class="px-2 py-1 text-xs border border-zinc-300 rounded-lg outline-none bg-white font-bold text-zinc-700 cursor-pointer h-7"
            >
              <option :value="10">10</option>
              <option :value="25">25</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
              <option :value="250">250</option>
            </select>
          </div>
        </div>

        <!-- Buttons Center/Right -->
        <div class="flex flex-wrap items-center justify-center gap-1 w-full md:w-auto">
          <!-- First Page -->
          <button
            :disabled="labelPagination.current <= 1"
            @click="labelStore.currentPage = 1"
            class="px-2.5 py-1 rounded-lg border border-zinc-300 font-bold hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-zinc-700 cursor-pointer text-xs"
            title="Halaman Pertama (First)"
          >
            ⏮ First
          </button>

          <!-- Prev Page -->
          <button
            :disabled="labelPagination.current <= 1"
            @click="labelStore.currentPage--"
            class="px-2.5 py-1 rounded-lg border border-zinc-300 font-bold hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-zinc-700 cursor-pointer text-xs"
            title="Halaman Sebelumnya (Prev)"
          >
            ◀ Prev
          </button>

          <!-- Page 1 if start > 1 -->
          <button
            v-if="labelPagination.showFirst"
            @click="labelStore.currentPage = 1"
            class="min-w-[30px] px-2 py-1 rounded-lg border border-zinc-300 font-bold hover:bg-zinc-100 text-zinc-700 cursor-pointer text-xs"
          >
            1
          </button>

          <span v-if="labelPagination.hasFirstEllipsis" class="px-1 text-zinc-400 font-bold">...</span>

          <!-- Direct Page Numbers (±5 range) -->
          <button
            v-for="p in labelPagination.pages"
            :key="p"
            @click="labelStore.currentPage = p"
            :class="[
              'min-w-[30px] px-2 py-1 rounded-lg font-black transition-all cursor-pointer text-xs',
              p === labelPagination.current
                ? 'bg-red-600 text-white shadow-xs'
                : 'border border-zinc-300 text-zinc-700 hover:bg-zinc-100'
            ]"
          >
            {{ p }}
          </button>

          <span v-if="labelPagination.hasLastEllipsis" class="px-1 text-zinc-400 font-bold">...</span>

          <!-- Last Page if end < total -->
          <button
            v-if="labelPagination.showLast"
            @click="labelStore.currentPage = labelPagination.total"
            class="min-w-[30px] px-2 py-1 rounded-lg border border-zinc-300 font-bold hover:bg-zinc-100 text-zinc-700 cursor-pointer text-xs"
          >
            {{ labelPagination.total }}
          </button>

          <!-- Next Page -->
          <button
            :disabled="labelPagination.current >= labelPagination.total"
            @click="labelStore.currentPage++"
            class="px-2.5 py-1 rounded-lg border border-zinc-300 font-bold hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-zinc-700 cursor-pointer text-xs"
            title="Halaman Selanjutnya (Next)"
          >
            Next ▶
          </button>

          <!-- Last Page -->
          <button
            :disabled="labelPagination.current >= labelPagination.total"
            @click="labelStore.currentPage = labelPagination.total"
            class="px-2.5 py-1 rounded-lg border border-zinc-300 font-bold hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-zinc-700 cursor-pointer text-xs"
            title="Halaman Terakhir (Last)"
          >
            Last ⏭
          </button>

          <!-- Jump to Page Input -->
          <div class="flex items-center gap-1 ml-2 pl-2 border-l border-zinc-300">
            <span class="text-[11px] text-zinc-500 font-semibold whitespace-nowrap">Lompat:</span>
            <input
              type="number"
              min="1"
              :max="labelPagination.total"
              v-model="jumpPageInput"
              @keyup.enter="jumpToPage"
              placeholder="Hal..."
              class="w-14 px-2 py-1 text-xs border border-zinc-300 rounded-lg outline-none text-center font-bold text-zinc-800 focus:border-red-500"
            />
            <button
              @click="jumpToPage"
              class="px-2 py-1 bg-zinc-800 hover:bg-zinc-900 text-white rounded-lg font-bold text-xs cursor-pointer"
            >
              Go
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════ MODE 2: PARENT-CHILD HIERARCHY TREE VIEW (STABLE & ALIGNED 4-LEVEL) ══════ -->
    <div v-else-if="viewMode === 'hierarchy'" class="space-y-4 animate-fade-in">
      <!-- Empty State -->
      <div v-if="hierarchyTree.length === 0" class="bg-white p-10 rounded-2xl border border-zinc-200 text-center text-zinc-400">
        <div class="text-3xl mb-2">📦</div>
        <p class="font-bold text-sm text-zinc-800">Tidak ada data label yang sesuai filter</p>
        <p class="text-xs text-zinc-400 mt-1 mb-4">Database label saat ini kosong atau filter aktif tidak menemukan kecocokan.</p>
        <div class="flex items-center justify-center gap-2">
          <button
            v-if="labelStore.filterMesin !== 'ALL' || labelStore.searchTerm || labelStore.filterStatus !== 'ALL'"
            @click="selectMachineSheet('ALL')"
            class="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs transition-all cursor-pointer"
          >
            Reset Filter (Tampilkan Semua Mesin)
          </button>
        </div>
      </div>

      <!-- Hierarchy Date Pagination Bar (Top) -->
      <div v-if="allHierarchyDates.length > 0" class="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 bg-white p-2.5 sm:p-3 rounded-2xl border border-zinc-200 shadow-2xs">
        <div class="flex items-center gap-1.5 sm:gap-2 text-xs text-zinc-600">
          <span class="font-bold text-zinc-800">📅 <span class="hidden sm:inline">Tanggal:</span></span>
          <span class="hidden sm:inline">Menampilkan <strong>{{ hierarchyTree.length }}</strong> dari total <strong>{{ allHierarchyDates.length }}</strong> tanggal</span>
          <span class="hidden sm:inline text-zinc-300">•</span>
          <span>Halaman <strong>{{ hierarchyPage }}</strong>/<strong>{{ totalHierarchyPages }}</strong> <span class="text-zinc-400 font-normal">({{ allHierarchyDates.length }} tgl)</span></span>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <!-- Pilihan jumlah tanggal per halaman -->
          <div class="flex items-center gap-1 text-xs text-zinc-500">
            <span class="text-[11px] hidden sm:inline">Tampil:</span>
            <select
              v-model="hierarchyDatesPerPage"
              @change="hierarchyPage = 1"
              class="px-2 py-1 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-bold text-zinc-800 outline-none"
            >
              <option :value="5">5 Tgl</option>
              <option :value="7">7 Tgl (1 Mgg)</option>
              <option :value="14">14 Tgl (2 Mgg)</option>
              <option :value="30">30 Tgl (1 Bln)</option>
            </select>
          </div>

          <div class="flex items-center gap-1">
            <!-- Tombol Prev / Next -->
            <button
              type="button"
              :disabled="hierarchyPage <= 1"
              @click="hierarchyPage--"
              class="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-zinc-700 flex items-center gap-1 cursor-pointer transition-all"
            >
              <span>◀</span> <span class="hidden sm:inline">Sebelumnya</span>
            </button>
            <span class="px-2 py-1 rounded-lg bg-zinc-900 text-white font-mono font-bold text-xs">
              {{ hierarchyPage }}/{{ totalHierarchyPages }}
            </span>
            <button
              type="button"
              :disabled="hierarchyPage >= totalHierarchyPages"
              @click="hierarchyPage++"
              class="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-zinc-700 flex items-center gap-1 cursor-pointer transition-all"
            >
              <span class="hidden sm:inline">Berikutnya</span> <span>▶</span>
            </button>
          </div>
        </div>
      </div>

      <!-- LEVEL 1: TANGGAL NODES (Executive Dark Minimalist) -->
      <div
        v-for="dateNode in hierarchyTree"
        :key="dateNode.date"
        class="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden transition-all mb-3.5"
      >
        <!-- Tanggal Header (Level 1 Master Parent: Executive Deep Dark) -->
        <div
          @click="toggleDateExpand(dateNode.date)"
          class="relative px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-900 hover:from-zinc-900 hover:to-zinc-850 cursor-pointer flex items-center justify-between text-white select-none transition-all duration-150 border-b border-zinc-800 gap-2 shadow-xs group/date"
          title="Klik untuk buka/tutup seluruh shift pada tanggal ini"
        >
          <!-- Level 1 Left Accent Indicator (Red) -->
          <div class="absolute left-0 inset-y-0 w-1.25 bg-red-600 rounded-r shadow-xs"></div>

          <div class="flex items-center gap-1.5 sm:gap-2.5 min-w-0 pl-1.5">
            <!-- Circular Checkbox Level 1 (Tanggal) -->
            <button
              type="button"
              @click.stop="toggleSelectDate(dateNode)"
              class="w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer select-none"
              :class="[
                isDateAllSelected(dateNode) ? 'bg-red-600 border-red-600 text-white shadow-2xs' :
                isDateSomeSelected(dateNode) ? 'bg-red-500 border-red-400 text-white' :
                'border-zinc-500 bg-zinc-800 hover:border-red-400'
              ]"
              :title="isDateAllSelected(dateNode) ? 'Batalkan pilihan tanggal ini' : 'Pilih seluruh label tanggal ini'"
            >
              <svg v-if="isDateAllSelected(dateNode)" class="w-2.5 h-2.5 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span v-else-if="isDateSomeSelected(dateNode)" class="w-1.5 h-1.5 rounded-full bg-white"></span>
            </button>

            <!-- Animated Chevron Button Level 1 -->
            <span class="w-5 h-5 rounded-md bg-zinc-800/90 text-white flex items-center justify-center shrink-0 border border-zinc-700/80 shadow-2xs group-hover/date:border-zinc-500 transition-colors">
              <svg
                class="w-2.5 h-2.5 transition-transform duration-200 transform"
                :class="isDateExpanded(dateNode.date) ? 'rotate-90 text-red-400' : 'rotate-0 text-zinc-300'"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </span>
            <span class="text-xs sm:text-sm font-black tracking-tight text-white truncate">
              📅 {{ dateNode.displayDate }}
            </span>
            <span class="text-[10px] sm:text-[11px] font-mono text-zinc-400 hidden sm:inline">({{ dateNode.date }})</span>
          </div>

          <!-- Badges Summary per Tanggal (Minimalis & Ringkas) -->
          <div class="flex items-center gap-1.5 sm:gap-2 text-xs whitespace-nowrap shrink-0">
            <span class="text-[11px] text-zinc-400 font-semibold hidden md:inline">
              {{ dateNode.totalShifts }} Shift • {{ dateNode.totalLots }} Lot
            </span>
            <span class="px-1.5 sm:px-2 py-0.5 rounded text-[10.5px] sm:text-[11px] font-bold bg-zinc-800 text-zinc-200 border border-zinc-700 font-mono shadow-2xs" title="Total Roll Terpotong">
              {{ dateNode.totalRolls }} <span class="hidden sm:inline">Roll</span><span class="sm:hidden">R</span>
            </span>
            <span class="px-2 sm:px-2.5 py-0.5 rounded text-[10.5px] sm:text-[11px] font-black bg-red-600 text-white font-mono shadow-2xs" title="Total Netto Bersih">
              {{ dateNode.totalNetto }} kg
            </span>
            <span v-if="dateNode.totalWaste > 0" class="px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-[10.5px] font-bold bg-rose-900/80 text-rose-200 border border-rose-700 font-mono hidden sm:inline" title="Total Waste">
              Waste: {{ dateNode.totalWaste }} kg
            </span>
            <div v-if="dateNode.passCount || dateNode.holdCount || dateNode.rejectCount" class="hidden md:flex items-center gap-1 text-[10px] font-bold ml-1">
              <span v-if="dateNode.passCount" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-900/80 text-emerald-200 border border-emerald-700" title="Roll PASS"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>{{ dateNode.passCount }}</span>
              <span v-if="dateNode.holdCount" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-900/80 text-amber-200 border border-amber-700" title="Roll HOLD"><span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>{{ dateNode.holdCount }}</span>
              <span v-if="dateNode.rejectCount" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-900/80 text-rose-200 border border-rose-700" title="Roll REJECT"><span class="w-1.5 h-1.5 rounded-full bg-rose-400"></span>{{ dateNode.rejectCount }}</span>
            </div>
          </div>
        </div>

        <!-- Tanggal Content (LEVEL 2: OPERATOR / SHIFT LIST) with Smooth Transition -->
        <Transition
          @before-enter="onBeforeEnter"
          @enter="onEnter"
          @after-enter="onAfterEnter"
          @before-leave="onBeforeLeave"
          @leave="onLeave"
          @after-leave="onAfterLeave"
        >
          <div v-if="isDateExpanded(dateNode.date)" class="p-1.5 sm:p-3 space-y-2 sm:space-y-2.5 bg-white">
            <div
              v-for="shiftNode in dateNode.shifts"
              :key="shiftNode.uniqueKey"
              class="ml-1 sm:ml-4 pl-1.5 sm:pl-3 border-l sm:border-l-2 border-slate-300"
            >
              <!-- Shift Header (Level 2 Sub-Parent - Cool Slate / Indigo Minimalist) -->
              <div
                @click="toggleShiftExpand(shiftNode.uniqueKey)"
                @contextmenu.prevent="openShiftModal(shiftNode)"
                class="relative px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-slate-100/95 via-slate-50 to-slate-100/60 hover:from-slate-200/80 hover:to-slate-100/90 border border-slate-200/80 rounded-xl cursor-pointer flex items-center justify-between select-none transition-all duration-150 shadow-2xs gap-2 group/shift"
                title="Klik untuk buka/tutup lot di shift ini, atau Klik Kanan untuk Edit Shift & Waste"
              >
                <!-- Level 2 Left Accent Indicator (Blue) -->
                <div class="absolute left-0 inset-y-0 w-1 bg-blue-600 rounded-r shadow-2xs"></div>

                <div class="flex items-center gap-1.5 sm:gap-2 min-w-0 pl-1">
                  <!-- Circular Checkbox Level 2 (Shift) -->
                  <button
                    type="button"
                    @click.stop="toggleSelectShift(shiftNode)"
                    class="w-3.5 h-3.5 rounded-full border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer select-none"
                    :class="[
                      isShiftAllSelected(shiftNode) ? 'bg-red-600 border-red-600 text-white shadow-2xs' :
                      isShiftSomeSelected(shiftNode) ? 'bg-red-50 border-red-500 text-red-600' :
                      'border-zinc-300 bg-white hover:border-red-500'
                    ]"
                    :title="isShiftAllSelected(shiftNode) ? 'Batalkan pilihan shift ini' : 'Pilih seluruh roll di shift ini'"
                  >
                    <svg v-if="isShiftAllSelected(shiftNode)" class="w-2 h-2 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span v-else-if="isShiftSomeSelected(shiftNode)" class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                  </button>

                  <!-- Animated Chevron Button Level 2 -->
                  <span class="w-4 h-4 rounded bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover/shift:bg-slate-800 transition-colors">
                    <svg
                      class="w-2 h-2 transition-transform duration-200 transform"
                      :class="isShiftExpanded(shiftNode.uniqueKey) ? 'rotate-90 text-blue-300' : 'rotate-0 text-slate-300'"
                      viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </span>

                  <!-- Machine & Shift Badge & Operator -->
                  <span
                    v-if="shiftNode.machine"
                    class="px-1.5 sm:px-2 py-0.5 rounded text-[9.5px] sm:text-[10px] font-black tracking-wide uppercase border shrink-0 shadow-2xs"
                    :class="[
                      shiftNode.machine === 'REWIND' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                      shiftNode.machine === 'CASTING' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                      shiftNode.machine === 'METALIZE' ? 'bg-sky-100 text-sky-800 border-sky-300' :
                      'bg-zinc-200/80 text-zinc-800 border-zinc-300'
                    ]"
                  >
                    {{ shiftNode.machine }}
                  </span>
                  <span class="px-1.5 sm:px-2 py-0.5 rounded text-[9.5px] sm:text-[10px] font-black bg-blue-600 text-white tracking-wide uppercase border border-blue-600 shrink-0 shadow-2xs">
                    Shift {{ shiftNode.shiftNum }}
                  </span>
                  <span class="text-xs font-bold sm:font-black text-zinc-900 tracking-tight flex items-center gap-1 truncate">
                    <span class="text-slate-500 hidden sm:inline">👤</span> <span class="truncate">{{ shiftNode.operator }}</span>
                  </span>
                </div>

              <!-- Shift Right Badges & Edit Button -->
              <div class="flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-[11px] whitespace-nowrap shrink-0">
                <span class="text-zinc-400 font-semibold hidden md:inline">{{ shiftNode.totalLots }} Lot</span>
                <span class="px-1.5 sm:px-2 py-0.5 rounded bg-white text-zinc-700 font-bold border border-zinc-200 font-mono shadow-2xs">
                  {{ shiftNode.totalRolls }} <span class="hidden sm:inline">Roll</span><span class="sm:hidden">R</span>
                </span>
                <span class="px-1.5 sm:px-2 py-0.5 rounded bg-zinc-800 text-white font-mono font-bold">
                  {{ shiftNode.totalNetto }} kg
                </span>

                <!-- Estimasi Trim Akumulasi Badge (if trim exists) -->
                <span
                  v-if="shiftNode.totalShiftTrimKg > 0"
                  class="px-1.5 sm:px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-300/80 font-mono font-bold text-[10px] hidden lg:inline"
                  :title="`Estimasi Trim Akumulasi Seluruh Lot: ${shiftNode.totalShiftTrimKg} kg (${shiftNode.totalShiftTrimMm} mm)`"
                >
                  ✂️ Trim: {{ shiftNode.totalShiftTrimKg }} kg
                </span>

                <!-- Waste Shift Badge (if set) -->
                <span
                  v-if="shiftNode.shiftWaste > 0"
                  class="px-1.5 sm:px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono font-bold text-[10px] hidden sm:inline"
                  :title="shiftNode.shiftWasteNote || `Waste Shift: ${shiftNode.shiftWaste} kg`"
                >
                  🗑️ {{ shiftNode.shiftWaste }} kg<span v-if="shiftNode.shiftWasteDetails && shiftNode.shiftWasteDetails.length > 1" class="text-[9px] opacity-75 font-sans ml-0.5">({{ shiftNode.shiftWasteDetails.length }})</span>
                </span>

                <!-- QC Status Badges -->
                <div class="hidden xl:flex items-center gap-1 text-[9.5px] font-mono shrink-0">
                  <span v-if="shiftNode.passCount > 0" class="px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold" title="Roll QC Pass">
                    {{ shiftNode.passCount }}P
                  </span>
                  <span v-if="shiftNode.holdCount > 0" class="px-1 py-0.2 rounded bg-amber-100 text-amber-800 font-bold" title="Roll QC Hold">
                    {{ shiftNode.holdCount }}H
                  </span>
                  <span v-if="shiftNode.rejectCount > 0" class="px-1 py-0.2 rounded bg-rose-100 text-rose-800 font-bold" title="Roll QC Reject">
                    {{ shiftNode.rejectCount }}R
                  </span>
                </div>

                <!-- Edit Shift Button (Ghost Style) -->
                <button
                  @click.stop="openShiftModal(shiftNode)"
                  class="p-1 sm:px-2 sm:py-0.5 rounded text-[10px] font-bold bg-white hover:bg-slate-200 border border-slate-300 text-slate-700 transition-all flex items-center gap-1 shrink-0 ml-0.5 shadow-2xs cursor-pointer"
                  title="Edit Data Shift & Input Waste Operator"
                >
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  <span class="hidden sm:inline">Edit Shift</span>
                </button>
              </div>
            </div>

            <!-- Shift Content (LEVEL 3: NO LOT INDUK LIST) with Smooth Transition -->
            <Transition
              @before-enter="onBeforeEnter"
              @enter="onEnter"
              @after-enter="onAfterEnter"
              @before-leave="onBeforeLeave"
              @leave="onLeave"
              @after-leave="onAfterLeave"
            >
              <div v-if="isShiftExpanded(shiftNode.uniqueKey)" class="mt-2 space-y-2">
                <div
                  v-for="lotNode in shiftNode.lots"
                  :key="lotNode.uniqueKey"
                  class="ml-1 sm:ml-5 pl-1.5 sm:pl-3 border-l sm:border-l-2 border-zinc-300"
                >
                  <!-- Lot Header (Level 3 Sub-Parent - Warm Amber / Stone Minimalist) -->
                  <div
                    @click="toggleLotExpand(lotNode.uniqueKey)"
                    @contextmenu.prevent="openParentLotModal(lotNode)"
                    class="relative px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-amber-50/50 via-stone-50/60 to-white hover:from-amber-100/50 hover:to-amber-50/40 border border-amber-200/70 rounded-xl cursor-pointer select-none transition-all duration-150 shadow-2xs group/lot"
                    title="Klik untuk buka/tutup roll, atau Klik Kanan untuk Edit Data Parent Lot"
                  >
                    <!-- Level 3 Left Accent Indicator (Amber) -->
                    <div class="absolute left-0 inset-y-0 w-0.75 bg-amber-500 rounded-r shadow-2xs"></div>

                    <!-- Main Header Row -->
                    <div class="flex items-center justify-between gap-2 pl-1">
                      <div class="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        <!-- Circular Checkbox Level 3 (Lot) -->
                        <button
                          type="button"
                          @click.stop="toggleSelectLot(lotNode)"
                          class="w-3.5 h-3.5 rounded-full border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer select-none"
                          :class="[
                            isLotAllSelected(lotNode) ? 'bg-red-600 border-red-600 text-white shadow-2xs' :
                            isLotSomeSelected(lotNode) ? 'bg-red-50 border-red-500 text-red-600' :
                            'border-zinc-300 bg-white hover:border-red-500'
                          ]"
                          :title="isLotAllSelected(lotNode) ? 'Batalkan pilihan lot ini' : 'Pilih seluruh roll di lot ini'"
                        >
                          <svg v-if="isLotAllSelected(lotNode)" class="w-2 h-2 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                          <span v-else-if="isLotSomeSelected(lotNode)" class="w-1 h-1 rounded-full bg-red-600"></span>
                        </button>

                        <!-- Animated Chevron Button Level 3 -->
                        <span class="w-4 h-4 rounded bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover/lot:bg-amber-700 transition-colors">
                          <svg
                            class="w-2 h-2 transition-transform duration-200 transform"
                            :class="isLotExpanded(lotNode.uniqueKey) ? 'rotate-90 text-white' : 'rotate-0 text-amber-100'"
                            viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"
                          >
                            <polyline points="9 18 15 12 9 6"></polyline>
                          </svg>
                        </span>

                        <!-- Stacked No Lot & SPK (Dengan Dukungan Multi-Parent Joint Estetik) -->
                        <div class="flex flex-col min-w-0 justify-center">
                          <!-- Single Parent Normal -->
                          <div v-if="getLotParentRolls(lotNode).length <= 1" class="flex items-center gap-1.5 min-w-0">
                            <span class="text-xs font-black text-zinc-900 font-mono tracking-wide uppercase truncate" :title="`No. Lot Induk: ${lotNode.lot}`">
                              🏷️ {{ lotNode.lot }}
                            </span>
                            <span
                              v-if="lotNode.totalSessions > 1 && lotNode.sessionPart"
                              class="px-1.5 py-0.2 rounded bg-amber-600 text-white text-[9px] font-black font-sans uppercase tracking-wider shrink-0 shadow-2xs"
                              :title="`No. Lot Induk kembar di shift ini — Sesi Pengerjaan ke-${lotNode.sessionPart} dari ${lotNode.totalSessions}`"
                            >
                              Sesi {{ lotNode.sessionPart }}
                            </span>
                          </div>

                          <!-- Multi-Parent Joint (Parent Utama + Sambungan) -->
                          <div v-else class="flex items-center gap-1.5 flex-wrap min-w-0 py-0.5">
                            <div
                              v-for="(p, pIdx) in getLotParentRolls(lotNode)"
                              :key="pIdx"
                              class="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg border text-[10.5px] sm:text-[11px] font-mono transition-all shadow-2xs select-none"
                              :class="[
                                p.isPrimary
                                  ? 'bg-amber-100/90 border-amber-300 text-amber-950 font-black ring-1 ring-amber-400/40'
                                  : 'bg-indigo-50/90 border-indigo-200 text-indigo-900 font-bold'
                              ]"
                              :title="p.isPrimary ? `👑 Parent Utama (Jumbo Awal): ${p.lotNo}` : `🔗 Roll Sambungan #${pIdx}: ${p.lotNo}`"
                            >
                              <span class="text-[10px]">{{ p.isPrimary ? '👑' : '🔗' }}</span>
                              <span
                                class="text-[8.5px] font-black uppercase px-1 py-0.2 rounded"
                                :class="p.isPrimary ? 'bg-amber-600 text-white shadow-2xs' : 'bg-indigo-200/90 text-indigo-800'"
                              >
                                {{ p.isPrimary ? 'UTAMA' : `JOIN #${pIdx}` }}
                              </span>
                              <span class="font-black tracking-wide">{{ p.lotNo }}</span>
                              <span v-if="p.meter || p.berat" class="text-[9px] opacity-75 font-sans font-semibold border-l pl-1 border-current/20 hidden md:inline">
                                {{ [p.meter ? `${p.meter}M` : '', p.berat ? `${p.berat}kg` : ''].filter(Boolean).join(' • ') }}
                              </span>
                            </div>
                            <span class="text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200/60 hidden lg:inline">
                              {{ getLotParentRolls(lotNode).length }} Joint
                            </span>
                          </div>

                          <span class="text-[10px] font-mono text-zinc-500 font-semibold tracking-tight leading-none mt-0.5" :title="`SPK: ${lotNode.spk}`">
                            SPK: <strong class="text-zinc-700 font-bold">{{ lotNode.spk }}</strong>
                          </span>
                        </div>

                      <!-- Subtitle Dimensi Induk & Inline Edit Width & Length (Desktop & Tablet) -->
                      <div class="hidden sm:flex items-center gap-1.5 text-[11px] font-mono" @click.stop>
                        <span class="text-zinc-400 font-bold">•</span>
                        <span class="font-bold text-zinc-600">
                          {{ [lotNode.jenis, lotNode.kode, `${lotNode.thickness}MC`].filter(Boolean).join(' ') }} ×
                        </span>

                        <!-- Inline Edit Width Input / Badge -->
                        <div v-if="editingParentLotKey === lotNode.uniqueKey && editingParentField === 'width'" class="inline-flex items-center gap-1" @click.stop>
                          <input
                            v-model="inlineParentWidthVal"
                            type="number"
                            step="any"
                            min="100"
                            max="5000"
                            @click.stop
                            @keydown.stop
                            @keyup.enter.stop="saveInlineParentWidth(lotNode)"
                            @keyup.esc.stop="cancelInlineParentEdit"
                            @blur="saveInlineParentWidth(lotNode)"
                            v-focus
                            class="w-16 px-1.5 py-0.5 text-xs font-black font-mono border-2 border-indigo-600 rounded bg-white text-indigo-950 outline-none shadow-xs text-center"
                            placeholder="Width"
                          />
                          <span class="text-[10px] font-bold text-indigo-600">MM</span>
                        </div>
                        <div
                          v-else
                          @click.stop="startInlineEditWidth(lotNode)"
                          :class="[
                            'px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer transition-all hover:scale-105 select-none relative group',
                            getParentWidthStatus(lotNode).bgClass || 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200'
                          ]"
                          :title="getParentWidthStatus(lotNode).tooltip"
                        >
                          <span :class="getParentWidthStatus(lotNode).textClass">
                            {{ lotNode.parentWidth }} MM
                          </span>
                          <span class="text-[9px] opacity-60 ml-0.5">✏️</span>

                          <!-- Floating Tooltip Box on Hover for Width -->
                          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 w-56 p-2 bg-zinc-950/95 text-white text-[10px] rounded-lg shadow-xl pointer-events-none text-left leading-relaxed">
                            <div class="font-bold text-amber-300 pb-0.5 border-b border-zinc-700">📏 Evaluasi Lebar Parent</div>
                            <div class="mt-1">{{ getParentWidthStatus(lotNode).tooltip }}</div>
                            <div class="mt-1 text-[9px] text-zinc-400">Klik untuk langsung edit lebar parent.</div>
                          </div>
                        </div>

                        <!-- Equal separator for Length -->
                        <span class="font-bold text-zinc-600">=</span>

                        <!-- Inline Edit Length Input / Badge -->
                        <div v-if="editingParentLotKey === lotNode.uniqueKey && editingParentField === 'length'" class="inline-flex items-center gap-1" @click.stop>
                          <input
                            v-model="inlineParentLengthVal"
                            type="number"
                            step="any"
                            min="10"
                            max="100000"
                            @click.stop
                            @keydown.stop
                            @keyup.enter.stop="saveInlineParentLength(lotNode)"
                            @keyup.esc.stop="cancelInlineParentEdit"
                            @blur="saveInlineParentLength(lotNode)"
                            v-focus
                            class="w-20 px-1.5 py-0.5 text-xs font-black font-mono border-2 border-indigo-600 rounded bg-white text-indigo-950 outline-none shadow-xs text-center"
                            placeholder="Length"
                          />
                          <span class="text-[10px] font-bold text-indigo-600">M</span>
                        </div>
                        <div
                          v-else
                          @click.stop="startInlineEditLength(lotNode)"
                          :class="[
                            'px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer transition-all hover:scale-105 select-none relative group',
                            getParentLengthStatus(lotNode).bgClass || 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200'
                          ]"
                          :title="getParentLengthStatus(lotNode).tooltip"
                        >
                          <span :class="getParentLengthStatus(lotNode).textClass">
                            {{ lotNode.parentMeter }} M
                          </span>
                          <span class="text-[9px] opacity-60 ml-0.5">✏️</span>

                          <!-- Floating Tooltip Box on Hover for Length -->
                          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 w-56 p-2 bg-zinc-950/95 text-white text-[10px] rounded-lg shadow-xl pointer-events-none text-left leading-relaxed">
                            <div class="font-bold text-cyan-300 pb-0.5 border-b border-zinc-700">📏 Evaluasi Panjang Parent</div>
                            <div class="mt-1">{{ getParentLengthStatus(lotNode).tooltip }}</div>
                            <div class="mt-1 text-[9px] text-zinc-400">Klik untuk langsung edit panjang parent.</div>
                          </div>
                        </div>
                      </div>

                      <!-- Subtitle Berat Teori / Input Manual Parent (Desktop only) -->
                      <div class="hidden lg:flex items-center gap-1.5 text-[11px] font-mono" @click.stop>
                        <span class="text-zinc-400 font-bold">•</span>
                        <div v-if="editingParentLotKey === lotNode.uniqueKey && editingParentField === 'berat'" class="inline-flex items-center gap-1" @click.stop>
                          <input
                            v-model="inlineParentBeratVal"
                            type="number"
                            step="0.1"
                            @click.stop
                            @keydown.stop
                            @keyup.enter.stop="saveInlineParentBerat(lotNode)"
                            @keyup.esc.stop="cancelInlineParentEdit"
                            @blur="saveInlineParentBerat(lotNode)"
                            v-focus
                            class="w-18 px-1.5 py-0.5 text-xs font-black font-mono border-2 border-indigo-600 rounded bg-white text-indigo-950 outline-none shadow-xs text-center"
                            :placeholder="`Teori: ${lotNode.parentBeratTeori || 0}`"
                          />
                          <span class="text-[10px] font-bold text-indigo-600">kg</span>
                        </div>
                        <div
                          v-else
                          @click.stop="startInlineEditBerat(lotNode)"
                          :class="[
                            'px-1.5 py-0.5 rounded text-[10.5px] font-mono cursor-pointer transition-all hover:scale-105 select-none relative group',
                            getParentBeratStatus(lotNode).bgClass
                          ]"
                          :title="getParentBeratStatus(lotNode).tooltip"
                        >
                          <span :class="getParentBeratStatus(lotNode).textClass">
                            {{ getParentBeratStatus(lotNode).weight }} kg
                            <span class="text-[9px] font-sans opacity-70">({{ getParentBeratStatus(lotNode).isManual ? 'Aktual' : 'Teori' }})</span>
                          </span>
                          <span class="text-[9px] opacity-60 ml-0.5">✏️</span>

                          <!-- Floating Tooltip Box on Hover for Weight -->
                          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 w-60 p-2 bg-zinc-950/95 text-white text-[10px] rounded-lg shadow-xl pointer-events-none text-left leading-relaxed">
                            <div class="font-bold text-emerald-300 pb-0.5 border-b border-zinc-700">⚖️ Evaluasi Berat Parent Roll</div>
                            <div class="mt-1">{{ getParentBeratStatus(lotNode).tooltip }}</div>
                            <div class="mt-1 text-[9px] text-zinc-400">Klik untuk input berat aktual (kosongkan untuk kembali ke teori rumus).</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Lot Right Badges & Edit Button -->
                    <div class="flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-[11px] whitespace-nowrap shrink-0">
                      <!-- Total Netto Child Badge -->
                      <span class="px-1.5 sm:px-2 py-0.5 rounded bg-zinc-800 text-white font-mono font-bold text-[10px] sm:text-[10.5px]" title="Total Netto Aktual Anak/Child">
                        {{ lotNode.totalNetto }} kg
                      </span>

                      <!-- Sisa Jumbo Badge (if any) -->
                      <span
                        v-if="lotNode.parentSisaKg > 0"
                        class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 font-mono font-bold text-[9.5px] hidden sm:inline"
                        :title="`Sisa Jumbo: ${lotNode.parentSisaMeter} Meter (${lotNode.parentSisaKg} kg)`"
                      >
                        Sisa: {{ lotNode.parentSisaKg }} kg
                      </span>

                      <!-- Selisih Berat & Toleransi Badge -->
                      <span
                        v-if="lotNode.diffNetto !== null"
                        :class="[
                          'px-1 sm:px-1.5 py-0.5 rounded text-[9.5px] sm:text-[10px] font-mono font-black border',
                          lotNode.diffStatus === 'OK' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          lotNode.diffStatus === 'WARNING' ? 'bg-amber-50 text-amber-700 border-amber-300' :
                          'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                        ]"
                        :title="`Selisih: ${lotNode.diffNetto >= 0 ? '+' : ''}${lotNode.diffNetto} kg (${lotNode.diffPercent}%)`"
                      >
                        {{ lotNode.diffNetto >= 0 ? '+' : '' }}{{ lotNode.diffNetto }}k
                        <span class="opacity-75 hidden md:inline">({{ lotNode.diffPercent }}%)</span>
                      </span>

                      <span class="px-1.5 py-0.5 rounded bg-white text-zinc-600 font-bold text-[10px] sm:text-[10.5px] border border-zinc-200 font-mono">
                        {{ lotNode.totalItems }} <span class="hidden sm:inline">Roll</span><span class="sm:hidden">R</span>
                      </span>

                      <!-- Edit Parent Lot Button -->
                      <button
                        @click.stop="openParentLotModal(lotNode)"
                        class="p-1 sm:px-2 sm:py-0.5 rounded text-[10px] font-bold bg-white hover:bg-stone-200 border border-stone-300 text-zinc-700 transition-all flex items-center gap-1 shrink-0 shadow-2xs cursor-pointer"
                        title="Edit Data Parent Lot"
                      >
                        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        <span class="hidden sm:inline">Edit Lot</span>
                      </button>
                    </div>
                  </div>

                  <!-- Sub-Row for Mobile: SPK, Dimensi, Sisa (Clean, uncrowded) -->
                  <div class="sm:hidden flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 pt-1 border-t border-stone-200/60 text-[10px] text-zinc-500 font-mono" @click.stop>
                    <span v-if="lotNode.spk">SPK: <strong class="text-zinc-700">{{ lotNode.spk }}</strong></span>
                    <span v-if="lotNode.thickness">
                      • {{ lotNode.thickness }}µ
                    </span>

                    <!-- Mobile Inline Width -->
                    <div v-if="editingParentLotKey === lotNode.uniqueKey && editingParentField === 'width'" class="inline-flex items-center gap-1" @click.stop>
                      <input
                        v-model="inlineParentWidthVal"
                        type="number"
                        step="any"
                        @click.stop
                        @keydown.stop
                        @keyup.enter.stop="saveInlineParentWidth(lotNode)"
                        @keyup.esc.stop="cancelInlineParentEdit"
                        @blur="saveInlineParentWidth(lotNode)"
                        v-focus
                        class="w-14 px-1 py-0.2 text-[10px] font-black border border-indigo-600 rounded bg-white text-indigo-950 outline-none text-center"
                      />
                      <span class="text-[9px] font-bold text-indigo-600">mm</span>
                    </div>
                    <span
                      v-else
                      @click.stop="startInlineEditWidth(lotNode)"
                      :class="[
                        'px-1 py-0.2 rounded cursor-pointer border inline-flex items-center gap-0.5',
                        getParentWidthStatus(lotNode).bgClass || 'bg-zinc-100 text-zinc-700 border-zinc-200'
                      ]"
                      :title="getParentWidthStatus(lotNode).tooltip"
                    >
                      <span :class="getParentWidthStatus(lotNode).textClass">{{ lotNode.parentWidth }}mm</span>
                      <span class="text-[8px] opacity-60">✏️</span>
                    </span>

                    <span>=</span>

                    <!-- Mobile Inline Length -->
                    <div v-if="editingParentLotKey === lotNode.uniqueKey && editingParentField === 'length'" class="inline-flex items-center gap-1" @click.stop>
                      <input
                        v-model="inlineParentLengthVal"
                        type="number"
                        step="any"
                        @click.stop
                        @keydown.stop
                        @keyup.enter.stop="saveInlineParentLength(lotNode)"
                        @keyup.esc.stop="cancelInlineParentEdit"
                        @blur="saveInlineParentLength(lotNode)"
                        v-focus
                        class="w-16 px-1 py-0.2 text-[10px] font-black border border-indigo-600 rounded bg-white text-indigo-950 outline-none text-center"
                      />
                      <span class="text-[9px] font-bold text-indigo-600">M</span>
                    </div>
                    <span
                      v-else
                      @click.stop="startInlineEditLength(lotNode)"
                      :class="[
                        'px-1 py-0.2 rounded cursor-pointer border inline-flex items-center gap-0.5',
                        getParentLengthStatus(lotNode).bgClass || 'bg-zinc-100 text-zinc-700 border-zinc-200'
                      ]"
                      :title="getParentLengthStatus(lotNode).tooltip"
                    >
                      <span :class="getParentLengthStatus(lotNode).textClass">{{ lotNode.parentMeter }}M</span>
                      <span class="text-[8px] opacity-60">✏️</span>
                    </span>

                    <!-- Mobile Inline Weight -->
                    <div v-if="editingParentLotKey === lotNode.uniqueKey && editingParentField === 'berat'" class="inline-flex items-center gap-1" @click.stop>
                      <input
                        v-model="inlineParentBeratVal"
                        type="number"
                        step="0.1"
                        @click.stop
                        @keydown.stop
                        @keyup.enter.stop="saveInlineParentBerat(lotNode)"
                        @keyup.esc.stop="cancelInlineParentEdit"
                        @blur="saveInlineParentBerat(lotNode)"
                        v-focus
                        class="w-14 px-1 py-0.2 text-[10px] font-black border border-indigo-600 rounded bg-white text-indigo-950 outline-none text-center"
                      />
                      <span class="text-[9px] font-bold text-indigo-600">kg</span>
                    </div>
                    <span
                      v-else
                      @click.stop="startInlineEditBerat(lotNode)"
                      :class="[
                        'px-1 py-0.2 rounded cursor-pointer border inline-flex items-center gap-0.5',
                        getParentBeratStatus(lotNode).bgClass
                      ]"
                      :title="getParentBeratStatus(lotNode).tooltip"
                    >
                      <span :class="getParentBeratStatus(lotNode).textClass">{{ getParentBeratStatus(lotNode).weight }}kg ({{ getParentBeratStatus(lotNode).isManual ? 'Aktual' : 'Teori' }})</span>
                      <span class="text-[8px] opacity-60">✏️</span>
                    </span>

                    <span v-if="lotNode.parentSisaKg > 0" class="text-amber-700 font-bold">
                      • Sisa: {{ lotNode.parentSisaKg }}kg
                    </span>
                  </div>
                </div>

                <!-- LEVEL 4: DAFTAR TURUNAN with Smooth Transition -->
                <Transition
                  @before-enter="onBeforeEnter"
                  @enter="onEnter"
                  @after-enter="onAfterEnter"
                  @before-leave="onBeforeLeave"
                  @leave="onLeave"
                  @after-leave="onAfterLeave"
                >
                  <div v-if="isLotExpanded(lotNode.uniqueKey)" class="my-1.5 sm:my-2 ml-1 sm:ml-5 pl-1.5 sm:pl-3 border-l sm:border-l-2 border-emerald-400/60">
                    <div class="rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-2xs">
                      
                      <!-- ── MOBILE VIEW (< sm): Clean, Minimalist Roll List (No horizontal squeeze) ── -->
                      <div class="block sm:hidden divide-y divide-zinc-100">
                        <!-- Mobile Header Bar with Select All -->
                        <div class="px-2.5 py-1.5 bg-zinc-50/90 flex items-center justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                          <div class="flex items-center gap-2">
                            <button
                              type="button"
                              @click.stop="toggleSelectLot(lotNode)"
                              class="w-3.5 h-3.5 rounded-full border-2 transition-all flex items-center justify-center cursor-pointer select-none"
                              :class="[
                                isLotAllSelected(lotNode) ? 'bg-red-600 border-red-600 text-white shadow-2xs' :
                                isLotSomeSelected(lotNode) ? 'bg-red-50 border-red-500 text-red-600' :
                                'border-zinc-300 bg-white hover:border-red-500'
                              ]"
                            >
                              <svg v-if="isLotAllSelected(lotNode)" class="w-2 h-2 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                              <span v-else-if="isLotSomeSelected(lotNode)" class="w-1 h-1 rounded-full bg-red-600"></span>
                            </button>
                            <span>PILIH SEMUA ({{ lotNode.items.length }} ROLL)</span>
                          </div>
                          <span class="text-zinc-400 font-mono lowercase text-[9px]">turunan • roll</span>
                        </div>

                        <!-- Individual Child Cards for Mobile (Zebra Striped & Hover Indicator) -->
                        <div
                          v-for="(item, itemIdx) in lotNode.items"
                          :key="item.id"
                          @contextmenu.prevent="openRowActionModal(item)"
                          class="p-2 transition-all flex items-start gap-2 relative group/mchild"
                          :class="[
                            selectedIds.includes(item.id)
                              ? '!bg-red-50/80'
                              : itemIdx % 2 === 0
                                ? 'bg-white hover:bg-red-50/30'
                                : 'bg-slate-50/60 hover:bg-red-50/40'
                          ]"
                        >
                          <!-- Left Accent Indicator on Hover -->
                          <div class="absolute left-0 inset-y-0 w-1 bg-red-600 opacity-0 group-hover/mchild:opacity-100 transition-opacity duration-150 rounded-r"></div>
                        <!-- Circular Checkbox -->
                        <button
                          type="button"
                          @click="toggleSelectItem(item.id)"
                          class="w-4 h-4 mt-0.5 rounded-full border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer select-none"
                          :class="selectedIds.includes(item.id) ? 'bg-red-600 border-red-600 text-white shadow-2xs' : 'border-zinc-300 bg-white hover:border-red-500'"
                          :title="selectedIds.includes(item.id) ? 'Batalkan pilihan' : 'Pilih roll ini'"
                        >
                          <svg v-if="selectedIds.includes(item.id)" class="w-2.5 h-2.5 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        </button>

                        <!-- Content Area -->
                        <div class="flex-1 min-w-0">
                          <!-- Baris 1: Turunan Badge, Kode Pack + SubKode, Status Badge -->
                          <div class="flex items-center justify-between gap-1.5">
                            <div class="flex items-center gap-1.5 min-w-0">
                              <span class="text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-200/80 uppercase font-mono font-black text-[10.5px] shrink-0">
                                {{ formatTurunanDisplay(item.turunan) }}
                              </span>
                              <div v-if="isDuplicateKodePack(item)" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600 text-white font-black font-mono text-[10.5px] border border-red-700 shrink-0" title="🚨 Duplikasi Kode Pack Terdeteksi!">
                                <span>{{ item.kodePack }}</span><span>{{ item.subKode }}</span>
                                <span class="text-[8.5px] bg-red-800 text-red-100 px-1 py-0.2 rounded font-sans uppercase">DBL</span>
                              </div>
                              <div v-else-if="isSkippedKodePack(item)" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-300 text-amber-950 font-black font-mono text-[10.5px] border border-amber-500 shrink-0" :title="`⚠️ Nomor ini melompat dari ${skippedKodePackInfo(item)?.fromPack || 'sebelumnya'} (Terlewat ${skippedKodePackInfo(item)?.skippedCount || 0} nomor: ${skippedKodePackInfo(item)?.skippedRange || ''})`">
                                <span>{{ item.kodePack }}</span><span>{{ item.subKode }}</span>
                                <span class="text-[8.5px] bg-amber-400 text-amber-950 px-1 py-0.2 rounded font-sans uppercase border border-amber-500/50">LOMPAT</span>
                              </div>
                              <span v-else class="font-mono font-bold text-xs text-zinc-800 truncate">
                                {{ item.kodePack }}<span class="text-red-600 font-black">{{ item.subKode }}</span>
                              </span>
                            </div>
                            <span
                              :class="[
                                'px-1.5 py-0.5 rounded text-[9px] font-black border uppercase tracking-wider shrink-0',
                                item.status === 'PASS' || item.status === 'OK' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                item.status === 'HOLD' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                'bg-rose-50 text-rose-700 border-rose-200'
                              ]"
                            >
                              {{ item.status }}
                            </span>
                          </div>

                          <!-- Baris 2: Ukuran (W x L), Netto, dan Tombol Aksi Cepat -->
                          <div class="flex items-center justify-between gap-1.5 mt-1.5 text-xs">
                            <div class="text-[10.5px] text-zinc-500 font-mono truncate">
                              <span>{{ item.width }}mm × {{ item.length || item.meter }}m</span>
                              <span v-if="item.joint && item.joint > 0" class="text-amber-600 font-bold ml-0.5">(J:{{ item.joint }})</span>
                            </div>

                            <div class="flex items-center gap-1.5 shrink-0">
                              <span class="font-mono font-black text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200">
                                {{ item.netto }} kg
                              </span>
                              
                              <!-- Compact Action Buttons -->
                              <div class="flex items-center gap-0.5">
                                <button
                                  @click="previewSingle(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                  title="Pratinjau"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                </button>
                                <button
                                  v-if="!isLockedForUser(item)"
                                  @click="openModal(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                  title="Edit"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </button>
                                <span
                                  v-else
                                  class="p-1 inline-flex items-center text-amber-500 cursor-not-allowed"
                                  title="🔒 Terkunci"
                                >
                                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                </span>
                                <button
                                  @click="duplicateData(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                                  title="Duplikat"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                </button>
                                <button
                                  v-if="!isLockedForUser(item)"
                                  @click="deleteData(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                  title="Hapus"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- ── DESKTOP VIEW (>= sm): Full Spacious Micro-Table ── -->
                    <div class="hidden sm:block overflow-x-auto">
                      <table class="w-full text-left text-xs border-collapse">
                        <thead class="bg-zinc-50/90 text-zinc-500 text-[10px] font-bold uppercase tracking-wider border-b border-zinc-200 select-none">
                          <tr>
                            <th class="py-2 px-3 w-10 text-center">
                              <!-- Circular Checkbox Header -->
                              <button
                                type="button"
                                @click.stop="toggleSelectLot(lotNode)"
                                class="w-3.5 h-3.5 mx-auto rounded-full border-2 transition-all flex items-center justify-center cursor-pointer select-none"
                                :class="[
                                  isLotAllSelected(lotNode) ? 'bg-red-600 border-red-600 text-white shadow-2xs' :
                                  isLotSomeSelected(lotNode) ? 'bg-red-50 border-red-500 text-red-600' :
                                  'border-zinc-300 bg-white hover:border-red-500'
                                ]"
                                :title="isLotAllSelected(lotNode) ? 'Batalkan pilihan semua' : 'Pilih semua roll di tabel ini'"
                              >
                                <svg v-if="isLotAllSelected(lotNode)" class="w-2 h-2 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                  <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                                <span v-else-if="isLotSomeSelected(lotNode)" class="w-1 h-1 rounded-full bg-red-600"></span>
                              </button>
                            </th>
                            <th class="py-2 px-3 font-mono">Turunan</th>
                            <th class="py-2 px-3 font-mono">Kode Pack</th>
                            <th class="py-2 px-3">Ukuran & Panjang</th>
                            <th class="py-2 px-3 text-right">Netto</th>
                            <th class="py-2 px-3 text-center">Status</th>
                            <th class="py-2 px-3 text-center w-24">Aksi</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-zinc-100 text-zinc-700 font-medium text-xs">
                          <tr
                            v-for="(item, itemIdx) in lotNode.items"
                            :key="item.id"
                            @contextmenu.prevent="openRowActionModal(item)"
                            :class="[
                              'transition-all duration-150 cursor-pointer select-none group/child border-b border-zinc-100/70',
                              selectedIds.includes(item.id)
                                ? '!bg-red-50/80 ring-1 ring-inset ring-red-200/70 font-semibold'
                                : itemIdx % 2 === 0
                                  ? 'bg-white hover:bg-red-50/30'
                                  : 'bg-zinc-50/60 hover:bg-red-50/40'
                            ]"
                          >
                            <!-- Circular Checkbox Cell with Left Hover Accent Bar -->
                            <td class="py-2 px-3 text-center whitespace-nowrap relative" @click.stop>
                              <!-- Left Accent Bar on Hover -->
                              <div class="absolute left-0 inset-y-0 w-0.75 bg-red-500 opacity-0 group-hover/child:opacity-100 transition-opacity duration-150 rounded-r"></div>

                              <button
                                type="button"
                                @click="toggleSelectItem(item.id)"
                                class="w-4 h-4 mx-auto rounded-full border-2 transition-all flex items-center justify-center cursor-pointer select-none"
                                :class="selectedIds.includes(item.id) ? 'bg-red-600 border-red-600 text-white shadow-2xs' : 'border-zinc-300 bg-white hover:border-red-500'"
                                :title="selectedIds.includes(item.id) ? 'Batalkan pilihan' : 'Pilih roll ini untuk cetak'"
                              >
                                <svg v-if="selectedIds.includes(item.id)" class="w-2.5 h-2.5 stroke-[3.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                  <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                              </button>
                            </td>
                            
                            <!-- Turunan -->
                            <td class="py-2 px-3 font-mono font-black whitespace-nowrap">
                              <span class="text-red-600 bg-red-50/80 px-1.5 py-0.5 rounded border border-red-200/80 uppercase text-[11px]">
                                {{ formatTurunanDisplay(item.turunan) }}
                              </span>
                            </td>

                            <!-- Kode Pack (Red highlight if DUPLICATE, Yellow highlight if LOMPAT) -->
                            <td class="py-2 px-3 whitespace-nowrap text-xs">
                              <div v-if="isDuplicateKodePack(item)" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white font-black font-mono text-[11px] shadow-xs border border-red-700" title="🚨 Duplikasi Kode Pack Terdeteksi!">
                                <span>{{ item.kodePack }}</span><span>{{ item.subKode }}</span>
                                <span class="text-[9px] bg-red-800 text-red-100 px-1 py-0.2 rounded font-sans uppercase ml-0.5">DOUBLE</span>
                              </div>
                              <div v-else-if="isSkippedKodePack(item)" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-300 text-amber-950 font-black font-mono text-[11px] shadow-xs border border-amber-500" :title="`⚠️ Nomor ini melompat dari ${skippedKodePackInfo(item)?.fromPack || 'sebelumnya'} (Terlewat ${skippedKodePackInfo(item)?.skippedCount || 0} nomor: ${skippedKodePackInfo(item)?.skippedRange || ''})`">
                                <span>{{ item.kodePack }}</span><span>{{ item.subKode }}</span>
                                <span class="text-[9px] bg-amber-400 text-amber-950 px-1 py-0.2 rounded font-sans uppercase ml-0.5 border border-amber-500/50">LOMPAT</span>
                              </div>
                              <div v-else class="font-mono">
                                <span class="text-zinc-800 font-semibold">{{ item.kodePack }}</span><span class="text-red-600 font-black">{{ item.subKode }}</span>
                              </div>
                            </td>

                            <!-- Ukuran & Panjang -->
                            <td class="py-2 px-3 whitespace-nowrap text-zinc-600 text-xs font-mono">
                              {{ item.width }} mm × {{ item.length || item.meter }} m
                              <span v-if="item.joint && item.joint > 0" class="text-amber-600 font-bold ml-1 text-[10px]">(J: {{ item.joint }})</span>
                            </td>

                            <!-- Netto -->
                            <td class="py-2 px-3 font-mono font-bold text-zinc-900 text-right whitespace-nowrap text-xs">
                              {{ item.netto }} kg
                            </td>

                            <!-- Status -->
                            <td class="py-2 px-3 text-center whitespace-nowrap">
                              <span :class="[
                                'px-2 py-0.5 rounded text-[9.5px] font-black border uppercase inline-block tracking-wider',
                                item.status === 'PASS' || item.status === 'OK' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                item.status === 'HOLD' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                'bg-rose-50 text-rose-700 border-rose-200'
                              ]">
                                {{ item.status }}
                              </span>
                            </td>

                            <!-- Aksi Buttons -->
                            <td class="py-2 px-3 text-center whitespace-nowrap" @click.stop>
                              <div class="flex items-center justify-center gap-1">
                                <button
                                  @click="previewSingle(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                  title="Pratinjau"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                </button>
                                <button
                                  v-if="!isLockedForUser(item)"
                                  @click="openModal(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                  title="Edit"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </button>
                                <span
                                  v-else
                                  class="p-1 inline-flex items-center text-amber-500 cursor-not-allowed"
                                  title="🔒 Terkunci: Label telah diapprove Admin."
                                >
                                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                </span>
                                <button
                                  @click="duplicateData(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                                  title="Duplikat"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                </button>
                                <button
                                  v-if="!isLockedForUser(item)"
                                  @click="deleteData(item)"
                                  class="p-1 rounded text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                  title="Hapus"
                                >
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                                <span
                                  v-else
                                  class="p-1 inline-flex items-center text-zinc-300 cursor-not-allowed"
                                  title="🔒 Terkunci"
                                >
                                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                </span>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </Transition>
</div>

      <!-- Hierarchy Date Pagination Bar (Bottom) -->
      <div v-if="allHierarchyDates.length > hierarchyDatesPerPage" class="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 bg-white p-2.5 sm:p-3 rounded-2xl border border-zinc-200 shadow-2xs mt-4">
        <div class="flex items-center gap-2 text-xs text-zinc-600">
          <span>Halaman <strong>{{ hierarchyPage }}</strong>/<strong>{{ totalHierarchyPages }}</strong> <span class="text-zinc-400 font-normal hidden sm:inline">({{ allHierarchyDates.length }} tanggal)</span></span>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            :disabled="hierarchyPage <= 1"
            @click="hierarchyPage--"
            class="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-zinc-700 flex items-center gap-1 cursor-pointer transition-all"
          >
            <span>◀</span> <span class="hidden sm:inline">Sebelumnya</span>
          </button>
          <span class="px-2 py-1 rounded-lg bg-zinc-900 text-white font-mono font-bold text-xs">
            {{ hierarchyPage }} / {{ totalHierarchyPages }}
          </span>
          <button
            type="button"
            :disabled="hierarchyPage >= totalHierarchyPages"
            @click="hierarchyPage++"
            class="px-2.5 sm:px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-zinc-700 flex items-center gap-1 cursor-pointer transition-all"
          >
            <span class="hidden sm:inline">Berikutnya</span> <span>▶</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ══════ MODAL EDIT DATA SHIFT & WASTE OPERATOR (LEVEL 2) ══════ -->
    <div
      v-if="showShiftModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/60 backdrop-blur-xs animate-fade-in"
      @click.self="showShiftModal = false"
    >
      <div class="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-3xl xl:max-w-4xl max-h-[92vh] overflow-y-auto flex flex-col">
        <!-- Modal Header -->
        <div class="px-5 py-4 border-b border-zinc-200 flex items-center justify-between bg-slate-50/90 sticky top-0 z-10 backdrop-blur-md">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-sm text-sm">
              👤
            </div>
            <div>
              <h3 class="text-sm font-black text-zinc-900 uppercase tracking-tight flex items-center gap-2">
                <span>Informasi & Analisis Shift Operator</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-black bg-blue-100 text-blue-800 border border-blue-200">
                  {{ currentEditingShiftNode?.machine || 'SLITTING' }}
                </span>
              </h3>
              <p class="text-[11px] text-zinc-500 font-mono">
                Shift: <strong class="text-blue-600">{{ shiftForm.oldShift }}</strong> • Operator: <strong class="text-zinc-800">{{ shiftForm.oldOperator }}</strong> • {{ currentEditingShiftNode?.items?.length || 0 }} Roll Terpotong ({{ currentEditingShiftNode?.totalLots || 0 }} Lot)
              </p>
            </div>
          </div>
          <button
            @click="showShiftModal = false"
            :disabled="isSavingShift"
            class="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ✕
          </button>
        </div>

        <!-- Modal Form Body -->
        <form @submit.prevent="saveShiftData" class="p-5 space-y-4 text-xs">
          <!-- TAB NAVIGATOR -->
          <div class="flex items-center gap-2 border-b border-zinc-200 pb-2">
            <button
              type="button"
              @click="activeShiftModalTab = 'waste'"
              :class="[
                'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer',
                activeShiftModalTab === 'waste' ? 'bg-zinc-900 text-white shadow-xs' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              ]"
            >
              <span>🗑️ Input Multi-Waste & Operator</span>
              <span v-if="shiftForm.wasteList.length > 0" class="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-mono font-bold">
                {{ shiftForm.wasteList.length }}
              </span>
            </button>

            <button
              type="button"
              @click="activeShiftModalTab = 'analisis'"
              :class="[
                'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer',
                activeShiftModalTab === 'analisis' ? 'bg-zinc-900 text-white shadow-xs' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              ]"
            >
              <span>📊 Analisis Data & Neraca Bahan Child</span>
            </button>
          </div>

          <!-- GRID INPUT SHIFT & OPERATOR (Selalu Tampil) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <!-- PILIH SHIFT -->
            <div>
              <label class="block font-bold text-zinc-700 mb-1">
                Pilih Shift Kerja <span class="text-red-600">*</span>
              </label>
              <select
                v-model="shiftForm.shift"
                required
                class="w-full px-3 py-1.5 border border-zinc-300 rounded-lg font-black text-zinc-900 bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="1">Shift 1 (Pagi / 07:00 - 15:00)</option>
                <option value="2">Shift 2 (Sore / 15:00 - 23:00)</option>
                <option value="3">Shift 3 (Malam / 23:00 - 07:00)</option>
              </select>
            </div>

            <!-- NAMA OPERATOR -->
            <div>
              <label class="block font-bold text-zinc-700 mb-1">
                Nama / Kode Operator <span class="text-red-600">*</span>
              </label>
              <input
                v-model="shiftForm.operator"
                type="text"
                list="operatorShiftSuggestions"
                required
                class="w-full px-3 py-1.5 border border-zinc-300 rounded-lg font-bold text-zinc-900 uppercase bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Contoh: AGUS, HENDRA..."
              />
              <datalist id="operatorShiftSuggestions">
                <option v-for="op in (configStore.activeOperators || [])" :key="op.kodeOperator" :value="op.nama">
                  {{ op.nama }} ({{ op.kodeOperator }}) - {{ op.mesin }}
                </option>
              </datalist>
            </div>
          </div>

          <!-- ══════ TAB 1: INPUT MULTI-WASTE SHIFT ══════ -->
          <div v-show="activeShiftModalTab === 'waste'" class="space-y-3.5">
            <!-- REKOMENDASI CERDAS WASTE TRIM DARI PARENT LOT -->
            <div
              v-if="currentEditingShiftNode?.totalShiftTrimKg > 0"
              class="p-3 bg-emerald-50/90 border border-emerald-300 rounded-xl flex items-center justify-between gap-3 text-emerald-950 flex-wrap"
            >
              <div class="flex items-center gap-2.5">
                <span class="text-xl">💡</span>
                <div>
                  <div class="font-black text-xs text-emerald-950 flex items-center gap-1.5">
                    <span>Rekomendasi Waste Trim Terdeteksi:</span>
                    <span class="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-mono font-bold text-[11px]">
                      {{ currentEditingShiftNode.totalShiftTrimKg }} kg
                    </span>
                  </div>
                  <div class="text-[11px] text-emerald-800 mt-0.5">
                    Dihitung otomatis dari akumulasi trim {{ currentEditingShiftNode.totalLots }} Lot Induk pada shift ini (Total {{ currentEditingShiftNode.totalShiftTrimMm }} mm).
                  </div>
                </div>
              </div>
              <button
                type="button"
                @click="applyTrimRecommendation"
                class="px-3 py-1.5 rounded-lg text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center gap-1 cursor-pointer shrink-0"
              >
                <span>✂️ Terapkan ke Daftar Waste</span>
              </button>
            </div>

            <!-- SECTION MULTI-WASTE TABLE -->
            <div class="p-3.5 bg-rose-50/60 border border-rose-200 rounded-xl space-y-3">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span class="font-black text-rose-950 text-xs flex items-center gap-1.5">
                    <span>🗑️ Rincian Limbah / Waste Shift (Timbangan Fisik):</span>
                  </span>
                  <p class="text-[10.5px] text-rose-800 mt-0.5">
                    {{ (currentEditingShiftNode?.machine || '').toUpperCase() === 'SLITTING' ? 'Pilihan kategori: TRIM, SESETAN, GULUNGAN (Standar Slitting).' : 'Keterangan dapat diisi manual sesuai jenis limbah mesin.' }}
                  </p>
                </div>
                <button
                  type="button"
                  @click="addWasteItem()"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  <span>+ Tambah Baris Waste</span>
                </button>
              </div>

              <!-- Waste Rows List -->
              <div v-if="shiftForm.wasteList.length > 0" class="space-y-2">
                <div
                  v-for="(wItem, wIdx) in shiftForm.wasteList"
                  :key="wItem.id"
                  class="p-2.5 bg-white border border-rose-200 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs shadow-2xs"
                >
                  <!-- Kolom Jenis Waste (sm:col-span-4) -->
                  <div class="sm:col-span-4">
                    <label class="block font-bold text-[10px] text-zinc-600 mb-0.5">Kategori Waste #{{ wIdx + 1 }}</label>
                    <!-- Dropdown jika SLITTING -->
                    <div v-if="(currentEditingShiftNode?.machine || '').toUpperCase() === 'SLITTING'">
                      <select
                        v-model="wItem.jenis"
                        class="w-full px-2 py-1.5 border border-zinc-300 rounded-lg font-bold text-zinc-900 bg-white outline-none focus:border-rose-500 text-xs"
                      >
                        <option value="TRIM">TRIM (Pisau Sisi)</option>
                        <option value="SESETAN">SESETAN (Afval Awal/Setting)</option>
                        <option value="GULUNGAN">GULUNGAN (Roll Cacat)</option>
                        <option value="LAINNYA">LAINNYA (Input Bebas)</option>
                      </select>
                      <input
                        v-if="wItem.jenis === 'LAINNYA'"
                        v-model="wItem.customJenis"
                        type="text"
                        placeholder="Tulis jenis waste..."
                        class="w-full mt-1 px-2 py-1 border border-rose-300 rounded text-xs font-bold text-zinc-900 outline-none"
                      />
                    </div>
                    <!-- Input Text jika BUKAN SLITTING -->
                    <div v-else>
                      <input
                        v-model="wItem.jenis"
                        type="text"
                        placeholder="Contoh: Setting, Kerut, Core..."
                        list="nonSlitWasteSuggestions"
                        class="w-full px-2 py-1.5 border border-zinc-300 rounded-lg font-bold text-zinc-900 bg-white outline-none focus:border-rose-500 text-xs"
                      />
                      <datalist id="nonSlitWasteSuggestions">
                        <option value="Setting / Start-up Mesin"></option>
                        <option value="Kerut / Gelombang Film"></option>
                        <option value="Core / Sisa Pipa Jumbo"></option>
                        <option value="Sambungan Roll"></option>
                        <option value="Terkontaminasi / Kotor"></option>
                        <option value="Regrind / Scrap"></option>
                      </datalist>
                    </div>
                  </div>

                  <!-- Kolom Berat kg (sm:col-span-3) -->
                  <div class="sm:col-span-3">
                    <label class="block font-bold text-[10px] text-zinc-600 mb-0.5">Berat Fisik (kg) <span class="text-rose-600">*</span></label>
                    <div class="relative">
                      <input
                        v-model="wItem.berat"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        class="w-full px-2 py-1.5 border border-rose-300 rounded-lg font-mono font-black text-rose-950 bg-white outline-none focus:border-rose-500 text-xs pr-7 text-right"
                      />
                      <span class="absolute right-2 top-1.5 text-[10px] text-zinc-500 font-mono">kg</span>
                    </div>
                  </div>

                  <!-- Kolom Catatan (sm:col-span-4) -->
                  <div class="sm:col-span-4">
                    <label class="block font-bold text-[10px] text-zinc-600 mb-0.5">Keterangan / Catatan</label>
                    <input
                      v-model="wItem.catatan"
                      type="text"
                      placeholder="Catatan penyebab/alasan..."
                      class="w-full px-2 py-1.5 border border-zinc-200 rounded-lg text-zinc-700 bg-white outline-none focus:border-rose-500 text-xs"
                    />
                  </div>

                  <!-- Kolom Hapus (sm:col-span-1) -->
                  <div class="sm:col-span-1 flex justify-end sm:justify-center pt-2 sm:pt-4">
                    <button
                      type="button"
                      @click="removeWasteItem(wIdx)"
                      class="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Hapus baris waste"
                    >
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Empty State for Waste List -->
              <div v-else class="p-5 bg-white/80 border border-dashed border-rose-200 rounded-xl text-center text-zinc-500 text-xs">
                <span>Belum ada rincian waste fisik yang dimasukkan untuk shift ini.</span>
                <div class="mt-2">
                  <button
                    type="button"
                    @click="addWasteItem()"
                    class="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    + Tambah baris waste sekarang
                  </button>
                </div>
              </div>

              <!-- Summary Total Box -->
              <div class="flex items-center justify-between pt-2 text-xs font-bold text-rose-950 border-t border-rose-200/70">
                <span>Total Akumulasi Limbah Shift:</span>
                <span class="font-mono text-sm font-black text-rose-800">
                  {{ computedMultiWasteTotal.toFixed(2) }} kg <span class="text-[10px] font-sans font-normal text-rose-600">({{ shiftForm.wasteList.length }} Item)</span>
                </span>
              </div>
            </div>

            <!-- AKUMULASI DEFISIT LOT PADA SHIFT INI -->
            <div v-if="currentEditingShiftNode?.shiftUnaccountedDeficit > 0" class="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-amber-950">
              <div class="flex items-center gap-2">
                <span class="text-base">⚠️</span>
                <div>
                  <div class="font-black text-xs">Akumulasi Defisit Berat Lot Induk:</div>
                  <div class="text-[11px] text-amber-800">Terdapat akumulasi selisih kurang material dari seluruh lot pada shift ini.</div>
                </div>
              </div>
              <div class="text-right">
                <span class="px-2 py-1 rounded bg-amber-200/80 font-mono font-black text-xs text-amber-900">
                  +{{ currentEditingShiftNode.shiftUnaccountedDeficit }} kg Loss
                </span>
              </div>
            </div>
          </div>

          <!-- ══════ TAB 2: ANALISIS DATA & NERACA MATERIAL CHILD ══════ -->
          <div v-show="activeShiftModalTab === 'analisis'" class="space-y-3.5">
            <!-- RINGKASAN EFISIENSI & OUTPUT SHIFT (NERACA BAHAN) -->
            <div class="p-3.5 bg-zinc-900 text-white rounded-xl space-y-2.5 shadow-md">
              <div class="flex items-center justify-between border-b border-zinc-800 pb-1.5 flex-wrap gap-1">
                <span class="font-black text-xs uppercase tracking-wider text-blue-400">📊 Neraca Bahan & Efisiensi Shift</span>
                <span class="text-[10px] font-mono text-zinc-400">Total Output = Netto FG + Sisa Jumbo + Waste</span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div class="bg-zinc-800/80 p-2 rounded-lg border border-zinc-700/80">
                  <div class="text-[9.5px] text-zinc-400 uppercase font-bold">Bahan Masuk</div>
                  <div class="text-sm font-black font-mono text-blue-400 mt-0.5">
                    {{ (currentEditingShiftNode?.totalShiftInputKg || 0).toFixed(2) }} <span class="text-[10px]">kg</span>
                  </div>
                </div>

                <div class="bg-zinc-800/80 p-2 rounded-lg border border-zinc-700/80">
                  <div class="text-[9.5px] text-zinc-400 uppercase font-bold">Netto FG (Child)</div>
                  <div class="text-sm font-black font-mono text-emerald-400 mt-0.5">
                    {{ parseFloat(currentEditingShiftNode?.totalNetto || 0).toFixed(2) }} <span class="text-[10px]">kg</span>
                  </div>
                  <div class="text-[9px] text-emerald-300 font-bold">Yield: {{ currentEditingShiftNode?.shiftYieldPercent || 0 }}%</div>
                </div>

                <div class="bg-zinc-800/80 p-2 rounded-lg border border-zinc-700/80">
                  <div class="text-[9.5px] text-zinc-400 uppercase font-bold">Sisa Jumbo</div>
                  <div class="text-sm font-black font-mono text-cyan-400 mt-0.5">
                    {{ (currentEditingShiftNode?.totalShiftSisaJumboKg || 0).toFixed(2) }} <span class="text-[10px]">kg</span>
                  </div>
                </div>

                <div class="bg-zinc-800/80 p-2 rounded-lg border border-zinc-700/80">
                  <div class="text-[9.5px] text-zinc-400 uppercase font-bold">Total Waste</div>
                  <div class="text-sm font-black font-mono text-rose-400 mt-0.5">
                    {{ computedMultiWasteTotal.toFixed(2) }} <span class="text-[10px]">kg</span>
                  </div>
                  <div class="text-[9px]" :class="computedShiftWasteRatio <= 5 ? 'text-emerald-400' : 'text-amber-400'">
                    Rasio: {{ computedShiftWasteRatio.toFixed(1) }}%
                  </div>
                </div>
              </div>
            </div>

            <!-- DISTRIBUSI PISAU POTONG (BLADE WIDTHS) -->
            <div v-if="currentEditingShiftNode?.bladeWidthDistribution?.length > 0" class="p-3 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2">
              <span class="font-bold text-zinc-800 text-xs flex items-center gap-1.5">
                <span>🔪 Distribusi Ukuran Pisau Potong (Child Roll):</span>
              </span>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="b in currentEditingShiftNode.bladeWidthDistribution"
                  :key="b.width"
                  class="px-2.5 py-1 rounded-lg bg-white border border-zinc-300 font-mono text-xs font-bold text-zinc-800 flex items-center gap-1.5 shadow-2xs"
                >
                  <span class="text-indigo-600">{{ b.width }} mm</span>
                  <span class="text-zinc-400">•</span>
                  <span>{{ b.count }} Roll</span>
                  <span class="text-zinc-400">•</span>
                  <span class="text-emerald-700">{{ b.netto }} kg</span>
                </span>
              </div>
            </div>

            <!-- TABEL RINCIAN LOT INDUK DI SHIFT INI -->
            <div class="p-3 bg-white border border-zinc-200 rounded-xl space-y-2">
              <span class="font-bold text-zinc-800 text-xs flex items-center gap-1.5">
                <span>📦 Rincian Parent Lot di Shift Ini:</span>
              </span>
              <div class="overflow-x-auto border border-zinc-200 rounded-lg">
                <table class="w-full text-left text-xs font-mono">
                  <thead class="bg-zinc-100 text-zinc-700 font-bold border-b border-zinc-200 text-[11px]">
                    <tr>
                      <th class="p-2">No Lot</th>
                      <th class="p-2">SPK</th>
                      <th class="p-2">Dimensi Induk</th>
                      <th class="p-2 text-right">Trim Induk</th>
                      <th class="p-2 text-center">Roll</th>
                      <th class="p-2 text-right">Netto FG</th>
                      <th class="p-2 text-right">Status Loss</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-zinc-100">
                    <tr v-for="l in currentEditingShiftNode?.lots || []" :key="l.uniqueKey" class="hover:bg-zinc-50">
                      <td class="p-2 font-bold text-zinc-900">
                        <div v-if="getLotParentRolls(l).length <= 1" class="flex items-center gap-1">
                          <span>🏷️ {{ l.lot }}</span>
                        </div>
                        <div v-else class="flex flex-col gap-1 py-0.5">
                          <div class="flex items-center gap-1 flex-wrap">
                            <span
                              v-for="(p, pIdx) in getLotParentRolls(l)"
                              :key="pIdx"
                              class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-mono border"
                              :class="p.isPrimary ? 'bg-amber-100 text-amber-900 border-amber-300 font-black' : 'bg-indigo-50 text-indigo-800 border-indigo-200 font-bold'"
                              :title="p.isPrimary ? '👑 Parent Utama' : `🔗 Sambungan #${pIdx}`"
                            >
                              <span>{{ p.isPrimary ? '👑' : '🔗' }}</span>
                              <span>{{ p.lotNo }}</span>
                            </span>
                          </div>
                        </div>
                      </td>
                      <td class="p-2 text-zinc-600">{{ l.spk }}</td>
                      <td class="p-2 text-zinc-700">{{ l.parentWidth }}mm × {{ l.parentMeter }}M</td>
                      <td class="p-2 text-right font-bold" :class="l.lotTrimKg > 0 ? 'text-emerald-700' : 'text-zinc-400'">
                        {{ l.lotTrimKg > 0 ? `${l.lotTrimKg} kg (${l.lotTrimMm}mm)` : '0 kg' }}
                      </td>
                      <td class="p-2 text-center font-bold text-zinc-700">{{ l.totalItems }}</td>
                      <td class="p-2 text-right font-black text-emerald-800">{{ l.totalNetto }} kg</td>
                      <td class="p-2 text-right">
                        <span
                          v-if="l.diffNetto !== null"
                          :class="[
                            'px-1.5 py-0.2 rounded text-[10px] font-bold',
                            l.diffStatus === 'OK' ? 'bg-emerald-100 text-emerald-800' :
                            l.diffStatus === 'WARNING' ? 'bg-amber-100 text-amber-800' :
                            'bg-rose-100 text-rose-800'
                          ]"
                        >
                          {{ l.diffNetto > 0 ? `-${l.diffNetto} kg` : `+${Math.abs(l.diffNetto)} kg` }}
                        </span>
                        <span v-else class="text-zinc-400">-</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Modal Footer Action Buttons -->
          <div class="flex items-center justify-between gap-2 pt-3 border-t border-zinc-200">
            <div class="text-xs font-mono font-bold text-zinc-500">
              Total Waste Terdata: <span class="text-rose-700 font-black">{{ computedMultiWasteTotal.toFixed(2) }} kg</span>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="showShiftModal = false"
                :disabled="isSavingShift"
                class="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Batal
              </button>
              <button
                type="submit"
                :disabled="isSavingShift"
                class="px-5 py-2 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg v-if="isSavingShift" class="w-4 h-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                <span>{{ isSavingShift ? 'Menyimpan...' : 'Simpan Data Shift & Waste' }}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- ══════ MODAL EDIT DATA PARENT LOT (LEVEL 3) ══════ -->
    <div
      v-if="showParentLotModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-zinc-950/65 backdrop-blur-xs animate-fade-in"
      @click.self="showParentLotModal = false"
    >
      <div class="bg-white rounded-2xl border border-zinc-200/90 shadow-2xl w-full max-w-5xl xl:max-w-6xl max-h-[94vh] overflow-y-auto flex flex-col">
        <!-- Modal Header (Light Warm Theme) -->
        <div class="px-6 py-4 border-b border-amber-200/80 flex items-center justify-between bg-gradient-to-r from-amber-50 via-orange-50/40 to-slate-50 sticky top-0 z-20 backdrop-blur-md">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-600/20">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-sm font-black text-slate-800 tracking-tight uppercase">Rekonsiliasi Material & Parent Lot</h3>
                <span class="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-amber-200/80 text-amber-950 border border-amber-300">
                  {{ parentLotForm.oldLot }}
                </span>
                <span class="px-2 py-0.5 rounded-md text-[10.5px] font-bold border uppercase" :class="[
                  parentLotForm.mesin === 'CASTING' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                  parentLotForm.mesin === 'METALIZE' ? 'bg-sky-100 text-sky-900 border-sky-300' :
                  parentLotForm.mesin === 'REWIND' ? 'bg-purple-100 text-purple-900 border-purple-300' :
                  'bg-emerald-100 text-emerald-900 border-emerald-300'
                ]">
                  {{ parentLotForm.mesin }}
                </span>
              </div>
              <p class="text-[11px] text-slate-600 font-mono mt-0.5">
                SPK: <strong class="text-slate-800">{{ parentLotForm.spk || '-' }}</strong> • {{ currentEditingLotNode?.items?.length || 0 }} Roll Terhubung
              </p>
            </div>
          </div>

          <button
            @click="showParentLotModal = false"
            :disabled="isSavingParentLot"
            class="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-white/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border border-transparent hover:border-slate-200"
            title="Tutup Modal"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <!-- KPI Quick Bar (4 Light Stat Cards - 100% Light Mode) -->
        <div class="px-6 py-3 bg-white border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <!-- Card 1: Material Masuk -->
          <div class="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/90 flex flex-col justify-between">
            <div class="text-[10px] text-amber-800 uppercase font-sans font-bold flex items-center justify-between gap-1">
              <span class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>1. Material Masuk</span>
              </span>
              <span
                v-if="parentLotForm.parentBeratAktual > 0"
                class="px-1.5 py-0.2 rounded text-[8.5px] font-bold bg-amber-200/80 text-amber-950 border border-amber-300"
                title="Menggunakan Berat Aktual Timbangan"
              >
                Aktual
              </span>
              <span
                v-else
                class="px-1.5 py-0.2 rounded text-[8.5px] font-bold bg-slate-200 text-slate-600"
                title="Menggunakan Berat Teori Rumus"
              >
                Teori
              </span>
            </div>
            <div class="text-sm font-bold text-amber-950 mt-1">
              {{ computedParentBeratMasuk.toFixed(2) }} <span class="text-[10px] text-amber-700">kg</span>
              <span v-if="parentLotForm.parentBeratAktual > 0" class="text-[10px] text-amber-800/80 font-normal ml-1">
                (Teori: {{ computedParentBeratTeori.toFixed(1) }}kg)
              </span>
            </div>
          </div>

          <!-- Card 2: Output Hasil -->
          <div class="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/90 flex flex-col justify-between">
            <div class="text-[10px] text-emerald-800 uppercase font-sans font-bold flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>2. Output Hasil</span>
            </div>
            <div class="text-sm font-bold text-emerald-950 mt-1">
              {{ currentLotChildNettoSum.toFixed(2) }} <span class="text-[10px] text-emerald-700">kg</span>
            </div>
          </div>

          <!-- Card 3: Sisa Jumbo -->
          <div class="p-2.5 rounded-xl bg-cyan-50/70 border border-cyan-200/90 flex flex-col justify-between">
            <div class="text-[10px] text-cyan-800 uppercase font-sans font-bold flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-cyan-500"></span>
              <span>3. Sisa Jumbo</span>
            </div>
            <div class="text-sm font-bold text-cyan-950 mt-1">
              {{ computedBeratSisaJumbo.toFixed(2) }} <span class="text-[10px] text-cyan-700">kg</span>
              <span v-if="parentLotForm.sisaMeter > 0" class="text-[10px] text-cyan-800 ml-1">({{ parentLotForm.sisaMeter }}M)</span>
            </div>
          </div>

          <!-- Card 4: Selisih Loss -->
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between" :class="toleranceStatus.alertBg">
            <div class="text-[10px] uppercase font-sans font-bold flex items-center gap-1.5" :class="toleranceStatus.color">
              <span class="w-2 h-2 rounded-full" :class="toleranceStatus.level === 'OK' ? 'bg-emerald-500' : toleranceStatus.level === 'WARNING' ? 'bg-amber-500' : 'bg-red-500'"></span>
              <span>4. Selisih (Loss)</span>
            </div>
            <div class="text-sm font-bold mt-1 flex items-center gap-1.5" :class="toleranceStatus.color">
              <span>{{ weightDiffSign }}{{ Math.abs(computedWeightDiff).toFixed(2) }} kg</span>
              <span class="text-[10px] opacity-80">({{ computedWeightDiffPercent.toFixed(1) }}%)</span>
            </div>
          </div>
        </div>

        <!-- Segmented Tab Navigation Bar (100% Light Mode) -->
        <div class="px-6 py-2.5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto select-none shrink-0">
          <div class="flex items-center gap-1.5 shrink-0">
            <!-- TAB UTAMA: Sambungan & Sisa Jumbo -->
            <button
              type="button"
              @click="activeParentLotTab = 'joint_sisa'"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
              :class="activeParentLotTab === 'joint_sisa' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
              <span>Sambungan & Sisa Jumbo</span>
              <span
                class="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold"
                :class="activeParentLotTab === 'joint_sisa' ? 'bg-amber-700/80 text-white' : 'bg-amber-100 text-amber-900 border border-amber-200'"
              >
                {{ parentLotForm.multiParents && parentLotForm.multiParents.length > 1 ? parentLotForm.multiParents.length + ' Joint' : (parentLotForm.sisaMeter > 0 ? parentLotForm.sisaMeter + 'M' : 'Aksi') }}
              </span>
            </button>

            <!-- TAB 2: Analisa & Output Roll Anak -->
            <button
              type="button"
              @click="activeParentLotTab = 'analisa'"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
              :class="activeParentLotTab === 'analisa' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
              <span>Analisa & Output Roll</span>
              <span
                class="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold uppercase"
                :class="activeParentLotTab === 'analisa' ? 'bg-amber-700/80 text-white' : 'bg-slate-200 text-slate-700'"
              >
                {{ currentEditingLotNode?.items?.length || 0 }} Roll
              </span>
            </button>

            <!-- TAB 3: Resep Resin (Khusus Mesin CASTING) -->
            <button
              v-if="parentLotForm.mesin === 'CASTING' || parentLotForm.isResinMode"
              type="button"
              @click="activeParentLotTab = 'casting'"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
              :class="activeParentLotTab === 'casting' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7.31L4.69 18.5a2 2 0 0 0 1.71 3h11.2a2 2 0 0 0 1.71-3L14 9.31V2"></path></svg>
              <span>Resep Resin</span>
              <span
                class="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold"
                :class="activeParentLotTab === 'casting' ? 'bg-amber-700/80 text-white' : 'bg-amber-100 text-amber-800 border border-amber-200'"
              >
                {{ totalResinWeight.toFixed(0) }} kg
              </span>
            </button>
          </div>

          <!-- Quick status indicator on the right -->
          <div class="hidden md:flex items-center gap-2 text-xs font-mono">
            <span
              class="px-2.5 py-1 rounded-md text-[10.5px] font-bold border flex items-center gap-1.5"
              :class="toleranceStatus.alertBg"
            >
              <span class="w-2 h-2 rounded-full" :class="toleranceStatus.level === 'OK' ? 'bg-emerald-500' : toleranceStatus.level === 'WARNING' ? 'bg-amber-500' : 'bg-red-500'"></span>
              <span>{{ toleranceStatus.label }}: {{ weightDiffSign }}{{ Math.abs(computedWeightDiffPercent).toFixed(1) }}% Deviasi</span>
            </span>
          </div>
        </div>

        <!-- Modal Form Body -->
        <form @submit.prevent="saveParentLotData" class="p-6 space-y-5 text-xs flex-1">
          
          <!-- ══════ TAB 2: ANALISA KESEIMBANGAN & OUTPUT ROLL ANAK ══════ -->
          <div v-show="activeParentLotTab === 'analisa'" class="space-y-4">
            <!-- Visual Material Balance & Tolerance Alert Card (Light Mode) -->
            <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4 shadow-2xs">
              <div class="flex items-center justify-between border-b border-slate-200 pb-2">
                <span class="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-2">
                  <svg class="w-4 h-4 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
                  <span>Diagram Keseimbangan Material</span>
                </span>
                <span class="text-[10.5px] font-mono font-bold text-slate-600">Total Material In = 100% ({{ computedParentBeratMasuk.toFixed(2) }} kg)</span>
              </div>

              <!-- Multi-Segment Visual Stacked Progress Bar -->
              <div class="space-y-2">
                <div class="h-5 w-full bg-slate-200 rounded-lg overflow-hidden flex shadow-inner border border-slate-300">
                  <!-- Segment 1: Child Netto Yield (Emerald) -->
                  <div
                    :style="{ width: `${chartYieldChildPct}%` }"
                    class="bg-emerald-500 hover:bg-emerald-600 transition-all duration-300 relative group cursor-help"
                    :title="`Output Child: ${currentLotChildNettoSum.toFixed(2)} kg (${chartYieldChildPct.toFixed(1)}%)`"
                  ></div>

                  <!-- Segment 2: Sisa Jumbo Residual (Cyan) -->
                  <div
                    :style="{ width: `${chartYieldSisaPct}%` }"
                    class="bg-cyan-500 hover:bg-cyan-600 transition-all duration-300 relative group cursor-help"
                    :title="`Sisa Jumbo: ${computedBeratSisaJumbo.toFixed(2)} kg (${chartYieldSisaPct.toFixed(1)}%)`"
                  ></div>

                  <!-- Segment 3: Loss / Defisit (Rose) -->
                  <div
                    v-if="computedWeightDiff > 0"
                    :style="{ width: `${chartYieldLossPct}%` }"
                    class="bg-rose-500 hover:bg-rose-600 transition-all duration-300 relative group cursor-help"
                    :title="`Loss / Selisih Kurang: ${computedWeightDiff.toFixed(2)} kg (${chartYieldLossPct.toFixed(1)}%)`"
                  ></div>

                  <!-- Segment 4: Surplus (Purple) -->
                  <div
                    v-else-if="computedWeightDiff < 0"
                    :style="{ width: `${chartYieldSurplusPct}%` }"
                    class="bg-purple-500 hover:bg-purple-600 transition-all duration-300 relative group cursor-help"
                    :title="`Surplus / Lebih: ${Math.abs(computedWeightDiff).toFixed(2)} kg (${chartYieldSurplusPct.toFixed(1)}%)`"
                  ></div>
                </div>

                <!-- Bar Legend Labels -->
                <div class="flex items-center justify-between text-xs font-mono text-slate-700 pt-0.5 flex-wrap gap-2">
                  <span class="flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-xs bg-emerald-500"></span>
                    <span>Output Child: <strong class="text-emerald-800">{{ currentLotChildNettoSum.toFixed(1) }} kg</strong> ({{ chartYieldChildPct.toFixed(1) }}%)</span>
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-xs bg-cyan-500"></span>
                    <span>Sisa Jumbo: <strong class="text-cyan-800">{{ computedBeratSisaJumbo.toFixed(1) }} kg</strong> ({{ chartYieldSisaPct.toFixed(1) }}%)</span>
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-xs" :class="computedWeightDiff >= 0 ? 'bg-rose-500' : 'bg-purple-500'"></span>
                    <span>{{ computedWeightDiff >= 0 ? 'Loss (Kurang)' : 'Surplus (Lebih)' }}: <strong :class="computedWeightDiff >= 0 ? 'text-rose-700' : 'text-purple-700'">{{ Math.abs(computedWeightDiff).toFixed(1) }} kg</strong> ({{ Math.abs(computedWeightDiffPercent).toFixed(1) }}%)</span>
                  </span>
                </div>
              </div>

              <!-- Balance Stat Box & Tolerance Alert -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                <div class="bg-white p-2.5 rounded-lg border border-slate-200 flex flex-col justify-center shadow-2xs">
                  <div class="text-[10px] text-slate-500 uppercase font-bold">Total Terdata (Netto + Sisa)</div>
                  <div class="text-base font-bold font-mono text-cyan-800 mt-0.5">
                    {{ computedTotalOutputTerdata.toFixed(2) }} <span class="text-xs text-slate-500">kg</span>
                  </div>
                  <div class="text-[10px] text-slate-500 font-mono mt-0.5">dari total masuk {{ computedParentBeratMasuk.toFixed(2) }} kg</div>
                </div>

                <div class="bg-white p-2.5 rounded-lg border border-slate-200 flex flex-col justify-center shadow-2xs">
                  <div class="text-[10px] text-slate-500 uppercase font-bold">Selisih Material (Deviasi)</div>
                  <div class="text-base font-bold font-mono mt-0.5" :class="toleranceStatus.color">
                    {{ weightDiffSign }}{{ Math.abs(computedWeightDiff).toFixed(2) }} <span class="text-xs">kg</span>
                  </div>
                  <div class="text-[10px] font-mono mt-0.5" :class="toleranceStatus.color">
                    {{ computedWeightDiffPercent.toFixed(1) }}% dari Acuan Masuk
                  </div>
                </div>

                <!-- Tolerance Alert Box -->
                <div
                  class="p-2.5 rounded-lg border flex items-start gap-2.5 text-xs transition-all shadow-2xs"
                  :class="toleranceStatus.alertBg"
                >
                  <div class="shrink-0 mt-0.5">
                    <svg v-if="toleranceStatus.icon === 'check'" class="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <svg v-else-if="toleranceStatus.icon === 'alert'" class="w-4 h-4 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    <svg v-else class="w-4 h-4 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  </div>
                  <div>
                    <div class="font-bold uppercase tracking-tight text-[11px]">{{ toleranceStatus.label }}</div>
                    <p class="text-[10.5px] opacity-90 mt-0.5 leading-relaxed">{{ toleranceStatus.description }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Full-Width Card: Finished Child Rolls Output List (Light Theme) -->
            <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div class="flex items-center justify-between border-b border-slate-200 pb-2">
                <span class="font-bold text-slate-800 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                  <span>Daftar Roll Hasil (Output Child)</span>
                </span>
                <span class="text-xs font-bold text-slate-600 font-mono">
                  {{ currentEditingLotNode?.items?.length || 0 }} Roll Terhubung
                </span>
              </div>

              <!-- Modern Child Rolls Table -->
              <div class="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-2xs max-h-72 overflow-y-auto">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider sticky top-0 z-10 border-b border-slate-200">
                    <tr>
                      <th class="px-3 py-2 text-center w-12">Turunan</th>
                      <th class="px-3 py-2">No Lot Akhir</th>
                      <th class="px-3 py-2">Dimensi (L × P)</th>
                      <th class="px-3 py-2 text-right">Netto Aktual</th>
                      <th class="px-3 py-2 w-44">Kontribusi Output</th>
                      <th class="px-3 py-2 text-center w-20">Status QC</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-mono text-[11px]">
                    <tr
                      v-for="(ch, cIdx) in currentEditingLotNode?.items || []"
                      :key="ch.id || ch.uniqId || ch.lotAkhir || cIdx"
                      class="hover:bg-slate-50 transition-colors"
                    >
                      <td class="px-3 py-2 text-center">
                        <span class="inline-flex items-center justify-center min-w-6 px-1.5 py-0.5 rounded bg-slate-100 font-black text-slate-900 border border-slate-300">
                          {{ formatTurunanDisplay(ch.turunan || '-') }}
                        </span>
                      </td>
                      <td class="px-3 py-2 font-bold text-slate-900">
                        {{ ch.lotAkhir || ch.lot }}
                      </td>
                      <td class="px-3 py-2 text-slate-600">
                        {{ ch.width }} mm × {{ ch.length }} M
                      </td>
                      <td class="px-3 py-2 text-right font-black text-slate-900">
                        {{ parseFloat(ch.netto || ch.berat || 0).toFixed(2) }} kg
                      </td>
                      <td class="px-3 py-2">
                        <div class="flex items-center gap-2">
                          <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                            <div
                              class="h-full bg-emerald-500 rounded-full"
                              :style="{ width: `${currentLotChildNettoSum > 0 ? (parseFloat(ch.netto || ch.berat || 0) / currentLotChildNettoSum * 100).toFixed(1) : 0}%` }"
                            ></div>
                          </div>
                          <span class="text-[10px] text-slate-500 font-bold shrink-0 w-9 text-right">
                            {{ currentLotChildNettoSum > 0 ? (parseFloat(ch.netto || ch.berat || 0) / currentLotChildNettoSum * 100).toFixed(1) : 0 }}%
                          </span>
                        </div>
                      </td>
                      <td class="px-3 py-2 text-center">
                        <span class="px-2 py-0.5 rounded text-[9.5px] font-bold inline-block" :class="[
                          ch.status === 'PASS' || ch.status === 'OK' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          ch.status === 'HOLD' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-red-50 text-red-700 border border-red-200'
                        ]">
                          {{ ch.status || 'PASS' }}
                        </span>
                      </td>
                    </tr>
                    <tr v-if="!currentEditingLotNode?.items || currentEditingLotNode.items.length === 0">
                      <td colspan="6" class="px-4 py-6 text-center text-slate-400 italic">
                        Tidak ada data roll child terhubung pada parent lot ini.
                      </td>
                    </tr>
                  </tbody>
                  <tfoot class="bg-slate-50 border-t-2 border-slate-200 font-mono font-bold text-slate-800 text-xs">
                    <tr>
                      <td colspan="3" class="px-3 py-2 text-right font-sans uppercase text-[10.5px]">Total Netto Aktual:</td>
                      <td class="px-3 py-2 text-right font-black text-sm text-emerald-600">{{ currentLotChildNettoSum.toFixed(2) }} kg</td>
                      <td colspan="2" class="px-3 py-2 text-slate-500 text-[10px] font-sans">
                        Rata-rata: {{ currentEditingLotNode?.items?.length ? (currentLotChildNettoSum / currentEditingLotNode.items.length).toFixed(2) : '0.00' }} kg / roll
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          <!-- ══════ TAB UTAMA: SAMBUNGAN & SISA JUMBO & KETERANGAN ALASAN ══════ -->
          <div v-show="activeParentLotTab === 'joint_sisa'" class="space-y-4">
            <!-- 1. KARTU SAMBUNGAN MULTI-PARENT / ROLL JOINT -->
            <div class="p-4 bg-indigo-50/60 border border-indigo-200/90 rounded-xl space-y-3">
              <div class="flex items-center justify-between border-b border-indigo-200/80 pb-2.5 flex-wrap gap-2">
                <div>
                  <span class="font-bold text-indigo-950 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                    <svg class="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                    <span>1. Roll Sambungan / Joint (Input Bahan Masuk)</span>
                  </span>
                  <p class="text-[10.5px] text-indigo-900/80 mt-0.5">
                    Tentukan nomor lot induk utama dan tambahkan roll sambungan jika proses melibatkan penggabungan roll.
                  </p>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="addMultiParentRoll"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <span>+ Tambah Roll Sambungan</span>
                  </button>
                </div>
              </div>

              <!-- Recommendation Banner if found in WIP / Data Roll -->
              <div
                v-if="parentLotForm.recommendedParentRoll"
                class="p-2.5 bg-white border border-amber-200 rounded-lg flex items-center justify-between gap-3 text-xs flex-wrap shadow-2xs"
              >
                <div class="flex items-center gap-2">
                  <span class="text-base">✨</span>
                  <div>
                    <div class="font-bold text-slate-800">
                      Rekomendasi ditemukan di <span class="text-indigo-600 font-black">{{ parentLotForm.recommendedParentRoll.source }}</span>
                    </div>
                    <div class="text-[10.5px] text-slate-500 font-mono">
                      Lot: <strong class="text-slate-800">{{ parentLotForm.recommendedParentRoll.lot }}</strong> • Netto: <strong class="text-emerald-700">{{ parentLotForm.recommendedParentRoll.berat.toFixed(2) }} kg</strong> • SPK: {{ parentLotForm.recommendedParentRoll.spk || '-' }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="parentLotForm.parentBeratAktual = parentLotForm.recommendedParentRoll.berat"
                    class="px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-2xs transition-colors shrink-0 cursor-pointer"
                  >
                    Terapkan Rekomendasi ({{ parentLotForm.recommendedParentRoll.berat.toFixed(1) }} kg)
                  </button>
                  <button
                    type="button"
                    @click="openJointSearchModal(0)"
                    class="px-2 py-1 rounded-md text-[10.5px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors shrink-0 cursor-pointer"
                    title="Cari roll lain di database"
                  >
                    Cari Lain ➔
                  </button>
                </div>
              </div>

              <!-- Daftar Kartu Roll (Parent Utama di Indeks 0 + Roll Sambungan di Bawahnya) -->
              <div class="space-y-3">
                <div
                  v-for="(pRoll, pIdx) in parentLotForm.multiParents"
                  :key="pIdx"
                  class="p-3.5 bg-white border rounded-xl transition-all shadow-2xs"
                  :class="[
                    selectedActiveParentLotIndex === pIdx ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300',
                    pIdx === 0 ? 'border-l-4 border-l-indigo-600' : ''
                  ]"
                >
                  <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 flex-wrap">
                    <!-- Radio Button Selector for Active Parent Lot -->
                    <label class="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="radio"
                        name="activeParentRoll"
                        :checked="selectedActiveParentLotIndex === pIdx"
                        @change="onSelectActiveParentLot(pIdx)"
                        class="w-4 h-4 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span class="font-bold text-xs" :class="selectedActiveParentLotIndex === pIdx ? 'text-indigo-950 font-black' : 'text-slate-700'">
                        {{ pIdx === 0 ? 'Parent Utama (Jumbo Awal)' : `Roll Sambungan #${pIdx}` }}
                      </span>
                      <span v-if="pIdx === 0" class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        Induk Utama
                      </span>
                      <span v-else class="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Joint Roll
                      </span>
                      <span v-if="selectedActiveParentLotIndex === pIdx" class="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                        Aktif
                      </span>
                    </label>

                    <div class="flex items-center gap-2 flex-wrap">
                      <!-- Quick recommendation button -->
                      <button
                        type="button"
                        @click="openJointSearchModal(pIdx)"
                        class="px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                        :title="pIdx === 0 ? 'Ambil spesifikasi & berat aktual Parent Utama dari WIP / Data Roll' : 'Pilih roll asal sambungan dari database WIP / Data Roll'"
                      >
                        <svg class="w-3 h-3 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <span>Pilih dari WIP / Data Roll</span>
                      </button>

                      <span class="text-xs font-mono text-slate-600">
                        Berat: <strong class="text-slate-900">{{ pRoll.berat ? parseFloat(pRoll.berat).toFixed(2) + ' kg (Aktual)' : calculateBeratTeori(pRoll.thickness || parentLotForm.thickness, pRoll.width || parentLotForm.parentWidth, pRoll.meter, parentLotForm.parentDensity).toFixed(2) + ' kg (Teori)' }}</strong>
                      </span>

                      <!-- Parent Utama (Indeks 0) TIDAK BISA DIHAPUS, Roll Sambungan (>0) BISA DIHAPUS -->
                      <div v-if="pIdx === 0" class="px-2 py-1 text-slate-400 bg-slate-100 rounded text-[10.5px] flex items-center gap-1 cursor-not-allowed select-none" title="Parent utama tidak dapat dihapus, hanya dapat diedit">
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        <span>Permanen</span>
                      </div>
                      <button
                        v-else
                        type="button"
                        @click="removeMultiParentRoll(pIdx)"
                        class="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Hapus roll sambungan ini"
                      >
                        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-6 gap-2.5 pt-2.5 text-xs">
                    <div class="sm:col-span-2">
                      <label class="text-[10.5px] font-bold text-slate-600 mb-0.5 block flex items-center justify-between">
                        <span>{{ pIdx === 0 ? 'No Lot Induk Utama' : 'No Lot Sambungan' }}</span>
                        <span class="text-[9.5px] text-indigo-600 cursor-pointer hover:underline font-bold" @click="openJointSearchModal(pIdx)">🔍 Rekomendasi</span>
                      </label>
                      <div class="relative">
                        <input
                          v-model="pRoll.lotNo"
                          @input="onMultiParentFieldChange(pIdx, 'lotNo')"
                          type="text"
                          class="w-full pl-2.5 pr-7 py-1.5 border border-slate-300 rounded-lg font-mono font-bold uppercase text-slate-900 bg-slate-50 focus:bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                          :placeholder="pIdx === 0 ? 'No Lot Utama' : 'No Lot Sambungan'"
                        />
                        <button
                          type="button"
                          @click="openJointSearchModal(pIdx)"
                          class="absolute right-1.5 top-1.5 text-slate-400 hover:text-indigo-600 cursor-pointer"
                          title="Cari Rekomendasi Lot"
                        >
                          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label class="text-[10.5px] font-bold text-slate-600 mb-0.5 block">No SPK</label>
                      <input v-model="pRoll.spk" @input="onMultiParentFieldChange(pIdx, 'spk')" type="text" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-slate-900 uppercase outline-none focus:ring-1 focus:ring-indigo-500" placeholder="SPK" />
                    </div>

                    <div>
                      <label class="text-[10.5px] font-bold text-slate-600 mb-0.5 block">Lebar (mm)</label>
                      <input v-model="pRoll.width" @input="onMultiParentFieldChange(pIdx, 'width')" type="number" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-slate-900 outline-none focus:ring-1 focus:ring-indigo-500" placeholder="Width" />
                    </div>

                    <div>
                      <label class="text-[10.5px] font-bold text-slate-600 mb-0.5 block">Panjang (M)</label>
                      <input v-model="pRoll.meter" @input="onMultiParentFieldChange(pIdx, 'meter')" type="number" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-slate-900 outline-none focus:ring-1 focus:ring-indigo-500" placeholder="Meter" />
                    </div>

                    <div>
                      <label class="text-[10.5px] font-bold text-slate-600 mb-0.5 block">Berat (kg)</label>
                      <input
                        v-model="pRoll.berat"
                        @input="onMultiParentFieldChange(pIdx, 'berat')"
                        type="number"
                        step="0.1"
                        class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 outline-none focus:ring-1 focus:ring-indigo-500"
                        :placeholder="`Teori: ${calculateBeratTeori(pRoll.thickness || parentLotForm.thickness, pRoll.width || parentLotForm.parentWidth, pRoll.meter, parentLotForm.parentDensity).toFixed(1)}`"
                      />
                    </div>

                    <div class="sm:col-span-6">
                      <label class="text-[10.5px] font-bold text-slate-600 mb-0.5 block">Keterangan Asal Sambungan / Catatan Roll</label>
                      <input v-model="pRoll.note" type="text" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs outline-none focus:ring-1 focus:ring-indigo-500" :placeholder="pIdx === 0 ? 'Contoh: Parent Utama (Roll Jumbo dari Casting)' : `Contoh: Sambungan dari Lot X sisa shift kemarin`" />
                    </div>
                  </div>
                </div>

                <!-- Ajakan Tambah Roll Sambungan jika baru ada Parent Utama saja -->
                <div v-if="parentLotForm.multiParents && parentLotForm.multiParents.length <= 1" class="p-3 bg-white border border-dashed border-indigo-200 rounded-xl text-center flex items-center justify-between flex-wrap gap-2">
                  <span class="text-xs text-indigo-950 font-bold">Perlu menyambung roll lain untuk parent ini?</span>
                  <button
                    type="button"
                    @click="addMultiParentRoll"
                    class="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer shadow-2xs inline-flex items-center gap-1.5 transition-colors"
                  >
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <span>+ Tambah Roll Sambungan (Joint)</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- 2. KARTU SISA JUMBO & KETERANGAN ALASAN SISA -->
            <div class="p-4 bg-cyan-50/70 border border-cyan-200/90 rounded-xl space-y-3">
              <div class="flex items-center justify-between border-b border-cyan-200/80 pb-2">
                <span class="font-bold text-cyan-950 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                  <svg class="w-4 h-4 text-cyan-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  <span>2. Sisa Jumbo Roll & Keterangan Alasan</span>
                </span>
                <span class="text-xs font-mono font-bold text-cyan-900 bg-white/80 px-2 py-0.5 rounded border border-cyan-200">
                  Konversi: <strong class="text-sm text-cyan-950">{{ computedBeratSisaJumbo.toFixed(2) }} kg</strong>
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                <!-- Sisa Meter Input -->
                <div class="sm:col-span-5 space-y-1">
                  <label class="block font-bold text-cyan-950 text-xs">
                    Panjang Sisa Jumbo Roll (Meter)
                  </label>
                  <div class="relative">
                    <input
                      v-model="parentLotForm.sisaMeter"
                      type="number"
                      step="any"
                      min="0"
                      class="w-full px-3.5 py-2 border border-cyan-300 rounded-lg font-mono font-black text-cyan-950 bg-white focus:ring-2 focus:ring-cyan-500 outline-none text-sm pr-14"
                      placeholder="0"
                    />
                    <span class="absolute right-3 top-2 text-cyan-700 font-bold font-mono text-xs">Meter</span>
                  </div>
                  <span class="text-[10px] text-cyan-800/80 block">
                    Rumus: {{ parentLotForm.thickness || 0 }}MC × {{ parentLotForm.parentWidth || 0 }}mm × {{ parentLotForm.sisaMeter || 0 }}M × {{ parentLotForm.parentDensity }} = <strong>{{ computedBeratSisaJumbo.toFixed(2) }} kg</strong>
                  </span>
                </div>

                <!-- Sisa Note Textarea & Quick Tags -->
                <div class="sm:col-span-7 space-y-1.5">
                  <label class="block font-bold text-cyan-950 text-xs flex items-center justify-between">
                    <span>Keterangan Alasan Sisa Jumbo</span>
                    <span class="text-[10px] text-cyan-700 font-normal">Klik tag di bawah untuk isi cepat</span>
                  </label>
                  <input
                    v-model="parentLotForm.sisaNote"
                    type="text"
                    class="w-full px-3 py-2 border border-cyan-300 rounded-lg text-xs text-slate-800 bg-white focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="Contoh: Order SPK terpenuhi, roll sisa disimpan di staging WIP..."
                  />
                  <!-- Quick Tag Buttons -->
                  <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
                    <button
                      v-for="tag in quickSisaTags"
                      :key="tag"
                      type="button"
                      @click="applySisaNoteTag(tag)"
                      class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/90 hover:bg-cyan-100 text-cyan-900 border border-cyan-300 transition-colors cursor-pointer shadow-2xs"
                    >
                      + {{ tag }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. KARTU IDENTITAS MASTER FILM & DIMENSI TEKNIS -->
            <div class="p-4 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
              <div class="flex items-center justify-between border-b border-slate-200 pb-2">
                <span class="font-bold text-slate-800 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                  <span>3. Identitas Master Film & Dimensi Teknis</span>
                </span>
                <span class="text-[10.5px] text-slate-500 font-mono">Diterapkan ke seluruh roll anak</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <!-- NO LOT INDUK -->
                <div class="sm:col-span-2">
                  <label class="block font-bold text-slate-700 mb-1 text-xs">
                    No Lot Induk Aktif <span class="text-red-500">*</span>
                  </label>
                  <input
                    v-model="parentLotForm.newLot"
                    type="text"
                    required
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-black text-slate-900 uppercase focus:ring-1 focus:ring-slate-900 outline-none bg-white text-sm"
                    placeholder="No Lot Induk"
                  />
                </div>

                <!-- NO SPK -->
                <div>
                  <label class="block font-bold text-slate-700 mb-1 text-xs">No SPK</label>
                  <input
                    v-model="parentLotForm.spk"
                    @input="parentLotForm.spk = (parentLotForm.spk || '').toUpperCase()"
                    type="text"
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 uppercase focus:ring-1 focus:ring-slate-900 outline-none bg-white text-xs"
                    placeholder="SPK"
                  />
                </div>

                <!-- THICKNESS -->
                <div>
                  <label class="block font-bold text-slate-700 mb-1 text-xs">Thickness (MC) <span class="text-red-500">*</span></label>
                  <div class="relative">
                    <input
                      v-model="parentLotForm.thickness"
                      type="number"
                      step="any"
                      required
                      class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-black text-slate-900 focus:ring-1 focus:ring-slate-900 outline-none bg-white pr-8 text-xs"
                      placeholder="20"
                    />
                    <span class="absolute right-2.5 top-2 text-slate-400 font-bold font-mono text-[10px]">MC</span>
                  </div>
                </div>

                <!-- JENIS FILM -->
                <div>
                  <label class="block font-bold text-slate-700 mb-1 text-xs">Jenis Film <span class="text-red-500">*</span></label>
                  <select
                    v-model="parentLotForm.jenis"
                    @change="onParentJenisChange"
                    required
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 bg-white focus:ring-1 focus:ring-slate-900 outline-none text-xs"
                  >
                    <option v-for="j in jenisOptions" :key="j" :value="j">{{ j }}</option>
                  </select>
                </div>

                <!-- KODE FORMULA -->
                <div>
                  <label class="block font-bold text-slate-700 mb-1 text-xs">Kode / Tipe</label>
                  <input
                    v-model="parentLotForm.kode"
                    type="text"
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 uppercase focus:ring-1 focus:ring-slate-900 outline-none bg-white text-xs"
                    placeholder="L01"
                  />
                </div>

                <!-- LEBAR PARENT -->
                <div>
                  <label class="block font-bold text-slate-700 mb-1 text-xs">Lebar Parent (mm) <span class="text-red-500">*</span></label>
                  <input
                    v-model="parentLotForm.parentWidth"
                    @input="onParentWidthChange"
                    type="number"
                    step="any"
                    required
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-black text-slate-900 bg-white outline-none focus:ring-1 focus:ring-slate-900 text-xs"
                    placeholder="2220"
                  />
                </div>

                <!-- PANJANG PARENT -->
                <div>
                  <label class="block font-bold text-slate-700 mb-1 text-xs">Panjang Parent (M) <span class="text-red-500">*</span></label>
                  <input
                    v-model="parentLotForm.parentMeter"
                    type="number"
                    step="any"
                    required
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-black text-slate-900 bg-white outline-none focus:ring-1 focus:ring-slate-900 text-xs"
                    placeholder="2500"
                  />
                </div>
              </div>

              <!-- Trim Slitting Info jika bukan Rewind -->
              <div v-if="parentLotForm.mesin !== 'REWIND'" class="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs flex-wrap gap-2">
                <div class="flex items-center gap-2">
                  <span class="text-slate-500 font-bold">Kalkulasi Pisau:</span>
                  <span class="px-2 py-0.5 bg-slate-100 rounded font-mono font-bold text-slate-800">Pisau: {{ parentLotForm.chartinganBaseWidth }} mm</span>
                  <span class="font-bold text-slate-400">+</span>
                  <span class="px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-900 rounded font-mono font-bold">Trim: {{ parentLotForm.trim || 0 }} mm</span>
                  <span class="font-bold text-slate-400">=</span>
                  <span class="px-2 py-0.5 bg-slate-800 text-white rounded font-mono font-bold">Parent: {{ parentLotForm.parentWidth }} mm</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <label class="text-[11px] font-bold text-slate-600">Edit Trim (mm):</label>
                  <input
                    v-model="parentLotForm.trim"
                    @input="onTrimChange"
                    type="number"
                    step="any"
                    class="w-16 px-2 py-1 border border-slate-300 rounded font-mono font-bold text-center text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- ══════ TAB 3: MESIN CASTING / RESIN CONSUMPTION RECIPE ══════ -->
          <div v-show="activeParentLotTab === 'casting'" class="space-y-4">
            <div class="p-4 bg-amber-50/60 border border-amber-200/90 rounded-xl space-y-3">
              <div class="flex items-center justify-between border-b border-amber-200/80 pb-2 flex-wrap gap-2">
                <div>
                  <span class="font-bold text-amber-950 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7.31L4.69 18.5a2 2 0 0 0 1.71 3h11.2a2 2 0 0 0 1.71-3L14 9.31V2"></path></svg>
                    <span>Resep & Konsumsi Biji Plastik (Resin Batch)</span>
                  </span>
                  <p class="text-[10.5px] text-amber-900/80 mt-0.5">Catat seluruh konsumsi bahan baku per layer (Core, Skin, MB, Regrind).</p>
                </div>

                <button
                  type="button"
                  @click="addResinItem"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-2xs cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  <span>Tambah Komponen Resin</span>
                </button>
              </div>

              <div class="space-y-2">
                <div
                  v-for="(rItem, rIdx) in parentLotForm.resinConsumptions"
                  :key="rIdx"
                  class="p-3 bg-white border border-amber-200 rounded-lg grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center text-xs shadow-2xs"
                >
                  <div>
                    <label class="text-[10px] font-bold text-slate-500 mb-0.5 block">Nama Resin / Layer</label>
                    <input v-model="rItem.name" type="text" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-bold text-slate-900 outline-none focus:ring-1 focus:ring-amber-500" placeholder="PP Core Layer" />
                  </div>
                  <div>
                    <label class="text-[10px] font-bold text-slate-500 mb-0.5 block">Kode / Lot Resin</label>
                    <input v-model="rItem.lot" type="text" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono uppercase text-slate-900 outline-none focus:ring-1 focus:ring-amber-500" placeholder="Lot Resin" />
                  </div>
                  <div>
                    <label class="text-[10px] font-bold text-slate-500 mb-0.5 block">Berat Masuk (kg)</label>
                    <input v-model="rItem.weight" type="number" step="0.1" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 outline-none focus:ring-1 focus:ring-amber-500" placeholder="Kg" />
                  </div>
                  <div class="flex items-center justify-end pt-2 sm:pt-4">
                    <button type="button" @click="removeResinItem(rIdx)" class="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer" title="Hapus komponen ini">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                </div>

                <div class="text-right text-xs font-bold text-amber-900 pt-2 border-t border-amber-200">
                  Total Resin Terpakai: <span class="font-mono text-base font-black text-amber-950">{{ totalResinWeight.toFixed(2) }} kg</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer Action Buttons (100% Light Theme) -->
          <div class="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              @click="showParentLotModal = false"
              :disabled="isSavingParentLot"
              class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border border-slate-200"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="isSavingParentLot"
              class="px-6 py-2.5 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <svg v-if="isSavingParentLot" class="w-4 h-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>{{ isSavingParentLot ? 'Menyimpan...' : 'Simpan Perubahan Parent Lot' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL REKOMENDASI / CARI ROLL SAMBUNGAN (WIP & DATA ROLL) -->
    <teleport to="body">
      <div
        v-if="showJointSearchModal"
        class="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-zinc-950/75 backdrop-blur-sm animate-fade-in"
        style="z-index: 9999;"
        @click.self="showJointSearchModal = false"
      >
        <div class="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden" @click.stop>
          <!-- Header -->
          <div class="px-5 py-3.5 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
              </div>
              <div>
                <h4 class="text-xs font-black text-zinc-900 uppercase">
                  {{ targetJointRollIndex === 0 ? 'Pilih Rekomendasi Parent Utama (Roll 1)' : 'Pilih Rekomendasi Roll Sambungan' }}
                </h4>
                <p class="text-[10.5px] text-zinc-500 font-mono">
                  {{ targetJointRollIndex === 0 ? 'Untuk Parent Utama (Jumbo Awal)' : `Untuk Roll Sambungan #${targetJointRollIndex}` }}
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="showJointSearchModal = false"
              class="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-200/60 transition-colors cursor-pointer"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <!-- Search Input & Source Switcher -->
          <div class="p-4 border-b border-zinc-200 bg-white space-y-2.5 shrink-0">
            <div class="relative">
              <input
                v-model="jointSearchQuery"
                type="text"
                class="w-full pl-9 pr-8 py-2 border border-zinc-300 rounded-xl text-xs font-mono font-bold uppercase placeholder:font-normal focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Cari No Lot atau SPK roll asal..."
                autofocus
              />
              <svg class="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <button
                v-if="jointSearchQuery"
                type="button"
                @click="jointSearchQuery = ''"
                class="absolute right-2.5 top-2 text-zinc-400 hover:text-zinc-700 text-xs font-bold cursor-pointer"
                title="Bersihkan kata kunci"
              >
                ✕
              </button>
            </div>
            
            <div class="flex items-center gap-1.5 text-xs">
              <span class="text-[10.5px] text-zinc-500 font-bold mr-1">Sumber:</span>
              <button
                type="button"
                @click="jointSearchSource = 'ALL'"
                class="px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all cursor-pointer"
                :class="jointSearchSource === 'ALL' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'"
              >
                Semua
              </button>
              <button
                type="button"
                @click="jointSearchSource = 'WIP'"
                class="px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all cursor-pointer"
                :class="jointSearchSource === 'WIP' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'"
              >
                WIP Jumbo
              </button>
              <button
                type="button"
                @click="jointSearchSource = 'DATA_ROLL'"
                class="px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all cursor-pointer"
                :class="jointSearchSource === 'DATA_ROLL' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'"
              >
                Data Roll
              </button>
              <span class="ml-auto text-[10px] font-mono text-zinc-400">Ditemukan {{ jointMatchedRolls.length }} roll</span>
            </div>
          </div>

          <!-- Roll Results List -->
          <div class="flex-1 overflow-y-auto p-3 space-y-2">
            <div
              v-for="(match, mIdx) in jointMatchedRolls"
              :key="mIdx"
              @click="selectJointRollRecommendation(match)"
              class="p-3 bg-white border border-zinc-200 hover:border-indigo-500 hover:bg-indigo-50/30 rounded-xl transition-all cursor-pointer group shadow-2xs"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="font-mono font-black text-xs text-zinc-900 group-hover:text-indigo-900">
                    {{ match.lot }}
                  </span>
                  <span class="px-1.5 py-0.2 rounded text-[9.5px] font-bold uppercase" :class="match.source === 'WIP' ? 'bg-sky-50 text-sky-800 border border-sky-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'">
                    {{ match.source }}
                  </span>
                </div>
                <div class="font-mono font-black text-xs text-emerald-600">
                  {{ match.berat > 0 ? `${match.berat.toFixed(2)} kg` : 'Netto -' }}
                </div>
              </div>
              <div class="flex items-center justify-between gap-2 text-[11px] text-zinc-500 font-mono mt-1">
                <div>SPK: <strong class="text-zinc-700">{{ match.spk || '-' }}</strong> • {{ match.jenis }} {{ match.thickness ? match.thickness + 'MC' : '' }}</div>
                <div>{{ match.width }} mm × {{ match.meter }} M</div>
              </div>
            </div>

            <div v-if="jointMatchedRolls.length === 0" class="p-8 text-center text-zinc-400 text-xs italic">
              Tidak ada data roll yang cocok dengan kata kunci "{{ jointSearchQuery }}".
            </div>
          </div>
        </div>
      </div>
    </teleport>

    <!-- MODAL ATUR KOLOM TABEL (COLUMN VISIBILITY SETTINGS) -->
    <LabelColumnModal
      v-model="showColumnModal"
      :column-list="columnList"
      :visible-columns="visibleColumns"
      @save="saveColumnSettings"
      @reset="resetColumns"
      @toggle-all="toggleAllColumns"
    />

    <!-- MODAL MENU AKSI BARIS (MINIMALIST SLEEK CONTEXT CARD) -->
    <LabelRowActionModal
      v-model="showRowActionModal"
      :item="selectedRowItem"
      @action="handleRowAction"
    />

    <!-- COMPACT & ORGANIZED MODAL: Form Tambah / Edit Label -->
    <teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-slate-900/65 backdrop-blur-xs font-sans select-none">
        <div class="bg-white rounded-2xl shadow-2xl max-w-5xl w-full p-3 sm:p-4 flex flex-col max-h-[98vh] border border-slate-200">
          <!-- Modal Header (Compact) -->
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 shrink-0">
            <div class="flex items-center gap-2">
              <span class="text-base">🏷️</span>
              <h3 class="text-sm sm:text-base font-black text-slate-900">
                {{ isEditing ? 'Edit Data Label' : 'Tambah Data Label' }}
              </h3>
            </div>
            <button @click="closeModal" class="text-slate-400 hover:text-slate-700 font-bold text-base p-1 cursor-pointer">✕</button>
          </div>

          <!-- Modal Form Body (Ultra-Compact 4-Zone Color Palette, Zero-Scroll on Standard Displays) -->
          <form @submit.prevent="handleFormSubmit" class="mt-2 space-y-2 overflow-y-auto pr-0.5 flex-1 text-xs">
            
            <!-- 1. MASTER LOT & SPESIFIKASI BAHAN (SOFT SKY BLUE PALETTE) -->
            <div class="p-2 sm:p-2.5 bg-sky-50/75 rounded-xl border border-sky-200/80 shadow-2xs space-y-1.5">
              <div class="flex items-center justify-between pb-1 border-b border-sky-200/60">
                <div class="flex items-center gap-1.5">
                  <span class="w-4 h-4 rounded-full bg-sky-600 text-white font-black text-[9px] flex items-center justify-center">1</span>
                  <h4 class="font-extrabold text-sky-950 uppercase tracking-wide text-[11px]">Master Lot & Identitas Bahan</h4>
                </div>
                <span class="text-[9.5px] text-sky-700 font-medium">Acuan Stok WIP Jumbo</span>
              </div>

              <!-- Baris No Lot Utama & Rekomendasi WIP -->
              <div class="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
                <div class="md:col-span-6 relative">
                  <div class="flex items-center justify-between mb-1 gap-1 flex-wrap">
                    <label class="block font-bold text-sky-950 text-[11px]">
                      {{ lotSearchSource === 'DATA_ROLL' ? 'No Lot Data Roll' : 'No Lot WIP' }} <span class="text-red-500">*</span>
                    </label>
                    <div class="flex items-center gap-1.5">
                      <!-- Toggle Mode Pencarian No Lot: WIP vs Data Roll -->
                      <div class="inline-flex items-center bg-sky-100/90 p-0.5 rounded-lg border border-sky-300 text-[9.5px]">
                        <button
                          type="button"
                          @click="setLotSearchSource('WIP')"
                          :class="[
                            'px-2 py-0.5 rounded-md font-extrabold transition-all cursor-pointer flex items-center gap-1',
                            lotSearchSource === 'WIP'
                              ? 'bg-blue-600 text-white shadow-2xs'
                              : 'text-sky-900 hover:text-black hover:bg-sky-200/60'
                          ]"
                          title="Mode Pencarian: Stok WIP Jumbo (Default Slitting)"
                        >
                          <span>🏭 WIP Jumbo</span>
                        </button>
                        <button
                          type="button"
                          @click="setLotSearchSource('DATA_ROLL')"
                          :class="[
                            'px-2 py-0.5 rounded-md font-extrabold transition-all cursor-pointer flex items-center gap-1',
                            lotSearchSource === 'DATA_ROLL'
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : 'text-indigo-900 hover:text-black hover:bg-indigo-200/60'
                          ]"
                          title="Mode Pencarian: Identitas Data Roll (Default Rewind)"
                        >
                          <span>📊 Data Roll</span>
                        </button>
                      </div>

                      <!-- Tombol Buka Rekomendasi Langsung -->
                      <button
                        type="button"
                        @click="openRecommendationModal"
                        class="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer shadow-2xs flex items-center gap-1 transition-all"
                        :title="`Cari / Buka seluruh daftar rekomendasi ${lotSearchSource === 'DATA_ROLL' ? 'Data Roll' : 'WIP'}`"
                      >
                        <span>🔍</span> Cari
                      </button>
                    </div>
                  </div>

                  <div class="relative">
                    <input
                      v-model="form.lot"
                      @input="handleLotInput"
                      required
                      :placeholder="lotSearchSource === 'DATA_ROLL' ? 'Contoh: M07210726A210/D108/J101' : 'Contoh: M01240826C101'"
                      :class="[
                        'w-full px-2.5 py-1 text-xs border rounded-lg bg-white font-mono font-bold outline-none uppercase shadow-2xs transition-all',
                        lotMismatch ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500' : 'border-sky-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500'
                      ]"
                    />
                    <button
                      v-if="form.lot"
                      type="button"
                      @click="form.lot = ''; selectedWipRoll = null"
                      class="absolute right-2 top-1.5 text-zinc-400 hover:text-zinc-700 text-xs font-bold cursor-pointer"
                      title="Hapus input lot"
                    >
                      ✕
                    </button>
                  </div>

                  <!-- Visual Format Preview (Print Preview Formatted Lot) -->
                  <div v-if="form.lot" class="mt-1 flex items-center gap-1.5 flex-wrap">
                    <span class="text-[9.5px] text-sky-800 font-bold">Visual Label:</span>
                    <span class="font-mono font-bold text-[10px] bg-white text-sky-950 px-1.5 py-0.2 rounded border border-sky-300 shadow-2xs">
                      {{ formatLotVisual(form.lot, form.supplier) }}
                    </span>
                  </div>

                  <!-- Tombol Rekomendasi (HANYA MUNCUL JIKA LOT TERDAFTAR / COCOK) -->
                  <div v-if="hasRecommendations" class="mt-1 flex items-center justify-between gap-1 flex-wrap animate-fade-in">
                    <button
                      type="button"
                      @click="openRecommendationModal"
                      :class="[
                        'w-full text-[10.5px] font-black px-2 py-0.5 rounded-lg flex items-center justify-between transition-all cursor-pointer shadow-xs border',
                        lotSearchSource === 'DATA_ROLL'
                          ? 'text-indigo-900 hover:text-white bg-indigo-100 hover:bg-indigo-600 border-indigo-300 hover:border-indigo-700'
                          : 'text-sky-900 hover:text-white bg-sky-100 hover:bg-sky-600 border-sky-300 hover:border-sky-700'
                      ]"
                      :title="`Klik untuk membuka tabel rekomendasi ${lotSearchSource === 'DATA_ROLL' ? 'Data Roll' : 'roll WIP'} yang cocok`"
                    >
                      <span class="flex items-center gap-1">
                        <span>💡</span>
                        <span>Rekomendasi {{ lotSearchSource === 'DATA_ROLL' ? 'Data Roll' : 'WIP' }} (<strong>{{ activeMatchedRolls.length }} Roll</strong>)</span>
                      </span>
                      <span :class="[
                        'text-[9.5px] font-mono px-1 py-0.2 rounded font-bold',
                        lotSearchSource === 'DATA_ROLL' ? 'bg-indigo-200 text-indigo-950' : 'bg-sky-200 text-sky-950'
                      ]">Buka Tabel ➔</span>
                    </button>
                  </div>

                  <!-- Warning Kecil Jika No Lot Tidak Terdaftar -->
                  <p
                    v-if="isLotUnregistered"
                    class="text-[10px] text-amber-800 font-semibold mt-0.5 bg-amber-50 border border-amber-300 px-1.5 py-0.5 rounded flex items-start gap-1 leading-tight animate-fade-in"
                  >
                    <span class="text-[11px] shrink-0">⚠️</span>
                    <span>No. Lot <strong>{{ form.lot }}</strong> tidak terdaftar di {{ lotSearchSource === 'DATA_ROLL' ? 'Identitas Data Roll' : 'Stok WIP Jumbo Aktif' }}.</span>
                  </p>

                  <p v-if="lotMismatch" class="text-[9.5px] text-red-600 mt-0.5 leading-tight font-medium">
                    3 huruf awal (<strong>{{ form.lot.substring(0, 3) }}</strong>) ≠ formula (Khusus INHOUSE).
                  </p>
                </div>

                <div class="md:col-span-3">
                  <label class="block font-bold text-sky-950 mb-0.5 text-[11px]">Formula (Kode Film) <span class="text-red-500">*</span></label>
                  <input
                    v-model="form.kode"
                    @input="handleFormulaInput"
                    required
                    placeholder="M01"
                    :class="[
                      'w-full px-2 py-1 text-xs border rounded-lg bg-white font-mono font-bold outline-none uppercase shadow-2xs',
                      lotMismatch ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500' : 'border-sky-300 focus:ring-1 focus:ring-sky-500'
                    ]"
                  />
                  <div v-if="selectedKodeInfo" class="mt-0.5 px-1 py-0.2 bg-white border border-sky-200 rounded flex items-center justify-between gap-1">
                    <span class="text-[9px] text-sky-800 font-medium truncate">{{ selectedKodeInfo.keterangan || selectedKodeInfo.tipeBahan }}</span>
                    <span class="text-[9px] font-black text-sky-950 shrink-0">ρ {{ selectedKodeInfo.density }}</span>
                  </div>
                </div>

                <div class="md:col-span-3">
                  <label class="block font-bold text-sky-950 mb-0.5 text-[11px]">No. SPK <span class="text-red-500">*</span></label>
                  <input
                    v-model="form.spk"
                    @input="form.spk = (form.spk || '').toUpperCase()"
                    required
                    placeholder="No. SPK"
                    class="w-full px-2 py-1 text-xs border border-sky-300 rounded-lg outline-none bg-white font-mono font-semibold focus:ring-1 focus:ring-sky-500 shadow-2xs uppercase"
                  />
                </div>
              </div>

              <!-- Baris Supplier, Jenis, Type -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-2 pt-0.5">
                <div>
                  <label class="block font-bold text-sky-950 mb-0.5 text-[11px]">Supplier <span class="text-slate-400 font-normal">(Tanpa Spasi)</span></label>
                  <input
                    v-model="form.supplier"
                    @input="form.supplier = (form.supplier || '').replace(/\s+/g, '').toUpperCase(); syncFormulaConfigs(); handleLotInput()"
                    placeholder="INHOUSE / Vendor..."
                    class="w-full px-2 py-1 text-xs border border-sky-300 rounded-lg outline-none bg-white font-medium focus:ring-1 focus:ring-sky-500 font-mono uppercase"
                  />
                </div>
                <div>
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="block font-bold text-sky-950 text-[11px]">Jenis Film <span class="text-red-500">*</span></label>
                    <label class="inline-flex items-center gap-1 cursor-pointer select-none text-[10px] font-bold text-sky-900" title="Gunakan nama alias film pada preview dan cetak label">
                      <input
                        type="checkbox"
                        v-model="useFilmAlias"
                        class="w-3.5 h-3.5 text-sky-600 rounded cursor-pointer accent-sky-600"
                      />
                      <span>Gunakan Alias</span>
                    </label>
                  </div>
                  <select v-model="form.jenisKey" @change="handleJenisKeyChange" required class="w-full px-2 py-1 text-xs border border-sky-300 rounded-lg outline-none bg-white font-bold">
                    <option value="">— Pilih Jenis —</option>
                    <option v-for="opt in jenisDisplayOptions" :key="opt.key" :value="opt.key">{{ opt.label }}</option>
                  </select>
                </div>
                <div>
                  <label class="block font-bold text-sky-950 mb-0.5 text-[11px]">Type <span class="text-red-500">*</span></label>
                  <select v-model="form.type" @change="handleTypeChange" required class="w-full px-2 py-1 text-xs border border-sky-300 rounded-lg outline-none bg-white font-medium">
                    <option v-for="jb in jenisBahanOptions" :key="jb" :value="jb.toUpperCase()">{{ jb.toUpperCase() }}</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 2. OPERASIONAL MESIN & TURUNAN (SOFT INDIGO PALETTE) -->
            <div class="p-2 sm:p-2.5 bg-indigo-50/75 rounded-xl border border-indigo-200/80 shadow-2xs space-y-1.5">
              <div class="flex items-center justify-between pb-1 border-b border-indigo-200/60">
                <div class="flex items-center gap-1.5">
                  <span class="w-4 h-4 rounded-full bg-indigo-600 text-white font-black text-[9px] flex items-center justify-center">2</span>
                  <h4 class="font-extrabold text-indigo-950 uppercase tracking-wide text-[11px]">Operasional Mesin & Turunan</h4>
                </div>
                <span class="text-[9.5px] text-indigo-700 font-medium">Pelaksana & Pisau Slitting</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
                <!-- Mesin -->
                <div>
                  <label class="block font-bold text-indigo-950 mb-0.5 text-[11px]">Mesin Produksi <span class="text-red-500">*</span></label>
                  <select v-model="form.mesin" @change="onMachineChange" required class="w-full px-2 py-1 text-xs border border-indigo-300 rounded-lg outline-none bg-white font-bold text-indigo-900">
                    <option v-for="m in mesinOptions" :key="m" :value="m">{{ m }}</option>
                  </select>
                </div>

                <!-- Turunan dengan Chartingan ABCD -->
                <div>
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="font-bold text-indigo-950 text-[11px]">Turunan <span class="text-red-500">*</span></label>
                    <div class="flex items-center gap-0.5 text-[9.5px]">
                      <button
                        v-for="ch in activeChartinganList"
                        :key="ch"
                        type="button"
                        @click="applyChartinganToForm(ch)"
                        :class="[
                          'px-1.5 py-0.2 rounded font-mono font-bold text-[9.5px] transition-colors uppercase cursor-pointer shadow-2xs',
                          parseTurunan(form.turunan).chartingan === ch
                            ? 'bg-red-600 text-white shadow-xs'
                            : 'bg-white hover:bg-zinc-200 text-zinc-700 border border-indigo-200'
                        ]"
                        :title="`Ubah chartingan ke ${ch}`"
                      >
                        {{ ch }}
                      </button>
                      <!-- Tombol Kurangi Turunan (▼) -->
                      <button
                        type="button"
                        @click="stepFormTurunan(-1)"
                        class="px-1.5 py-0.2 rounded bg-zinc-800 hover:bg-black text-white text-[9px] font-bold cursor-pointer transition-colors shadow-2xs"
                        title="Kurangi nomor urut turunan (-1)"
                      >
                        ▼
                      </button>
                      <!-- Tombol Tambah Turunan (▲) -->
                      <button
                        type="button"
                        @click="stepFormTurunan(1)"
                        class="px-1.5 py-0.2 rounded bg-zinc-800 hover:bg-black text-white text-[9px] font-bold cursor-pointer transition-colors shadow-2xs"
                        title="Tambah nomor urut turunan (+1)"
                      >
                        ▲
                      </button>
                    </div>
                  </div>

                  <input
                    ref="turunanInputRef"
                    v-model="form.turunan"
                    @input="onTurunanInput"
                    @blur="onTurunanBlur"
                    required
                    :placeholder="form.mesin === 'REWIND' ? 'Contoh: IB02 J101 atau J101' : 'HA01'"
                    class="w-full px-2 py-1 text-xs border border-indigo-300 rounded-lg bg-white font-mono font-bold text-red-600 outline-none uppercase focus:ring-1 focus:ring-red-500"
                  />

                  <div v-if="previousInfo.turunan" class="text-[9.5px] text-zinc-500 italic mt-0.5 flex items-center justify-between">
                    <span>Sebelumnya: <strong class="font-mono text-zinc-800 not-italic">{{ previousInfo.turunan }}</strong></span>
                    <span v-if="form.turunan !== previousInfo.initialSuggestedTurunan" class="text-[9px] text-amber-600 font-bold not-italic">✏️ Diubah</span>
                  </div>
                </div>

                <!-- Operator -->
                <div>
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="font-bold text-indigo-950 text-[11px]">Operator</label>
                    <span
                      v-if="detectedOperator"
                      class="text-[9px] font-black px-1.5 rounded uppercase"
                      :class="detectedOperator.active !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-600'"
                    >
                      {{ detectedOperator.nama }}
                    </span>
                  </div>

                  <select
                    :value="selectedOperatorId"
                    @change="handleOperatorSelect($event.target.value)"
                    class="w-full px-2 py-1 text-xs border border-indigo-300 rounded-lg font-bold text-zinc-800 bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    <option value="" disabled>-- Operator {{ form.mesin }} --</option>
                    <option
                      v-for="op in machineOperators"
                      :key="op.id"
                      :value="op.id"
                    >
                      [{{ op.kodeOperator }}] {{ op.nama }}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 3. DIMENSI, PANJANG & KONDISI JOIN (SOFT EMERALD PALETTE) -->
            <div class="p-2 sm:p-2.5 bg-emerald-50/75 rounded-xl border border-emerald-200/80 shadow-2xs space-y-1.5">
              <div class="flex items-center justify-between pb-1 border-b border-emerald-200/60">
                <div class="flex items-center gap-1.5">
                  <span class="w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center">3</span>
                  <h4 class="font-extrabold text-emerald-950 uppercase tracking-wide text-[11px]">Dimensi, Panjang & Kondisi Join</h4>
                </div>
                <span class="text-[9.5px] text-emerald-700 font-medium">Panjang & Sambungan (Tab Keyboard)</span>
              </div>

              <!-- Info Acuan Jumbo Induk dari Rekomendasi WIP / Data Roll -->
              <div v-if="form.parentWidth || form.parentMeter" class="p-2 bg-sky-50/90 border border-sky-300/80 rounded-lg flex items-center justify-between text-xs animate-fade-in gap-2 shadow-2xs">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-sm shrink-0">🎯</span>
                  <span class="text-sky-950 font-bold text-[10.5px] truncate">
                    Acuan Jumbo Induk: <strong>{{ form.parentWidth || '-' }} mm</strong> × <strong>{{ form.parentMeter || '-' }} M</strong>
                    <span v-if="form.parentBeratAktual" class="text-sky-800 font-normal"> ({{ form.parentBeratAktual }} kg)</span>
                  </span>
                </div>
                <span class="text-[9.5px] text-sky-700 font-semibold shrink-0">Masukkan ukuran potong anak di bawah:</span>
              </div>

              <!-- Baris 1: Dimensi & Panjang + Join Terpadu -->
              <div class="grid grid-cols-1 md:grid-cols-5 gap-2">
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[11px]">Thickness (MC) <span class="text-red-500">*</span></label>
                  <input v-model="form.thickness" @input="updateAutoFields" required placeholder="18" class="w-full px-2 py-1 text-xs border border-emerald-300 rounded-lg outline-none bg-white font-semibold" />
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[11px]">Width (MM) <span class="text-red-500">*</span></label>
                  <input ref="widthInputRef" v-model="form.width" @input="updateAutoFields" required placeholder="1000" class="w-full px-2 py-1 text-xs border border-emerald-300 rounded-lg outline-none bg-white font-semibold" />
                </div>
                <div>
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="block font-bold text-emerald-950 text-[11px]" title="Quantity / Panjang Total Roll">
                      Length (m) <span class="text-red-500">*</span>
                    </label>
                    <span v-if="standardLengthInfo" class="text-[9.5px] font-mono font-bold" :class="isLengthExceedingStandard ? 'text-amber-600 animate-pulse' : 'text-emerald-700'" :title="`Maks Standard: FG=${Number(standardLengthInfo.maxPanjangFg).toLocaleString('id-ID')}m, Jumbo=${Number(standardLengthInfo.maxPanjangJumbo).toLocaleString('id-ID')}m`">
                      Maks: {{ Number(['CASTING', 'METALIZE'].includes(form.mesin) ? standardLengthInfo.maxPanjangJumbo : standardLengthInfo.maxPanjangFg).toLocaleString('id-ID') }}m
                    </span>
                  </div>
                  <input
                    v-model="form.length"
                    @input="updateAutoFields"
                    required
                    placeholder="3000"
                    :class="[
                      'w-full px-2 py-1 text-xs border rounded-lg outline-none bg-white font-bold',
                      isLengthExceedingStandard ? 'border-amber-400 text-amber-900 bg-amber-50/50 focus:ring-1 focus:ring-amber-500' : 'border-emerald-400 text-emerald-900 focus:ring-1 focus:ring-emerald-600'
                    ]"
                  />
                </div>
                <div>
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="block font-bold text-emerald-950 text-[11px]" title="Jumlah sambungan join: maks 5 (misal: 0, 1, 1x, 2)">
                      Joint (Jml)
                    </label>
                    <span class="text-[9.5px] font-bold" :class="isJointExceeding ? 'text-red-600 animate-pulse' : 'text-zinc-400'">
                      (Maks 5)
                    </span>
                  </div>
                  <input
                    v-model="form.joint"
                    @input="onJointInput"
                    @blur="onJointBlur"
                    placeholder="0 / 1x / 2"
                    maxlength="6"
                    class="w-full px-2 py-1 text-xs border rounded-lg outline-none bg-white font-semibold text-center transition-colors"
                    :class="isJointExceeding ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-400 font-bold' : 'border-emerald-300'"
                  />
                  <!-- Smart Warning jika terbalik mengetik angka meteran di kolom joint -->
                  <div v-if="isJointLikelyMeter" class="mt-1 p-1 bg-amber-50 border border-amber-300 rounded text-[9.5px] text-amber-900 flex items-center justify-between gap-1 shadow-2xs">
                    <span class="truncate">⚠️ Meteran {{ form.joint }}m?</span>
                    <button
                      type="button"
                      @click="swapJointToMeter"
                      class="px-1.5 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-900 font-extrabold cursor-pointer shrink-0 transition-colors"
                      title="Pindahkan angka ini ke kolom Meter Join dan set Joint = 1"
                    >
                      ⇄ Pindahkan
                    </button>
                  </div>
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[11px]" title="Posisi meteran join: misal 5000 atau 3000, 8000">
                    Meter Join <span class="text-[9px] font-normal text-zinc-400">(Opsional)</span>
                  </label>
                  <input v-model="form.meter" placeholder="5000 / 3000, 8000" class="w-full px-2 py-1 text-xs border border-emerald-300 rounded-lg outline-none bg-white font-semibold" />
                </div>
              </div>

              <!-- Baris 2: Hasil Auto Netto, Core, PaperCore, Treatment, OD, Jenis Print -->
              <div class="grid grid-cols-2 md:grid-cols-6 gap-1.5 pt-0.5 border-t border-emerald-200/50">
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[10.5px]">Netto (kg)</label>
                  <input :value="form.netto" readonly placeholder="0.00" class="w-full px-1.5 py-0.5 text-xs border border-emerald-200 rounded-lg bg-emerald-100/60 font-bold text-emerald-950" />
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[10.5px]">Core</label>
                  <select
                    v-model.number="form.diameterCore"
                    @change="updateAutoFields"
                    class="w-full px-1.5 py-0.5 text-xs border border-emerald-300 rounded-lg bg-white font-bold text-slate-800"
                  >
                    <option :value="6">6" Standar</option>
                    <option :value="3">3" Kecil</option>
                  </select>
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[10.5px]">Paper Core</label>
                  <input :value="form.paperCore" readonly placeholder="0.00" class="w-full px-1.5 py-0.5 text-xs border border-emerald-200 rounded-lg bg-white font-bold text-slate-800" />
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[10.5px]">Treatment</label>
                  <select v-model="form.treatment" class="w-full px-1 py-0.5 text-xs border border-emerald-300 rounded-lg bg-white font-semibold text-zinc-900">
                    <option value="INSIDE">INSIDE</option>
                    <option value="OUTSIDE">OUTSIDE</option>
                    <option value="BOTHSIDE">BOTHSIDE</option>
                    <option value="NON-TREATMENT">NON-TREATMENT</option>
                  </select>
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[10.5px]">OD + Plasma</label>
                  <input v-model="form.od" :placeholder="form.type === 'METALIZED' ? 'OD2.4+PLASMA' : '-'" class="w-full px-1.5 py-0.5 text-xs border border-emerald-300 rounded-lg bg-white font-mono text-red-600 font-bold" />
                </div>
                <div>
                  <label class="block font-bold text-emerald-950 mb-0.5 text-[10.5px]">Jenis Print</label>
                  <select v-model="form.jenisPrint" class="w-full px-1 py-0.5 text-xs border border-emerald-300 rounded-lg bg-white font-semibold">
                    <option value="FINISH GOODS">FINISH GOODS</option>
                    <option value="B-GRADE">B-GRADE</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 4. IDENTITAS PACK & KETERANGAN / REKOMENDASI AI (SOFT AMBER PALETTE) -->
            <div class="p-2 sm:p-2.5 bg-amber-50/75 rounded-xl border border-amber-200/80 shadow-2xs space-y-1.5">
              <div class="flex items-center justify-between pb-1 border-b border-amber-200/60">
                <div class="flex items-center gap-1.5">
                  <span class="w-4 h-4 rounded-full bg-amber-600 text-white font-black text-[9px] flex items-center justify-center">4</span>
                  <h4 class="font-extrabold text-amber-950 uppercase tracking-wide text-[11px]">Identitas Pack & Keterangan</h4>
                </div>
                <span class="text-[9.5px] text-amber-800 font-medium">Validasi Unik & Alasan Hold/Reject</span>
              </div>

              <!-- Baris 1: Tgl Shift, Manual, Shift, Kode Pack, Sub Kode Pack -->
              <div class="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
                <div class="md:col-span-2">
                  <label class="block font-bold text-amber-950 mb-0.5 text-[10.5px]">Tgl Shift (07:00)</label>
                  <input :value="form.tanggalShift" readonly class="w-full px-1.5 py-0.5 text-[11px] border border-amber-200 rounded-lg bg-white font-medium" />
                </div>
                <div class="md:col-span-2">
                  <label class="block font-bold text-amber-950 mb-0.5 text-[10.5px]">Tgl Manual</label>
                  <input v-model="form.tanggalManual" type="date" @change="updateAutoFields" @input="updateAutoFields" class="w-full px-1 py-0.5 text-[11px] border border-amber-300 rounded-lg bg-white" />
                </div>
                <div class="md:col-span-2">
                  <label class="block font-bold text-amber-950 mb-0.5 text-[10.5px]">Shift</label>
                  <select v-model="form.shift" class="w-full px-1 py-0.5 text-[11px] border border-amber-300 rounded-lg bg-white font-bold text-zinc-800 outline-none">
                    <option value="1">Shift 1</option>
                    <option value="2">Shift 2</option>
                    <option value="3">Shift 3</option>
                    <option value="LS1">LS 1 (Siang)</option>
                    <option value="LS2">LS 2 (Malam)</option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <label class="block font-bold text-amber-950 mb-0.5 text-[10.5px]">Kode Pack</label>
                  <input :value="form.kodePack" readonly class="w-full px-1.5 py-0.5 text-xs border border-amber-200 rounded-lg bg-white font-mono font-bold text-zinc-800" />
                </div>

                <!-- Sub Kode Pack -->
                <div class="md:col-span-4">
                  <label class="block font-bold text-amber-950 mb-0.5 text-[10.5px]">Status & Sub Kode Pack</label>
                  <div class="flex items-center gap-1.5 pt-0.2 flex-wrap">
                    <label class="inline-flex items-center gap-1 cursor-pointer bg-white px-1.5 py-0.5 border border-amber-300 rounded-lg shadow-2xs">
                      <input type="radio" value="numeric" v-model="form.subKodeType" @change="handleSubKode" />
                      <span class="font-bold text-emerald-700 text-[11px]">PASS:</span>
                      <input
                        v-model="form.subKodeNumeric"
                        @input="handleSubKode"
                        @blur="onSubKodeBlur"
                        @change="onSubKodeBlur"
                        :required="form.subKodeType === 'numeric'"
                        maxlength="4"
                        placeholder="0001"
                        :class="[
                          'w-14 px-1 py-0.2 border rounded text-xs text-center font-mono font-bold outline-none shadow-inner',
                          subKodeValidation.isDuplicate ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500' :
                          subKodeValidation.isSkipped ? 'border-amber-400 bg-amber-50 text-amber-900 ring-1 ring-amber-400' :
                          'border-slate-300'
                        ]"
                      />
                    </label>
                    <label class="inline-flex items-center gap-1 cursor-pointer bg-white px-2 py-1 border border-amber-300 rounded-lg shadow-2xs">
                      <input type="radio" value="hold" v-model="form.subKodeType" @change="handleSubKode" />
                      <span class="text-amber-700 font-bold text-[11px]">HOLD</span>
                    </label>
                    <label class="inline-flex items-center gap-1 cursor-pointer bg-white px-2 py-1 border border-amber-300 rounded-lg shadow-2xs">
                      <input type="radio" value="reject" v-model="form.subKodeType" @change="handleSubKode" />
                      <span class="text-red-600 font-bold text-[11px]">REJECT</span>
                    </label>
                  </div>

                  <!-- Warning Double / Lompat -->
                  <p
                    v-if="subKodeValidation.isDuplicate"
                    class="text-[9.5px] font-bold text-red-600 mt-0.5 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded leading-tight animate-fade-in"
                  >
                    {{ subKodeValidation.message }}
                  </p>
                  <p
                    v-else-if="subKodeValidation.isSkipped"
                    class="text-[9.5px] font-bold text-amber-800 mt-0.5 bg-amber-50 border border-amber-300 px-1.5 py-0.2 rounded leading-tight animate-fade-in"
                  >
                    {{ subKodeValidation.message }}
                  </p>
                </div>
              </div>

              <!-- Baris 2: Keterangan Cerdas / Alasan Hold/Reject + Dynamic AI Quick Tags -->
              <div class="pt-0.5">
                <div class="flex items-center justify-between mb-0.5">
                  <label class="font-bold flex items-center gap-1.5 text-[11px] text-amber-950">
                    <span>Keterangan / Alasan Defect:</span>
                    <span
                      v-if="form.subKodeType === 'hold'"
                      class="px-1.5 py-0.2 rounded-full bg-amber-100 border border-amber-300 text-amber-800 font-black text-[9.5px] animate-pulse"
                    >
                      ⚠️ Alasan HOLD Diperlukan
                    </span>
                    <span
                      v-else-if="form.subKodeType === 'reject'"
                      class="px-1.5 py-0.2 rounded-full bg-red-100 border border-red-300 text-red-800 font-black text-[9.5px] animate-pulse"
                    >
                      ⚠️ Alasan REJECT Diperlukan
                    </span>
                  </label>

                  <span class="text-[9.5px] text-amber-800 font-medium hidden md:inline">
                    🤖 Rekomendasi Tag Cepat AI (Klik untuk isi otomatis):
                  </span>
                </div>

                <!-- Peringatan Visual Cerdas: Duplikat dari HOLD diubah ke PASS tapi Keterangan HOLD belum dihapus -->
                <div
                  v-if="showHoldKeteranganAlert"
                  class="mb-2 p-2.5 rounded-xl bg-amber-50 border-2 border-amber-400 shadow-md text-amber-950 flex flex-col gap-1.5 animate-bounce-short"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <span class="text-lg">⚠️</span>
                      <div>
                        <h4 class="text-xs font-black text-amber-950 uppercase tracking-tight">
                          Perhatian: Catatan HOLD Belum Dihapus!
                        </h4>
                        <p class="text-[11px] text-amber-900 leading-tight mt-0.5">
                          Label ini diduplikat dari status <strong>HOLD</strong>. Status sekarang <strong>PASS</strong>, tetapi kolom keterangan masih berisi catatan defect sebelumnya: <em class="font-bold underline decoration-amber-500">"{{ form.keterangan }}"</em>.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      @click="dismissHoldKeteranganAlert"
                      class="text-amber-800 hover:text-amber-950 font-black text-sm px-1.5 py-0.5 rounded cursor-pointer shrink-0"
                      title="Tutup peringatan ini"
                    >
                      ✕
                    </button>
                  </div>
                  <div class="flex items-center gap-2 pt-1 border-t border-amber-200">
                    <button
                      type="button"
                      @click="clearHoldKeteranganNow"
                      class="px-2.5 py-1 rounded-lg text-[10.5px] font-black text-white bg-amber-600 hover:bg-amber-700 shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>🗑️ Bersihkan Keterangan Sekarang</span>
                    </button>
                    <button
                      type="button"
                      @click="dismissHoldKeteranganAlert"
                      class="px-2.5 py-1 rounded-lg text-[10.5px] font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-colors cursor-pointer"
                    >
                      Biarkan & Abaikan
                    </button>
                  </div>
                </div>

                <input
                  v-model="form.keterangan"
                  :placeholder="
                    form.subKodeType === 'hold' ? 'Masukkan alasan HOLD (contoh: Kerut, Bintik, Tebal Tidak Rata, Test Lab)...' :
                    form.subKodeType === 'reject' ? 'Masukkan alasan REJECT (contoh: Putus Terus, Sobek Parah, Garis Pisau)...' :
                    'Catatan opsional...'
                  "
                  :class="[
                    'w-full px-2.5 py-1 text-xs border rounded-lg outline-none transition-all shadow-2xs',
                    showHoldKeteranganAlert ? 'border-amber-500 bg-amber-50/50 text-amber-950 ring-2 ring-amber-400 font-semibold' :
                    form.subKodeType === 'hold' ? 'border-amber-400 bg-white text-amber-950 focus:ring-1 focus:ring-amber-500 font-medium' :
                    form.subKodeType === 'reject' ? 'border-red-400 bg-white text-red-950 focus:ring-1 focus:ring-red-500 font-medium' :
                    'border-amber-300 bg-white focus:ring-1 focus:ring-blue-500'
                  ]"
                />

                <!-- Dynamic AI Quick Tag Chips -->
                <div class="flex items-center gap-1 mt-1 flex-wrap">
                  <span class="text-[9.5px] text-amber-900 font-bold">Tag AI:</span>
                  <button
                    v-for="tag in quickTags"
                    :key="tag"
                    type="button"
                    @click="addQuickTag(tag)"
                    class="px-1.5 py-0.2 rounded text-[9.5px] font-semibold bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 transition-colors cursor-pointer shadow-2xs"
                  >
                    + {{ tag }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Form Buttons (Always Visible at Bottom) -->
            <div class="flex items-center justify-end gap-2 pt-1.5 border-t border-slate-100 shrink-0">
              <button type="button" @click="closeModal" class="px-4 py-1 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors cursor-pointer">
                Batal
              </button>
              <button
                type="submit"
                :disabled="isSubmittingLabel"
                :class="[
                  'px-6 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5',
                  isSubmittingLabel
                    ? 'bg-zinc-400 text-white cursor-not-allowed opacity-75'
                    : 'bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20 cursor-pointer'
                ]"
              >
                <svg v-if="isSubmittingLabel" class="w-3.5 h-3.5 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isSubmittingLabel ? 'Menyimpan...' : 'Simpan' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </teleport>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- MODAL BESAR: REKOMENDASI DATA WIP JUMBO (BENTUK LIST TABEL)       -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <teleport to="body">
      <div
        v-if="showWipModal"
        class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-xs animate-fade-in font-sans"
        @click.self="closeWipModal"
      >
        <div
          class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-5xl w-full flex flex-col max-h-[92vh] overflow-hidden"
          @click.stop
        >
          <!-- Modal Header -->
          <div class="px-6 py-4 border-b border-slate-200 bg-slate-50/95 flex items-start justify-between gap-3 shrink-0">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span :class="[
                  'px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border',
                  lotSearchSource === 'DATA_ROLL'
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                    : 'bg-blue-100 text-blue-900 border-blue-300'
                ]">
                  {{ lotSearchSource === 'DATA_ROLL' ? '📊 Rekomendasi Data Roll (FG)' : '🏭 Rekomendasi WIP Jumbo' }}
                </span>
                <span class="text-xs font-bold text-slate-400">•</span>
                <span class="text-xs font-semibold text-slate-600">
                  Kata Kunci: <strong class="font-mono text-blue-700 font-black">{{ activeQuery || '(Semua Roll)' }}</strong>
                </span>
              </div>
              <h3 class="text-base font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
                <span>🔍</span> Rekomendasi {{ lotSearchSource === 'DATA_ROLL' ? 'Data Roll' : 'Roll WIP Jumbo' }} yang Cocok
              </h3>

              <!-- Input Filter Pencarian Cepat Langsung di Dalam Modal -->
              <div class="mt-2 flex items-center gap-2 flex-wrap">
                <div class="relative w-72">
                  <span class="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
                  <input
                    v-model="modalSearchQuery"
                    @input="modalDisplayLimit = 100"
                    placeholder="Cari No Lot / Turunan / SPK..."
                    class="w-full pl-7 pr-7 py-1 text-xs border border-slate-300 rounded-lg bg-white font-mono font-bold uppercase focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none shadow-2xs"
                  />
                  <button
                    v-if="modalSearchQuery"
                    type="button"
                    @click="modalSearchQuery = ''; modalDisplayLimit = 100"
                    class="absolute right-2 top-1.5 text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer"
                    title="Bersihkan filter"
                  >
                    ✕
                  </button>
                </div>
                <span class="text-[11px] text-slate-500 font-medium">
                  Total Ditemukan: <strong class="text-indigo-700 font-black">{{ activeMatchedRolls.length }}</strong> roll (Tampil {{ paginatedMatchedRolls.length }})
                </span>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <!-- Switch Mode Langsung di Dalam Modal -->
              <div class="inline-flex items-center bg-slate-200/80 p-0.5 rounded-xl border border-slate-300 text-[10px]">
                <button
                  type="button"
                  @click="setLotSearchSource('WIP'); modalDisplayLimit = 100"
                  :class="[
                    'px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1',
                    lotSearchSource === 'WIP'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  ]"
                >
                  <span>🏭</span> WIP Jumbo
                </button>
                <button
                  type="button"
                  @click="setLotSearchSource('DATA_ROLL'); modalDisplayLimit = 100"
                  :class="[
                    'px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1',
                    lotSearchSource === 'DATA_ROLL'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  ]"
                >
                  <span>📊</span> Data Roll
                </button>
              </div>

              <button
                type="button"
                @click="closeWipModal"
                class="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
                title="Abaikan & Tutup Rekomendasi"
              >
                <span class="text-base font-black">✕</span>
              </button>
            </div>
          </div>

          <!-- BANNER PERINGATAN WAJIB VERIFIKASI DATA AKTUAL -->
          <div class="mx-4 sm:mx-6 mt-3 p-3 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-start gap-2.5 text-amber-950 shadow-xs shrink-0 animate-fade-in">
            <span class="text-xl shrink-0 mt-0.5">⚠️</span>
            <div class="text-xs leading-relaxed">
              <strong class="font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                <span>Perhatian: Verifikasi Data Aktual Secara Teliti!</span>
              </strong>
              <p class="text-amber-900 font-medium mt-0.5">
                Meskipun nomor lot memiliki persentase kemiripan tinggi (bahkan hingga 100%), <strong>wajib selalu memeriksa fisik roll dan data aktual dengan teliti</strong> sebelum memilih guna menghindari salah ketik nomor lot atau tertukar roll.
              </p>
            </div>
          </div>

          <!-- Table Body -->
          <div class="p-4 overflow-y-auto flex-1 bg-white space-y-3">
            <div class="overflow-x-auto rounded-2xl border border-slate-200 shadow-xs">
              <!-- TABEL MODE 1: DATA ROLL -->
              <table v-if="lotSearchSource === 'DATA_ROLL'" class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-indigo-50/80 text-indigo-950 font-black text-[11px] uppercase tracking-wider border-b border-indigo-100">
                    <th class="py-2.5 px-3 text-center w-10">#</th>
                    <th class="py-2.5 px-3">No. Lot & Turunan</th>
                    <th class="py-2.5 px-3">Kemiripan No Lot</th>
                    <th class="py-2.5 px-3">No. SPK</th>
                    <th class="py-2.5 px-3">Formula / Spesifikasi</th>
                    <th class="py-2.5 px-3 text-right">Ukuran & Meter</th>
                    <th class="py-2.5 px-3 text-right">Berat (Kg)</th>
                    <th class="py-2.5 px-3 text-center">Mesin</th>
                    <th class="py-2.5 px-3 text-center">Status</th>
                    <th class="py-2.5 px-3 text-center w-24">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(item, idx) in paginatedMatchedRolls"
                    :key="item.roll.id || item.roll.uuid || idx"
                    @click="selectDataRoll(item.roll)"
                    class="hover:bg-indigo-50/70 transition-colors cursor-pointer group"
                  >
                    <td class="py-2.5 px-3 text-center font-bold text-slate-400 font-mono text-[11px]">
                      {{ idx + 1 }}
                    </td>
                    <td class="py-2.5 px-3">
                      <div class="flex flex-col">
                        <span class="font-mono font-black text-xs text-indigo-800 group-hover:text-indigo-950">{{ extractCleanParentLot(item.roll.lot, item.roll.turunan) }}</span>
                        <span v-if="item.roll.turunan" class="text-[10px] font-mono text-slate-500">Turunan: {{ formatTurunanDisplay(item.roll.turunan) }}</span>
                      </div>
                    </td>
                    <!-- Kemiripan No Lot dengan Persentase & Warna -->
                    <td class="py-2.5 px-3">
                      <div class="flex flex-col gap-1 items-start">
                        <span :class="['px-2 py-0.5 rounded-md text-[10px] flex items-center gap-1', getSimilarityBadge(item.similarityPct).badgeClass]">
                          <span v-if="item.similarityPct === 100">✨</span>
                          <span>{{ getSimilarityBadge(item.similarityPct).text }}</span>
                        </span>
                        <div class="w-20 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div :class="['h-full rounded-full transition-all', getSimilarityBadge(item.similarityPct).barClass]" :style="{ width: `${item.similarityPct}%` }"></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-2.5 px-3 font-mono font-bold text-slate-700">
                      {{ item.roll.spk || '-' }}
                    </td>
                    <td class="py-2.5 px-3">
                      <div class="font-mono font-bold text-slate-800 text-[11px] leading-tight">
                        {{ getDataRollDesc(item.roll) }}
                      </div>
                    </td>
                    <td class="py-2.5 px-3 text-right font-mono font-semibold text-slate-700">
                      {{ item.roll.width ? `${item.roll.width} mm` : '' }} {{ (item.roll.length || item.roll.meter) ? `(${item.roll.length || item.roll.meter} m)` : '' }}
                    </td>
                    <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-800">
                      {{ formatNumber(item.roll.netto || item.roll.berat || 0) }}
                    </td>
                    <td class="py-2.5 px-3 text-center">
                      <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[10px] border border-slate-200 uppercase">
                        {{ item.roll.machineName || item.roll.mesin || 'FG' }}
                      </span>
                    </td>
                    <td class="py-2.5 px-3 text-center">
                      <span :class="[
                        'px-2 py-0.5 rounded-full text-[10px] font-black border uppercase',
                        String(item.roll.qualityStatus || item.roll.status || 'PASS').toUpperCase() === 'PASS' ? 'bg-emerald-100 text-emerald-900 border-emerald-300' :
                        String(item.roll.qualityStatus || item.roll.status || '').toUpperCase() === 'HOLD' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                        'bg-red-100 text-red-900 border-red-300'
                      ]">
                        {{ item.roll.qualityStatus || item.roll.status || 'PASS' }}
                      </span>
                    </td>
                    <td class="py-2.5 px-3 text-center" @click.stop>
                      <button
                        type="button"
                        @click="selectDataRoll(item.roll)"
                        class="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-black text-[11px] shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center gap-1 justify-center mx-auto"
                      >
                        <span>✓ Pilih</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <!-- TABEL MODE 2: WIP JUMBO -->
              <table v-else class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100/90 text-slate-700 font-black text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <th class="py-2.5 px-3 text-center w-10">#</th>
                    <th class="py-2.5 px-3">No. Lot WIP</th>
                    <th class="py-2.5 px-3">Kemiripan No Lot</th>
                    <th class="py-2.5 px-3">No. SPK</th>
                    <th class="py-2.5 px-3">Deskripsi Excel (Lengkap)</th>
                    <th class="py-2.5 px-3 text-right">Berat Aktual</th>
                    <th class="py-2.5 px-3">Lokasi / Rak</th>
                    <th class="py-2.5 px-3 text-center">Status Aging</th>
                    <th class="py-2.5 px-3 text-center w-24">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr
                    v-for="(item, idx) in paginatedMatchedRolls"
                    :key="item.roll.id || item.roll.uuid || idx"
                    @click="selectWipRoll(item.roll)"
                    class="hover:bg-blue-50/70 transition-colors cursor-pointer group"
                  >
                    <td class="py-2.5 px-3 text-center font-bold text-slate-400 font-mono text-[11px]">
                      {{ idx + 1 }}
                    </td>
                    <td class="py-2.5 px-3">
                      <span class="font-mono font-black text-xs text-blue-700 group-hover:text-blue-900">{{ item.roll.lot }}</span>
                    </td>
                    <!-- Kemiripan No Lot dengan Persentase & Warna -->
                    <td class="py-2.5 px-3">
                      <div class="flex flex-col gap-1 items-start">
                        <span :class="['px-2 py-0.5 rounded-md text-[10px] flex items-center gap-1', getSimilarityBadge(item.similarityPct).badgeClass]">
                          <span v-if="item.similarityPct === 100">✨</span>
                          <span>{{ getSimilarityBadge(item.similarityPct).text }}</span>
                        </span>
                        <div class="w-20 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div :class="['h-full rounded-full transition-all', getSimilarityBadge(item.similarityPct).barClass]" :style="{ width: `${item.similarityPct}%` }"></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-2.5 px-3 font-mono font-bold text-slate-700">
                      {{ item.roll.spk || '-' }}
                    </td>
                    <td class="py-2.5 px-3">
                      <div class="font-mono font-bold text-slate-800 text-[11.5px] leading-tight">
                        {{ getWipExcelDesc(item.roll) }}
                      </div>
                    </td>
                    <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-800">
                      {{ formatNumber(item.roll.beratAktual || item.roll.beratTeori) }} kg
                    </td>
                    <td class="py-2.5 px-3">
                      <span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-900 font-bold text-[10px] border border-blue-200">
                        📍 {{ item.roll.lokasiAktif || 'STAGING' }} {{ item.roll.posisiAktif ? `(${item.roll.posisiAktif})` : '' }}
                      </span>
                    </td>
                    <td class="py-2.5 px-3 text-center">
                      <div v-if="getWipAgingInfo(item.roll).isAging" class="flex flex-col items-center gap-0.5">
                        <span class="px-2 py-0.5 rounded-full text-[9.5px] font-black bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                          ⏳ {{ getWipAgingInfo(item.roll).remainingFormatted }}
                        </span>
                        <span class="text-[8.5px] text-zinc-400 font-mono">Target: {{ getWipAgingInfo(item.roll).targetDateFormatted }}</span>
                      </div>
                      <span
                        v-else
                        class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300"
                      >
                        ✅ Siap Pakai
                      </span>
                    </td>
                    <td class="py-2.5 px-3 text-center" @click.stop>
                      <button
                        type="button"
                        @click="selectWipRoll(item.roll)"
                        class="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-black text-[11px] shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center gap-1 justify-center mx-auto"
                      >
                        <span>✓ Pilih</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Tombol Muat 100 Data Lagi (Load More) -->
            <div v-if="activeMatchedRolls.length > modalDisplayLimit" class="py-3 text-center bg-slate-50/80 rounded-2xl border border-slate-200">
              <button
                type="button"
                @click="loadMoreRolls"
                class="px-6 py-2 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs hover:shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>⬇️ Muat 100 Data Berikutnya</span>
                <span class="text-[10px] bg-indigo-800 text-white px-2 py-0.5 rounded-full font-mono font-bold">
                  {{ paginatedMatchedRolls.length }} / {{ activeMatchedRolls.length }} Roll
                </span>
              </button>
            </div>

            <!-- Empty State jika tidak ada yang cocok -->
            <div v-if="activeMatchedRolls.length === 0" class="py-12 text-center text-slate-400">
              <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-xl">📦</div>
              <p class="font-bold text-slate-700 text-sm">
                Tidak Ada Roll di {{ lotSearchSource === 'DATA_ROLL' ? 'Data Roll' : 'WIP Jumbo' }} yang Cocok dengan "{{ activeQuery }}"
              </p>
              
              <!-- Saran Beralih Sumber jika ditemukan di sumber sebelah -->
              <div v-if="lotSearchSource === 'DATA_ROLL' && wipMatchedRolls.length > 0" class="mt-3">
                <button
                  type="button"
                  @click="setLotSearchSource('WIP'); modalDisplayLimit = 100"
                  class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
                >
                  <span>🏭 Ditemukan {{ wipMatchedRolls.length }} Roll di WIP Jumbo! Beralih ke WIP Jumbo ➔</span>
                </button>
              </div>
              <div v-else-if="lotSearchSource === 'WIP' && dataRollMatchedRolls.length > 0" class="mt-3">
                <button
                  type="button"
                  @click="setLotSearchSource('DATA_ROLL'); modalDisplayLimit = 100"
                  class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
                >
                  <span>📊 Ditemukan {{ dataRollMatchedRolls.length }} Roll di Data Roll! Beralih ke Data Roll ➔</span>
                </button>
              </div>
              <p v-else class="text-xs text-slate-400 mt-1">
                Pastikan kata kunci atau nomor lot yang Anda ketik sudah sesuai.
              </p>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
            <span class="text-xs text-slate-500 font-medium">
              Menampilkan <strong>{{ paginatedMatchedRolls.length }}</strong> dari <strong>{{ activeMatchedRolls.length }}</strong> roll {{ lotSearchSource === 'DATA_ROLL' ? 'Data Roll' : 'WIP' }} yang cocok.
            </span>

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="closeWipModal"
                class="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-200 border border-slate-300 transition-colors cursor-pointer"
              >
                Abaikan & Lanjut Manual
              </button>
            </div>
          </div>
        </div>
      </div>
    </teleport>

    <!-- EXACT STANDARDIZED PREVIEW MODAL (ON SCREEN & PRINT) -->
    <LabelPrintModal
      v-model="showPreviewModal"
      :preview-items="previewItems"
      :preview-pages="previewPages"
      :current-date-time-string="currentDateTimeString"
      :format-tanggal-indonesia="formatTanggalIndonesia"
      :get-month-name="getMonthName"
      :get-label-sign="getLabelSign"
      :get-display-jenis="getDisplayJenis"
      @print="triggerPrint"
    />

    <!-- ══════ POPUP PERINGATAN BESAR: NOMOR KODE PACK LOMPAT ATAU DOUBLE ══════ -->
    <teleport to="body">
      <div
        v-if="showKodePackSkipModal"
        class="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in print:hidden"
        style="z-index: 99999;"
        @click.self="showKodePackSkipModal = false"
      >
        <div class="bg-white rounded-3xl border-4 shadow-2xl max-w-xl w-full p-5 sm:p-7 flex flex-col space-y-4 animate-scale-up text-zinc-900" :class="skipModalData.isDuplicate ? 'border-red-500' : 'border-amber-400'">
          <!-- Header Peringatan Besar -->
          <div class="flex items-center gap-3 border-b-2 pb-3.5" :class="skipModalData.isDuplicate ? 'border-red-200' : 'border-amber-200'">
            <div class="w-12 h-12 rounded-2xl text-white flex items-center justify-center text-2xl shadow-md shrink-0 animate-bounce" :class="skipModalData.isDuplicate ? 'bg-red-600' : 'bg-amber-500'">
              ⚠️
            </div>
            <div>
              <h2 class="text-xl sm:text-2xl font-black uppercase tracking-tight leading-tight" :class="skipModalData.isDuplicate ? 'text-red-950' : 'text-amber-950'">
                {{ skipModalData.isDuplicate ? 'PERHATIAN: NOMOR KODEPACK DOUBLE!' : 'PERHATIAN: NOMOR KODEPACK LOMPAT!' }}
              </h2>
              <p class="text-xs sm:text-sm font-bold mt-0.5" :class="skipModalData.isDuplicate ? 'text-red-800' : 'text-amber-800'">
                Peringatan Validasi Sistem Mesin {{ form.mesin }}
              </p>
            </div>
          </div>

          <!-- Body Komparasi Nomor: Yang Diinput vs Yang Seharusnya -->
          <div class="space-y-3.5 pt-1">
            <!-- Box Nomor Yang Diinput (Merah + Highlight Kuning) -->
            <div class="p-3.5 rounded-2xl border-2 border-red-300 bg-red-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
              <span class="text-xs sm:text-sm font-extrabold text-red-900 uppercase">
                Nomor Yang Anda Input:
              </span>
              <div class="inline-block">
                <span class="px-3 py-1 rounded-xl text-lg sm:text-2xl font-black font-mono tracking-wider text-red-600 bg-yellow-300 border-2 border-red-500 shadow-sm inline-block">
                  {{ skipModalData.inputKodePack }}
                </span>
              </div>
            </div>

            <!-- Box Nomor Yang Seharusnya (Highlight Hijau + Font Bold) -->
            <div class="p-3.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
              <span class="text-xs sm:text-sm font-extrabold text-emerald-950 uppercase">
                Nomor Yang Seharusnya (Berdasarkan Sistem):
              </span>
              <div class="inline-block">
                <span class="px-3 py-1 rounded-xl text-lg sm:text-2xl font-black font-mono tracking-wider text-emerald-950 bg-emerald-400 border-2 border-emerald-600 shadow-sm inline-block">
                  {{ skipModalData.expectedKodePack }}
                </span>
              </div>
            </div>

            <!-- Pesan Penegasan Kepada Operator -->
            <div class="p-3.5 rounded-2xl border space-y-2 text-xs sm:text-sm text-zinc-800 leading-relaxed font-medium" :class="skipModalData.isDuplicate ? 'bg-red-50/90 border-red-300' : 'bg-amber-50/90 border-amber-300'">
              <p class="font-bold flex items-start gap-1.5" :class="skipModalData.isDuplicate ? 'text-red-950' : 'text-amber-950'">
                <span class="text-base">📢</span>
                <span v-if="skipModalData.isDuplicate">
                  <strong>PADA 24 JAM TERAKHIR / SHIFT INI:</strong> Nomor <strong>{{ skipModalData.inputKodePack }}</strong> sudah pernah dicatat di sistem (Double). Rekomendasi urutan berikutnya adalah <strong>{{ skipModalData.expectedKodePack }}</strong>.
                </span>
                <span v-else>
                  <strong>PADA 24 JAM TERAKHIR / SHIFT INI:</strong> Nomor pack terakhir yang dicatat adalah <strong>{{ skipModalData.lastRecordedKodePack || skipModalData.maxRegular }}</strong>. Mengapa nomor melompat ke <strong>{{ skipModalData.inputKodePack }}</strong>? Terlewat <strong class="text-red-700 underline">{{ skipModalData.skippedCount }} nomor ({{ skipModalData.skippedRange }})</strong>. Seharusnya urutan berikutnya adalah <strong>{{ skipModalData.expectedKodePack }}</strong>.
                </span>
              </p>
              <p class="text-red-900 font-extrabold text-xs">
                ⚠️ Cek ulang fisik roll dan nomor di buku laporan Anda sekarang!
              </p>

              <!-- Form Alasan Wajib Diisi Jika Tetap Ingin Memakai Nomor Lompat -->
              <div class="pt-2 border-t" :class="skipModalData.isDuplicate ? 'border-red-200' : 'border-amber-200'">
                <label class="block text-[11px] font-black uppercase text-zinc-700 mb-1">
                  Jika tetap ingin menggunakan nomor {{ skipModalData.inputKodePack }}, pilih / tulis alasannya: <span class="text-red-600">*</span>
                </label>
                <!-- Quick Tags Alasan Cepat -->
                <div class="flex flex-wrap gap-1 mb-1.5">
                  <button
                    type="button"
                    @click="skipReason = 'Roll sebelumnya afkir / reject'"
                    class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 cursor-pointer shadow-2xs"
                  >
                    + Roll Sebelumnya Afkir/Reject
                  </button>
                  <button
                    type="button"
                    @click="skipReason = 'Mengikuti nomor di buku catatan manual'"
                    class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 cursor-pointer shadow-2xs"
                  >
                    + Ikuti Buku Manual
                  </button>
                  <button
                    type="button"
                    @click="skipReason = 'Instruksi Pengawas / Leader'"
                    class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 cursor-pointer shadow-2xs"
                  >
                    + Instruksi Leader
                  </button>
                </div>
                <input
                  v-model="skipReason"
                  type="text"
                  placeholder="Ketik alasan mengapa nomor ini melompat/double..."
                  class="w-full px-2.5 py-1.5 text-xs border rounded-xl bg-white font-medium text-zinc-800 outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                  :class="skipReasonError ? 'border-red-500 ring-1 ring-red-500' : 'border-zinc-300'"
                />
                <p v-if="skipReasonError" class="text-[10.5px] font-bold text-red-600 mt-0.5">
                  {{ skipReasonError }}
                </p>
              </div>
            </div>
          </div>

          <!-- Tombol Aksi -->
          <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t-2 border-zinc-100">
            <!-- Tombol Ubah ke yang Seharusnya (Pilihan Rekomendasi Utama - Instan Tanpa Delay) -->
            <button
              type="button"
              @click="applyExpectedKodePack"
              class="w-full sm:w-auto px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm text-emerald-950 bg-emerald-400 hover:bg-emerald-300 border-2 border-emerald-500 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 animate-pulse"
            >
              <span>✓ Pakai Nomor Yang Benar ({{ skipModalData.expectedKodePack }})</span>
            </button>

            <!-- Tombol Periksa Ulang & Tombol Bypass dengan Delay 10 Detik -->
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                @click="closeSkipModal"
                class="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl text-xs font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 transition-colors cursor-pointer"
              >
                Periksa Ulang
              </button>
              <button
                type="button"
                @click="confirmUseSkippedKodePack"
                :disabled="skipModalCountdown > 0"
                class="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-black text-white shadow-md transition-all flex items-center justify-center gap-1.5"
                :class="skipModalCountdown > 0 
                  ? 'bg-zinc-400 opacity-60 cursor-not-allowed shadow-none' 
                  : 'bg-red-600 hover:bg-red-700 shadow-red-600/20 cursor-pointer'"
                :title="skipModalCountdown > 0 ? `Tunggu ${skipModalCountdown} detik sebelum tombol aktif` : 'Tetap simpan dengan nomor yang diinput'"
              >
                <span v-if="skipModalCountdown > 0">⏳ Tunggu ({{ skipModalCountdown }}s)</span>
                <span v-else>Tetap Simpan Nomor Ini</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ══════ NOTIFIKASI KECIL DI SUDUT LAYAR: PERINGATAN KODEPACK LOMPAT/DOUBLE BERULANG (5 MENIT) ══════ -->
    <teleport to="body">
      <transition
        enter-active-class="transform transition ease-out duration-300"
        enter-from-class="translate-y-4 opacity-0 sm:translate-y-0 sm:translate-x-4"
        enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
        leave-active-class="transition ease-in duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="showCornerReminder && detectedRecentIssues.length > 0"
          class="fixed bottom-4 right-4 z-[99990] max-w-sm w-full sm:w-96 bg-white rounded-2xl shadow-2xl border-2 p-3.5 space-y-2.5 animate-bounce-short text-zinc-900 border-red-500 shadow-red-500/20 print:hidden"
        >
          <div class="flex items-start justify-between gap-2 pb-1.5 border-b border-zinc-100">
            <div class="flex items-center gap-2">
              <span class="text-lg">🚨</span>
              <div>
                <h5 class="text-xs font-black uppercase tracking-tight text-red-700">
                  {{ detectedRecentIssues.length === 1 ? (detectedRecentIssues[0].type === 'DUPLICATE' ? 'Kode Pack Double Terdeteksi!' : 'Kode Pack Lompat Terdeteksi!') : `${detectedRecentIssues.length} Isu Kode Pack Terdeteksi!` }}
                </h5>
                <p class="text-[10px] text-zinc-400 font-bold">Audit Urutan 24 Jam Terakhir</p>
              </div>
            </div>
            <button
              type="button"
              @click="dismissCornerReminder"
              class="text-zinc-400 hover:text-zinc-700 font-bold text-xs p-1 rounded-md hover:bg-zinc-100 cursor-pointer"
              title="Tutup sementara (Akan diingatkan kembali dalam 5 menit)"
            >
              ✕
            </button>
          </div>

          <!-- List of All Detected Issues -->
          <div class="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
            <div
              v-for="(iss, idx) in detectedRecentIssues"
              :key="idx"
              class="p-2.5 rounded-xl border text-[11px] leading-relaxed transition-all"
              :class="iss.type === 'DUPLICATE' ? 'bg-red-50/90 border-red-200' : 'bg-amber-50/90 border-amber-200'"
            >
              <div class="flex items-center justify-between gap-1 font-bold">
                <span class="flex items-center gap-1" :class="iss.type === 'DUPLICATE' ? 'text-red-700' : 'text-amber-800'">
                  <span>{{ iss.type === 'DUPLICATE' ? '🔴 DOUBLE' : '⚠️ LOMPAT' }}</span>
                  <span class="font-mono">{{ iss.type === 'DUPLICATE' ? iss.kodePack : `${iss.fromPack} ➔ ${iss.toPack}` }}</span>
                </span>
                <span class="text-[9.5px] px-1.5 py-0.2 rounded font-mono font-bold bg-white text-zinc-600 border border-zinc-200 shadow-2xs">
                  {{ iss.mesin }}
                </span>
              </div>

              <p v-if="iss.type === 'SKIPPED'" class="text-zinc-700 text-[10.5px] mt-0.5">
                Terlewat <strong>{{ iss.skippedCount }} nomor</strong> ({{ iss.skippedRange }}).
              </p>
              <p v-else class="text-zinc-700 text-[10.5px] mt-0.5">
                Nomor ini tersimpan sebanyak <strong class="text-red-700">{{ iss.count }} kali</strong>.
              </p>

              <p v-if="iss.reason" class="text-zinc-500 italic mt-0.5 text-[10px] bg-white/70 px-1.5 py-0.5 rounded border border-zinc-200/60">
                Alasan: "{{ iss.reason }}"
              </p>
            </div>
          </div>

          <p class="font-extrabold text-[10.5px] text-red-700 leading-tight">
            Harap pastikan kembali fisik roll dan catatan buku laporan Anda.
          </p>

          <div class="flex items-center justify-between pt-1 text-[10px] text-zinc-400 font-medium border-t border-zinc-100">
            <span>Diingatkan otomatis tiap 5 menit</span>
            <button
              type="button"
              @click="dismissCornerReminder"
              class="px-2.5 py-1 rounded-lg font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 transition-colors cursor-pointer"
            >
              Saya Mengerti (Tutup)
            </button>
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useLabelStore, compareHierarkiLabel, normalizeTurunan, formatTurunanDisplay, getOperatorCodeFromTurunan } from '@/stores/labelStore';
import { useConfigStore, getDefaultFilmAlias, getDefaultDensityByJenis } from '@/stores/configStore';
import { useAuthStore } from '@/stores/authStore';
import { useWipStore } from '@/stores/wipStore';
import { useDataRollStore } from '@/stores/dataRollStore';
import { useScheduleStore } from '@/stores/scheduleStore';
import { useSpkStore, getFilmDensity } from '@/stores/spkStore';
import { db, saveSetting, getSetting } from '@/db';
import { getActiveQuickTags, checkAndRunScheduledAutomation, DEFAULT_DEFECT_TAGS, formatLotVisual, formatInhouseLotInput } from '@/services/aiAutomationService';
import { getAgingCountdownInfo } from '@/services/wipParserService';
import { parseContinuousLot, detectSupplier, extractCleanParentLot } from '@/services/dataRollParserService';
import { pushLocalToSupabase } from '@/services/syncService';
import LabelColumnModal from '@/components/label/LabelColumnModal.vue';
import LabelRowActionModal from '@/components/label/LabelRowActionModal.vue';
import LabelPrintModal from '@/components/label/LabelPrintModal.vue';

const labelStore = useLabelStore();
const configStore = useConfigStore();
const authStore = useAuthStore();
const wipStore = useWipStore();
const dataRollStore = useDataRollStore();
const scheduleStore = useScheduleStore();

// Search input debouncer to prevent 20,000+ items freeze during typing
const searchInputRef = ref(null);
const localSearchTerm = ref(labelStore.searchTerm || '');
let searchDebounceTimer = null;

const onSearchInput = (e) => {
  const val = e.target.value;
  localSearchTerm.value = val;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    labelStore.searchTerm = val;
    labelStore.currentPage = 1;
    hierarchyPage.value = 1;
  }, 250);
};

const clearSearchTerm = () => {
  localSearchTerm.value = '';
  labelStore.searchTerm = '';
  labelStore.currentPage = 1;
  hierarchyPage.value = 1;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchInputRef.value?.focus();
};

watch(() => labelStore.searchTerm, (newVal) => {
  if (newVal !== localSearchTerm.value) {
    localSearchTerm.value = newVal || '';
  }
  labelStore.currentPage = 1;
  hierarchyPage.value = 1;
});

const handleGlobalSearchShortcut = (e) => {
  const isInputFocused = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
  if (e.key === '/' && !isInputFocused) {
    e.preventDefault();
    searchInputRef.value?.focus();
    searchInputRef.value?.select();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInputRef.value?.focus();
    searchInputRef.value?.select();
  } else if (e.key === 'Escape' && document.activeElement === searchInputRef.value) {
    if (localSearchTerm.value || labelStore.searchTerm) {
      clearSearchTerm();
    } else {
      searchInputRef.value?.blur();
    }
  }
};

// =========================================================================
// SMOOTH EXPAND / COLLAPSE ANIMATION HOOKS (ZERO-OVERHEAD HARDWARE ACCELERATED)
// =========================================================================
function onBeforeEnter(el) {
  el.style.height = '0px';
  el.style.opacity = '0';
}

function onEnter(el, done) {
  el.style.transition = 'height 0.22s cubic-bezier(0.2, 0, 0, 1), opacity 0.2s ease';
  el.style.height = el.scrollHeight + 'px';
  el.style.opacity = '1';
  el.style.overflow = 'hidden';
  el.addEventListener('transitionend', done, { once: true });
}

function onAfterEnter(el) {
  el.style.height = '';
  el.style.opacity = '';
  el.style.overflow = '';
  el.style.transition = '';
}

function onBeforeLeave(el) {
  el.style.height = el.scrollHeight + 'px';
  el.style.overflow = 'hidden';
}

function onLeave(el, done) {
  el.style.transition = 'height 0.2s cubic-bezier(0.2, 0, 0, 1), opacity 0.18s ease';
  void el.offsetHeight; // Force reflow
  el.style.height = '0px';
  el.style.opacity = '0';
  el.addEventListener('transitionend', done, { once: true });
}

function onAfterLeave(el) {
  el.style.height = '';
  el.style.opacity = '';
  el.style.overflow = '';
  el.style.transition = '';
}
const spkStore = useSpkStore();

// Custom directive untuk auto focus input inline
const vFocus = {
  mounted: (el) => el.focus?.()
};

// Mode Pencarian No Lot: 'WIP' (WIP Jumbo) vs 'DATA_ROLL' (Data Roll FG)
const lotSearchSource = ref('WIP');
const setLotSearchSource = async (source) => {
  lotSearchSource.value = source;
  if (source === 'DATA_ROLL') {
    if (!dataRollStore.rolls || dataRollStore.rolls.length === 0) {
      try {
        await dataRollStore.loadRolls();
      } catch (e) {
        console.error('Gagal memuat dataRollStore:', e);
      }
    }
  } else {
    if (!wipStore.wipRolls || wipStore.wipRolls.length === 0) {
      try {
        await wipStore.loadWipRolls();
      } catch (e) {
        console.error('Gagal memuat wipStore:', e);
      }
    }
  }
};

// WIP Jumbo & Data Roll Smart Recommendation & Selection Modal State
const showWipModal = ref(false);
const userDismissedWipModal = ref(false);
const wipSearchQuery = ref('');
const wipFilterJenis = ref('');
const wipFilterLokasi = ref('');
const selectedWipRoll = ref(null);
const widthInputRef = ref(null);
const turunanInputRef = ref(null);

const getWipAgingInfo = (roll) => {
  if (!roll) return { isAging: false, remainingFormatted: 'Siap Pakai', targetDateFormatted: '—' };
  return getAgingCountdownInfo(roll.estimasiWaktuAgingRaw || roll.estimasiWaktuAging, roll.waktuAgingRaw || roll.waktuAging);
};

const uniqueWipLocations = computed(() => {
  const list = (wipStore.activeWipRolls && wipStore.activeWipRolls.length > 0)
    ? wipStore.activeWipRolls
    : (wipStore.wipRolls || []);
  const locs = new Set(list.map(r => r.lokasiAktif).filter(Boolean));
  return Array.from(locs).sort();
});

const filteredWipModalRolls = computed(() => {
  let list = (wipStore.activeWipRolls && wipStore.activeWipRolls.length > 0)
    ? wipStore.activeWipRolls
    : (wipStore.wipRolls || []);
  
  if (wipFilterJenis.value) {
    list = list.filter(r => r.jenis === wipFilterJenis.value);
  }
  if (wipFilterLokasi.value) {
    list = list.filter(r => (r.lokasiAktif || '').toUpperCase().includes(wipFilterLokasi.value.toUpperCase()));
  }
  if (wipSearchQuery.value.trim()) {
    const q = wipSearchQuery.value.toLowerCase().trim();
    list = list.filter(r =>
      (r.lot || '').toLowerCase().includes(q) ||
      (r.spk || '').toLowerCase().includes(q) ||
      (r.kodeFormula || '').toLowerCase().includes(q) ||
      (r.jenis || '').toLowerCase().includes(q) ||
      (r.lokasiAktif || '').toLowerCase().includes(q)
    );
  }
  return list;
});

// Algoritma Kemiripan No Lot Persentase Cepat (0% - 100%)
function computeLotSimilarityPct(query, target) {
  if (!query || !target) return 0;
  const q = String(query).trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  const t = String(target).trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  if (!q || !t) return 0;
  if (q === t) return 100;

  // Cek Cepat O(N) Substring & Prefix
  if (t.startsWith(q)) {
    return Math.min(99, Math.max(80, Math.round(75 + (q.length / t.length) * 24)));
  }
  if (t.includes(q)) {
    return Math.min(95, Math.max(65, Math.round(60 + (q.length / t.length) * 35)));
  }
  if (q.startsWith(t)) {
    return Math.min(90, Math.max(60, Math.round(50 + (t.length / q.length) * 40)));
  }

  // Prefix matching length
  let prefixMatchLen = 0;
  while (prefixMatchLen < q.length && prefixMatchLen < t.length && q[prefixMatchLen] === t[prefixMatchLen]) {
    prefixMatchLen++;
  }

  // Hitung Levenshtein HANYA jika selisih panjang <= 4 untuk menjaga performa tinggi (hemat CPU)
  if (Math.abs(q.length - t.length) <= 4 && q.length <= 35 && t.length <= 35) {
    const matrix = Array.from({ length: q.length + 1 }, () => Array(t.length + 1).fill(0));
    for (let i = 0; i <= q.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= t.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= q.length; i++) {
      for (let j = 1; j <= t.length; j++) {
        const cost = q[i - 1] === t[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }
    const dist = matrix[q.length][t.length];
    const maxLen = Math.max(q.length, t.length);
    const levRatio = Math.max(0, 1 - (dist / maxLen));
    const prefixRatio = prefixMatchLen / Math.max(1, q.length);
    const combined = (prefixRatio * 0.45) + (levRatio * 0.55);
    return Math.min(100, Math.max(0, Math.round(combined * 100)));
  }

  const prefixRatio = prefixMatchLen / Math.max(1, q.length);
  return Math.min(60, Math.max(0, Math.round(prefixRatio * 60)));
}

function getSimilarityBadge(pct) {
  const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
  if (p === 100) {
    return {
      text: '100% Mirip (Cocok Persis)',
      badgeClass: 'bg-emerald-100 text-emerald-900 border border-emerald-300 font-black',
      barClass: 'bg-emerald-500'
    };
  }
  if (p >= 80) {
    return {
      text: `${p}% Mirip`,
      badgeClass: 'bg-teal-100 text-teal-900 border border-teal-300 font-bold',
      barClass: 'bg-teal-500'
    };
  }
  if (p >= 60) {
    return {
      text: `${p}% Mirip`,
      badgeClass: 'bg-amber-100 text-amber-900 border border-amber-300 font-bold',
      barClass: 'bg-amber-500'
    };
  }
  if (p >= 40) {
    return {
      text: `${p}% Mirip`,
      badgeClass: 'bg-orange-100 text-orange-900 border border-orange-300 font-semibold',
      barClass: 'bg-orange-500'
    };
  }
  return {
    text: `${p}% Mirip`,
    badgeClass: 'bg-slate-100 text-slate-700 border border-slate-300 font-medium',
    barClass: 'bg-slate-400'
  };
}

const getWipExcelDesc = (wip) => {
  if (!wip) return '-';
  if (wip.descriptionExcel && wip.descriptionExcel.trim()) return wip.descriptionExcel.trim();
  if (wip.descExcel && wip.descExcel.trim()) return wip.descExcel.trim();
  const j = (wip.jenis || '').trim().toUpperCase();
  const f = (wip.kodeFormula || '').trim().toUpperCase();
  const t = (wip.thickness !== undefined && wip.thickness !== null ? String(wip.thickness) : '').trim();
  const w = (wip.width !== undefined && wip.width !== null ? String(wip.width) : '').trim();
  const l = (wip.length !== undefined && wip.length !== null ? String(wip.length) : '').trim();
  const c = (wip.core !== undefined && wip.core !== null && String(wip.core).trim() ? String(wip.core).trim() : '6');
  const rawOd = (wip.od || '').trim();
  const odVal = rawOd ? rawOd : '0';
  const tandaVal = (wip.tanda || '').trim();
  let desc = `${j} ${f} ${t} MC X ${w} MM = ${l} , ${c} INCHI ${odVal}`;
  if (tandaVal) desc += ` ${tandaVal}`;
  return desc.trim();
};

const getDataRollDesc = (r) => {
  if (!r) return '-';
  if (r.descriptionExcel && r.descriptionExcel.trim()) return r.descriptionExcel.trim();
  const j = (r.jenis || '').trim().toUpperCase();
  const f = (r.kodeFormula || r.kodeFg || '').trim().toUpperCase();
  const t = (r.thickness !== undefined && r.thickness !== null ? String(r.thickness) : '').trim();
  const w = (r.width !== undefined && r.width !== null ? String(r.width) : '').trim();
  const l = (r.length !== undefined && r.length !== null ? String(r.length) : (r.meter || '')).trim();
  return `${j} ${f} ${t ? t + ' MC' : ''} ${w ? 'X ' + w + ' MM' : ''} ${l ? '= ' + l + ' M' : ''}`.trim() || '-';
};

// Debounced lot input to eliminate typing freeze on large 30k datasets
const debouncedLotQuery = ref('');
let lotQueryDebounceTimer = null;
watch(() => form.lot, (newVal) => {
  clearTimeout(lotQueryDebounceTimer);
  lotQueryDebounceTimer = setTimeout(() => {
    debouncedLotQuery.value = (newVal || '').trim().toUpperCase();
  }, 200);
}, { immediate: true });

// Modal dedicated search query state
const modalSearchQuery = ref('');
const activeQuery = computed(() => {
  if (showWipModal.value) {
    return (modalSearchQuery.value !== '' ? modalSearchQuery.value : debouncedLotQuery.value).trim().toUpperCase();
  }
  return debouncedLotQuery.value.trim().toUpperCase();
});

// Matched rolls from WIP Jumbo (Pencarian super cepat berbasis memoized keys & early exit)
const wipMatchedRolls = computed(() => {
  const allRolls = (wipStore.activeWipRolls && wipStore.activeWipRolls.length > 0)
    ? wipStore.activeWipRolls
    : (wipStore.wipRolls || []);
  const rawQ = activeQuery.value;
  if (!rawQ) {
    return allRolls.slice(0, 100).map(r => ({ roll: r, similarityPct: 100 }));
  }
  const q = rawQ.replace(/[\/\.\-\s]/g, '');
  if (!q) {
    return allRolls.slice(0, 100).map(r => ({ roll: r, similarityPct: 100 }));
  }

  // Tahap 1: Pencarian langsung kata kunci (Exact, Prefix, Substring) dengan memoized keys & early exit
  const directMatches = [];
  const maxMatches = showWipModal.value ? 200 : 50;
  for (let i = 0; i < allRolls.length; i++) {
    const r = allRolls[i];
    if (r._cLot === undefined) {
      r._cLot = (r.lot || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
      r._cSpk = (r.spk || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
    }

    let score = 0;
    if (q === r._cLot || (r._cSpk && q === r._cSpk)) {
      score = 100;
    } else if (r._cLot.startsWith(q)) {
      score = 95;
    } else if (r._cLot.includes(q)) {
      score = 88;
    } else if (r._cSpk && r._cSpk.includes(q)) {
      score = 80;
    }

    if (score > 0) {
      directMatches.push({ roll: r, similarityPct: score });
      if (directMatches.length >= maxMatches) break;
    }
  }

  if (directMatches.length > 0) {
    directMatches.sort((a, b) => b.similarityPct - a.similarityPct);
    return directMatches;
  }

  // Tahap 2: Jika tidak ada kecocokan teks sama sekali dan q >= 4, lakukan pencarian kemiripan typo (Fuzzy)
  if (q.length >= 4 && showWipModal.value) {
    const fuzzyMatches = [];
    for (let i = 0; i < allRolls.length; i++) {
      const r = allRolls[i];
      if (r._cLot === undefined) {
        r._cLot = (r.lot || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
      }
      const pct = computeLotSimilarityPct(q, r._cLot);
      if (pct >= 50) {
        fuzzyMatches.push({ roll: r, similarityPct: pct });
        if (fuzzyMatches.length >= 50) break;
      }
    }
    fuzzyMatches.sort((a, b) => b.similarityPct - a.similarityPct);
    return fuzzyMatches;
  }

  return [];
});

// Matched rolls from Data Roll (Pencarian super cepat berbasis memoized keys & early exit di 30rb+ roll)
const dataRollMatchedRolls = computed(() => {
  const allRolls = dataRollStore.rolls || [];
  const rawQ = activeQuery.value;
  if (!rawQ) {
    return allRolls.slice(0, 100).map(r => ({ roll: r, similarityPct: 100 }));
  }
  const q = rawQ.replace(/[\/\.\-\s]/g, '');
  if (!q) {
    return allRolls.slice(0, 100).map(r => ({ roll: r, similarityPct: 100 }));
  }

  // Tahap 1: Pencarian langsung kata kunci (Exact, StartsWith, Contains) dengan memoized keys & early exit
  const directMatches = [];
  const maxMatches = showWipModal.value ? 200 : 50;
  for (let i = 0; i < allRolls.length; i++) {
    const r = allRolls[i];
    if (r._cLot === undefined) {
      r._cLot = (r.lot || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
      r._cTur = (r.turunan || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
      r._cFull = r._cLot + r._cTur;
      r._cKode = (r.kodeFg || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
      r._cSpk = (r.spk || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
    }

    let score = 0;
    if (q === r._cFull || q === r._cLot || (r._cTur && q === r._cTur) || (r._cSpk && q === r._cSpk)) {
      score = 100;
    } else if (r._cFull.startsWith(q) || r._cLot.startsWith(q)) {
      score = 95;
    } else if (r._cTur && r._cTur.startsWith(q)) {
      score = 92;
    } else if (r._cFull.includes(q) || r._cLot.includes(q)) {
      score = 88;
    } else if (r._cTur && r._cTur.includes(q)) {
      score = 85;
    } else if (r._cSpk && r._cSpk.includes(q)) {
      score = 80;
    } else if (r._cKode && r._cKode.includes(q)) {
      score = 75;
    }

    if (score > 0) {
      directMatches.push({ roll: r, similarityPct: score });
      if (directMatches.length >= maxMatches) break;
    }
  }

  if (directMatches.length > 0) {
    directMatches.sort((a, b) => b.similarityPct - a.similarityPct);
    return directMatches;
  }

  // Tahap 2: Jika tidak ada kecocokan langsung dan kata kunci >= 4 karakter, cari dengan toleransi kemiripan typo (Fuzzy)
  if (q.length >= 4 && showWipModal.value) {
    const fuzzyMatches = [];
    for (let i = 0; i < allRolls.length; i++) {
      const r = allRolls[i];
      if (r._cLot === undefined) {
        r._cLot = (r.lot || '').toUpperCase().replace(/[\/\.\-\s]/g, '');
      }
      const pct = computeLotSimilarityPct(q, r._cLot);
      if (pct >= 50) {
        fuzzyMatches.push({ roll: r, similarityPct: pct });
        if (fuzzyMatches.length >= 50) break;
      }
    }
    fuzzyMatches.sort((a, b) => b.similarityPct - a.similarityPct);
    return fuzzyMatches;
  }

  return [];
});

// Active matched list according to toggle
const activeMatchedRolls = computed(() => {
  return lotSearchSource.value === 'DATA_ROLL' ? dataRollMatchedRolls.value : wipMatchedRolls.value;
});

// PAGINATION & VIRTUAL SLICING: Tampilkan 100 teratas saja, bisa muat 100 lagi untuk hemat memori & rendering cepat
const modalDisplayLimit = ref(100);
const paginatedMatchedRolls = computed(() => {
  return activeMatchedRolls.value.slice(0, modalDisplayLimit.value);
});

const loadMoreRolls = () => {
  modalDisplayLimit.value += 100;
};

const matchedWipRoll = computed(() => {
  if (!form.lot || form.lot.trim().length < 3) return null;
  const q = form.lot.trim().toUpperCase().replace(/[\/\.\s]/g, '');
  const list = (wipStore.activeWipRolls && wipStore.activeWipRolls.length > 0)
    ? wipStore.activeWipRolls
    : (wipStore.wipRolls || []);
  return list.find(r => (r.lot || '').trim().toUpperCase().replace(/[\/\.\s]/g, '') === q);
});

// Tombol rekomendasi muncul jika lot terdaftar / ada yang cocok
const hasRecommendations = computed(() => {
  return form.lot && form.lot.trim().length >= 1 && activeMatchedRolls.value.length > 0;
});

// Warning kecil jika tidak terdaftar
const isLotUnregistered = computed(() => {
  if (!form.lot || form.lot.trim().length < 2) return false;
  return activeMatchedRolls.value.length === 0;
});

const openRecommendationModal = async () => {
  modalSearchQuery.value = form.lot ? form.lot.trim() : '';
  modalDisplayLimit.value = 100;
  if (lotSearchSource.value === 'DATA_ROLL') {
    if (!dataRollStore.rolls || dataRollStore.rolls.length === 0) {
      try {
        await dataRollStore.loadRolls();
      } catch (e) {
        console.error(e);
      }
    }
  } else {
    if (!wipStore.wipRolls || wipStore.wipRolls.length === 0) {
      try {
        await wipStore.loadWipRolls();
      } catch (e) {
        console.error(e);
      }
    }
  }
  showWipModal.value = true;
};

const closeWipModal = () => {
  showWipModal.value = false;
  modalDisplayLimit.value = 100;
};

const handleLotInput = () => {
  form.lot = formatInhouseLotInput(form.lot, form.supplier, form.spk);
  if (selectedWipRoll.value && selectedWipRoll.value.lot !== form.lot) {
    selectedWipRoll.value = null;
  }
  // Khusus Mesin Casting:
  // Format Parent: [KODE FORMULA 3][TANGGAL 6 DDMMYY][KODE OPERATOR 1][SHIFT 1] -> e.g. L01011026A2
  // Format Turunan: [CHARTING 1][NO URUT 2 DIGIT] -> e.g. B01
  // Format Gabungan: L01011026A2B01 (TANPA SLASH '/')
  const isCasting = String(form.mesin || '').toUpperCase() === 'CASTING';
  if (isCasting && form.lot) {
    const cleanLot = String(form.lot).trim().toUpperCase();
    // 1. Jika user menginput/menempel no lot gabungan casting: L01011026A2B01
    const mFull = cleanLot.match(/^([ML]0\d)(\d{6})([A-Z])(\d)([A-Z])(\d{1,2})$/i);
    if (mFull) {
      const formula = mFull[1].toUpperCase();
      const dateStr = mFull[2];
      const op = mFull[3].toUpperCase();
      const sh = mFull[4];
      const chart = mFull[5].toUpperCase();
      const urut = String(parseInt(mFull[6], 10)).padStart(2, '0');

      form.lot = `${formula}${dateStr}${op}${sh}`; // Parent Lot = L01011026A2
      form.turunan = `${chart}${urut}`;           // Turunan = B01
      form.kode = formula;
      form.shift = sh;

      const matchedOp = (configStore.activeOperators || []).find(o => o.kodeOperator === op && isMachineMatch(o.mesin, 'CASTING'))
        || (configStore.operatorList || []).find(o => o.kodeOperator === op);
      if (matchedOp) {
        form.operator = matchedOp.nama;
        form.kodeOperator = matchedOp.kodeOperator;
      } else {
        form.kodeOperator = op;
      }
      return;
    }

    // 2. Jika user menginput No Lot Parent Casting utuh: L01011026A2 (11 karakter)
    const mParent = cleanLot.match(/^([ML]0\d)(\d{6})([A-Z])(\d)$/i);
    if (mParent) {
      const formula = mParent[1].toUpperCase();
      const op = mParent[3].toUpperCase();
      const sh = mParent[4];

      form.lot = `${formula}${mParent[2]}${op}${sh}`;
      form.kode = formula;
      form.shift = sh;

      const matchedOp = (configStore.activeOperators || []).find(o => o.kodeOperator === op && isMachineMatch(o.mesin, 'CASTING'))
        || (configStore.operatorList || []).find(o => o.kodeOperator === op);
      if (matchedOp) {
        form.operator = matchedOp.nama;
        form.kodeOperator = matchedOp.kodeOperator;
      } else {
        form.kodeOperator = op;
      }
      if (!form.turunan || !/^[A-Z]\d{2}$/i.test(form.turunan)) {
        form.turunan = 'A01';
      }
      return;
    }
  } else if (!isCasting && form.lot) {
    // Mesin selain Casting (misal SLITTING):
    // Jika lot diawali kode formula inhouse ([M|L]0*), otomatis isi formula jika belum terisi
    if (/^[ML]0\d/i.test(form.lot)) {
      const formula = form.lot.substring(0, 3).toUpperCase();
      if (!form.kode || !isEditing.value) {
        form.kode = formula;
      }
    }
  }
};

const extractRewindSourceParts = (roll) => {
  if (!roll) return { parentLot: '', slittingTurunan: '' };
  let lot = String(roll.lot || '').trim();
  let turunan = String(roll.turunan || '').trim();

  let slittingTurunan = '';
  if (turunan) {
    const norm = normalizeTurunan(turunan);
    if (norm.includes('/')) {
      slittingTurunan = norm.split('/')[0].trim().toUpperCase();
    } else {
      slittingTurunan = norm.toUpperCase();
    }
  }

  // Jika turunan kosong, cek apakah lot memiliki format dengan slash dan bagian akhir adalah turunan (contoh m07260826a101/f102/ha03)
  if (!slittingTurunan && lot.includes('/')) {
    const parts = lot.split('/').map(s => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      const last = parts[parts.length - 1];
      if (/^[A-Za-z]{1,3}\d{1,3}$/i.test(last)) {
        slittingTurunan = last.toUpperCase();
      }
    }
  }

  let parentLot = lot;
  if (slittingTurunan) {
    parentLot = extractCleanParentLot(lot, slittingTurunan);
  } else {
    parentLot = extractCleanParentLot(lot, turunan);
  }

  return {
    parentLot: (parentLot || lot).replace(/\s+/g, '').toUpperCase(),
    slittingTurunan: slittingTurunan.toUpperCase()
  };
};

const selectWipRoll = (roll) => {
  if (!roll) return;
  const isRewind = form.mesin === 'REWIND';
  const isCasting = String(form.mesin || '').toUpperCase() === 'CASTING';

  if (isRewind) {
    const rParts = extractRewindSourceParts(roll);
    form.lot = rParts.parentLot || extractCleanParentLot(roll.lot, roll.turunan) || (roll.lot || form.lot || '').replace(/\s+/g, '').toUpperCase();
    const activeOp = getActiveShiftOperator('REWIND');
    if (activeOp) {
      form.operator = activeOp.nama;
      form.kodeOperator = activeOp.kodeOperator;
    }
    const opCode = activeOp?.kodeOperator || form.kodeOperator || 'J';
    const shiftDigit = String(form.shift || '1').includes('2') ? '2' : (String(form.shift || '1').includes('3') ? '3' : '1');
    if (!isEditing.value) {
      const rewindChild = `${opCode}${shiftDigit}01`;
      form.turunan = rParts.slittingTurunan ? `${rParts.slittingTurunan}/${rewindChild}` : rewindChild;
    } else {
      form.turunan = getSmartNextRewindTurunan({
        lot: form.lot,
        parentTurunan: rParts.slittingTurunan || '',
        shift: form.shift,
        kodeOperator: opCode
      });
    }
  } else if (isCasting) {
    let cleanLot = (roll.lot || form.lot || '').replace(/\s+/g, '').toUpperCase();
    const mFull = cleanLot.match(/^([ML]0\d)(\d{6})([A-Z])(\d)([A-Z])(\d{1,2})$/i);
    if (mFull) {
      cleanLot = `${mFull[1].toUpperCase()}${mFull[2]}${mFull[3].toUpperCase()}${mFull[4]}`;
    } else {
      const cleanExtracted = extractCleanParentLot(cleanLot, roll.turunan);
      if (cleanExtracted) cleanLot = cleanExtracted;
    }
    form.lot = cleanLot;
    if (!isEditing.value) {
      form.turunan = 'A01';
    } else if (roll.turunan) {
      form.turunan = roll.turunan;
    }
  } else {
    const cleanLot = extractCleanParentLot(roll.lot, roll.turunan);
    form.lot = (cleanLot || roll.lot || form.lot || '').replace(/\s+/g, '').toUpperCase();
    if (!isEditing.value) {
      const opPrefix = form.kodeOperator || 'H';
      form.turunan = `${opPrefix}A01`;
    } else if (roll.turunan) {
      form.turunan = roll.turunan;
    }
  }

  modalSearchQuery.value = form.lot;
  if (roll.spk) form.spk = String(roll.spk).trim().toUpperCase();
  if (roll.kodeFormula) form.kode = roll.kodeFormula;
  if (roll.jenis) form.jenis = roll.jenis;
  if (roll.thickness) form.thickness = String(roll.thickness);

  // Alirkan dimensi jumbo WIP ke Parent Lot (Induk)
  form.parentWidth = roll.width ? parseFloat(roll.width) : '';
  form.parentMeter = (roll.length || roll.meter) ? parseFloat(roll.length || roll.meter) : '';
  form.parentBeratAktual = (roll.berat || roll.netto) ? parseFloat(roll.berat || roll.netto) : '';

  // Khusus mesin REWIND: width otomatis terisi sesuai parent roll
  // Mesin lain: kosongkan width child agar diisi manual oleh operator
  if (isRewind && roll.width) {
    form.width = String(roll.width);
  } else {
    form.width = '';
  }
  form.length = '';
  form.meter = '';
  form.netto = '';

  form.supplier = (roll.supplier || '').replace(/\s+/g, '').toUpperCase() || 'INHOUSE';
  
  syncFormulaConfigs();
  selectedWipRoll.value = roll;
  showWipModal.value = false;
  userDismissedWipModal.value = true;
  updateAutoFields();
  if (!isEditing.value && (!form.subKodeNumeric || form.subKode === '0000')) {
    const nextSubNum = getSmartNextSubKode(null, form.mesin, form.kodePack);
    form.subKodeType = 'numeric';
    form.subKodeNumeric = String(nextSubNum);
    form.subKode = String(nextSubNum).padStart(4, '0');
    form.status = 'PASS';
  }
  previousInfo.initialSuggestedTurunan = form.turunan;

  nextTick(() => {
    if (isRewind && turunanInputRef.value) {
      turunanInputRef.value.focus?.();
      const len = form.turunan.length;
      turunanInputRef.value.setSelectionRange?.(len, len);
    } else if (widthInputRef.value) {
      widthInputRef.value.focus?.();
      widthInputRef.value.select?.();
    }
  });
};

const selectDataRoll = (roll) => {
  if (!roll) return;
  const isRewind = form.mesin === 'REWIND';
  const isCasting = String(form.mesin || '').toUpperCase() === 'CASTING';

  if (isRewind) {
    const rParts = extractRewindSourceParts(roll);
    form.lot = rParts.parentLot || extractCleanParentLot(roll.lot, roll.turunan) || (roll.lot || form.lot || '').replace(/\s+/g, '').toUpperCase();
    const activeOp = getActiveShiftOperator('REWIND');
    if (activeOp) {
      form.operator = activeOp.nama;
      form.kodeOperator = activeOp.kodeOperator;
    }
    const opCode = activeOp?.kodeOperator || form.kodeOperator || 'J';
    const shiftDigit = String(form.shift || '1').includes('2') ? '2' : (String(form.shift || '1').includes('3') ? '3' : '1');
    if (!isEditing.value) {
      const rewindChild = `${opCode}${shiftDigit}01`;
      form.turunan = rParts.slittingTurunan ? `${rParts.slittingTurunan}/${rewindChild}` : rewindChild;
    } else {
      form.turunan = getSmartNextRewindTurunan({
        lot: form.lot,
        parentTurunan: rParts.slittingTurunan || '',
        shift: form.shift,
        kodeOperator: opCode
      });
    }
  } else if (isCasting) {
    let cleanLot = (roll.lot || form.lot || '').replace(/\s+/g, '').toUpperCase();
    const mFull = cleanLot.match(/^([ML]0\d)(\d{6})([A-Z])(\d)([A-Z])(\d{1,2})$/i);
    if (mFull) {
      cleanLot = `${mFull[1].toUpperCase()}${mFull[2]}${mFull[3].toUpperCase()}${mFull[4]}`;
    } else {
      const cleanExtracted = extractCleanParentLot(cleanLot, roll.turunan);
      if (cleanExtracted) cleanLot = cleanExtracted;
    }
    form.lot = cleanLot;
    if (!isEditing.value) {
      form.turunan = 'A01';
    } else if (roll.turunan) {
      form.turunan = roll.turunan;
    }
    if (roll.operator || roll.kodeOperator) {
      form.operator = roll.operator || form.operator;
      form.kodeOperator = roll.kodeOperator || form.kodeOperator;
    }
  } else {
    const cleanLot = extractCleanParentLot(roll.lot, roll.turunan);
    form.lot = (cleanLot || roll.lot || form.lot || '').replace(/\s+/g, '').toUpperCase();
    if (!isEditing.value) {
      const opPrefix = form.kodeOperator || 'H';
      form.turunan = `${opPrefix}A01`;
    } else if (roll.turunan) {
      form.turunan = roll.turunan;
    }
    if (roll.operator || roll.kodeOperator) {
      form.operator = roll.operator || form.operator;
      form.kodeOperator = roll.kodeOperator || form.kodeOperator;
    }
  }

  modalSearchQuery.value = form.lot;
  if (roll.spk) form.spk = String(roll.spk).trim().toUpperCase();
  if (roll.kodeFormula || roll.kodeFg) form.kode = roll.kodeFormula || roll.kodeFg;
  if (roll.jenis) form.jenis = roll.jenis;
  if (roll.thickness) form.thickness = String(roll.thickness);

  // Alirkan dimensi jumbo Data Roll ke Parent Lot (Induk)
  form.parentWidth = roll.width ? parseFloat(roll.width) : '';
  form.parentMeter = (roll.length || roll.meter) ? parseFloat(roll.length || roll.meter) : '';
  form.parentBeratAktual = (roll.netto || roll.berat) ? parseFloat(roll.netto || roll.berat) : '';

  // Khusus mesin REWIND: width otomatis terisi sesuai parent roll
  // Mesin lain: kosongkan width child agar diisi manual oleh operator
  if (isRewind && roll.width) {
    form.width = String(roll.width);
  } else {
    form.width = '';
  }
  form.length = '';
  form.meter = '';
  form.netto = '';

  form.supplier = (roll.supplier || '').replace(/\s+/g, '').toUpperCase() || 'INHOUSE';
  if (roll.qualityStatus || roll.status) form.status = String(roll.qualityStatus || roll.status).toUpperCase();
  
  syncFormulaConfigs();
  selectedWipRoll.value = roll;
  showWipModal.value = false;
  userDismissedWipModal.value = true;
  updateAutoFields();
  if (!isEditing.value && (!form.subKodeNumeric || form.subKode === '0000')) {
    const nextSubNum = getSmartNextSubKode(null, form.mesin, form.kodePack);
    form.subKodeType = 'numeric';
    form.subKodeNumeric = String(nextSubNum);
    form.subKode = String(nextSubNum).padStart(4, '0');
    form.status = 'PASS';
  }
  previousInfo.initialSuggestedTurunan = form.turunan;

  nextTick(() => {
    if (isRewind && turunanInputRef.value) {
      turunanInputRef.value.focus?.();
      const len = form.turunan.length;
      turunanInputRef.value.setSelectionRange?.(len, len);
    } else if (widthInputRef.value) {
      widthInputRef.value.focus?.();
      widthInputRef.value.select?.();
    }
  });
};

const formatNumber = (val) => {
  const num = parseFloat(val);
  return isNaN(num) ? '0' : num.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
};

// Role-Based Locking: Verified labels are locked for Operator, editable only by Admin
const isLockedForUser = (item) => {
  if (!item) return false;
  return Boolean((item.verified === 1 || item.verified === true) && authStore.isOperator);
};

// Dynamic sticky top offset for Parent-Child rows below the control bar
const controlBarRef = ref(null);
const controlBarBottom = ref(172);

const updateControlBarOffset = () => {
  if (controlBarRef.value) {
    const rect = controlBarRef.value.getBoundingClientRect();
    // Navbar height is 64px (top-16). Control bar sits at 64px.
    // Dempet 100% tanpa celah (flush seamless stack):
    controlBarBottom.value = Math.round(64 + rect.height);
  }
};

// Column Visibility Management (Defaults clean and uncluttered)
const defaultColumns = {
  id: true,
  uniqId: false,
  tanggal: true,
  mesin: true,
  operator: true,
  supplier: false,
  spk: true,
  lot: true,
  dimensi: true,
  kodePack: true,
  status: true,
  bulan: false,
  aksi: true
};

const visibleColumns = reactive({ ...defaultColumns });
const showColumnModal = ref(false);

const columnList = [
  { key: 'id', label: 'No / ID Record' },
  { key: 'uniqId', label: 'UNIQ ID' },
  { key: 'tanggal', label: 'Tanggal' },
  { key: 'mesin', label: 'Mesin' },
  { key: 'operator', label: 'Operator' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'spk', label: 'No. SPK' },
  { key: 'lot', label: 'No Lot Akhir' },
  { key: 'dimensi', label: 'Dimensi & Berat' },
  { key: 'kodePack', label: 'Kode Pack' },
  { key: 'status', label: 'Status QC' },
  { key: 'bulan', label: 'Bulan' },
  { key: 'aksi', label: 'Tombol Aksi Cepat' }
];

const activeColumnCount = computed(() => {
  return Object.values(visibleColumns).filter(Boolean).length;
});

const openColumnModal = () => {
  showColumnModal.value = true;
};

const saveColumnSettings = async () => {
  await saveSetting('visible_columns', { ...visibleColumns });
  showColumnModal.value = false;
};

const resetColumns = async () => {
  Object.assign(visibleColumns, defaultColumns);
  await saveSetting('visible_columns', { ...defaultColumns });
};

const toggleAllColumns = (val) => {
  columnList.forEach(c => {
    visibleColumns[c.key] = val;
  });
};

// Row Action Context Modal
const showRowActionModal = ref(false);
const selectedRowItem = ref(null);

const openRowActionModal = (item) => {
  selectedRowItem.value = item;
  showRowActionModal.value = true;
};

const handleRowAction = (action) => {
  const actionType = (typeof action === 'object' && action !== null) ? action.type : action;
  const item = (typeof action === 'object' && action !== null && action.item) ? action.item : selectedRowItem.value;
  if (!item) return;
  showRowActionModal.value = false;

  if (actionType === 'preview') {
    previewSingle(item);
  } else if (actionType === 'edit') {
    if (isLockedForUser(item)) {
      alert('🔒 Perhatian: Data label ini telah diapprove oleh Admin di DE Report dan TERKUNCI untuk Operator.\n\nBeralih ke Role Admin di Navbar jika Anda memiliki wewenang untuk mengubah data ini.');
      return;
    }
    openModal(item);
  } else if (actionType === 'duplicate') {
    duplicateData(item);
  } else if (actionType === 'delete') {
    if (isLockedForUser(item)) {
      alert('🔒 Perhatian: Data label ini telah diapprove oleh Admin di DE Report dan TERKUNCI untuk Operator.\n\nBeralih ke Role Admin di Navbar jika Anda ingin menghapus data ini.');
      return;
    }
    deleteData(item);
  }
};

const selectedIds = ref([]);
const showModal = ref(false);
const showPreviewModal = ref(false);
const isEditing = ref(false);
const isSubmittingLabel = ref(false);
const isSavingShift = ref(false);
const isSavingParentLot = ref(false);
const previewItems = ref([]);

const toggleSortOrder = () => {
  labelStore.sortOrder = labelStore.sortOrder === 'asc' ? 'desc' : 'asc';
};

const sortByColumn = (col) => {
  if (labelStore.sortBy === col) {
    labelStore.sortOrder = labelStore.sortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    labelStore.sortBy = col;
    labelStore.sortOrder = (col === 'tanggal' || col === 'id' || col === 'netto') ? 'desc' : 'asc';
  }
};

const previewPages = computed(() => {
  const pages = [];
  for (let i = 0; i < previewItems.value.length; i += 4) {
    pages.push(previewItems.value.slice(i, i + 4));
  }
  return pages;
});

// ── HIERARCHY / PARENT-CHILD VIEW STATE & LOGIC ─────────────────────────────
const viewMode = ref('table'); // 'table' | 'hierarchy'
const latestRowAnchorRef = ref(null);

const scrollToLatestEntry = (delay = 200) => {
  if (viewMode.value !== 'table') return;
  nextTick(() => {
    setTimeout(() => {
      if (latestRowAnchorRef.value) {
        latestRowAnchorRef.value.scrollIntoView({ behavior: 'smooth', block: 'end' });
      } else {
        const el = document.getElementById('latest-label-row-anchor');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      }
    }, delay);
  });
};

const lastNonBlownSort = reactive({
  sortBy: 'hierarki',
  sortOrder: 'asc'
});
let isSwitchingMachineSort = false;
let activeSortProfile = isBlownMachine(labelStore.filterMesin) ? 'blown' : 'default';

const isNewestFirstSort = () => labelStore.sortBy === 'id' && labelStore.sortOrder === 'desc';

const scrollToTableTop = (delay = 150) => {
  if (viewMode.value !== 'table') return;
  nextTick(() => {
    setTimeout(() => {
      const el = document.getElementById('label-table-top-anchor');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, delay);
  });
};

const syncTablePositionForSort = (delay = 200) => {
  if (viewMode.value !== 'table') return;
  if (isNewestFirstSort()) {
    labelStore.currentPage = 1;
    scrollToTableTop(delay);
  } else {
    labelStore.currentPage = Math.max(1, labelStore.totalPages);
    scrollToLatestEntry(delay);
  }
};

const applyDefaultSortForMachine = (mesin) => {
  const nextProfile = isBlownMachine(mesin) ? 'blown' : 'default';
  if (nextProfile === activeSortProfile) return;

  isSwitchingMachineSort = true;
  if (nextProfile === 'blown') {
    lastNonBlownSort.sortBy = labelStore.sortBy;
    lastNonBlownSort.sortOrder = labelStore.sortOrder;
    labelStore.sortBy = 'id';
    labelStore.sortOrder = 'desc';
  } else {
    labelStore.sortBy = lastNonBlownSort.sortBy || 'hierarki';
    labelStore.sortOrder = lastNonBlownSort.sortOrder || 'asc';
  }
  activeSortProfile = nextProfile;
  nextTick(() => {
    isSwitchingMachineSort = false;
  });
};

watch([() => labelStore.sortBy, () => labelStore.sortOrder], ([newSortBy, newSortOrder]) => {
  if (isSwitchingMachineSort) return;
  if (!isBlownMachine(labelStore.filterMesin)) {
    lastNonBlownSort.sortBy = newSortBy;
    lastNonBlownSort.sortOrder = newSortOrder;
  }
});

watch(() => labelStore.filterMesin, (newMesin) => {
  applyDefaultSortForMachine(newMesin);
  if (viewMode.value === 'table') {
    syncTablePositionForSort(150);
  }
});

watch(viewMode, (newMode) => {
  if (newMode === 'table') {
    syncTablePositionForSort();
  }
});

const expandedDates = reactive({});
const expandedShifts = reactive({});
const expandedLots = reactive({});

// Pagination Khusus Mode Hierarki (Mencegah browser freeze saat ribuan data/ratusan tanggal)
const hierarchyPage = ref(1);
const hierarchyDatesPerPage = ref(5); // Default 5 tanggal per halaman agar sangat cepat & enteng

// Reset halaman hierarki saat search query atau filter berubah
watch([() => labelStore.searchTerm, () => labelStore.filterMesin, () => labelStore.filterStatus], () => {
  hierarchyPage.value = 1;
});

// Reset pilihan ceklis row setiap berpindah mesin, halaman (tabel & hierarki), atau filter
watch(
  [
    () => labelStore.filterMesin,
    () => labelStore.currentPage,
    hierarchyPage,
    () => labelStore.filterStatus,
    () => labelStore.searchTerm
  ],
  () => {
    selectedIds.value = [];
  }
);

// Daftar seluruh tanggal unik yang cocok dengan filter aktif
const allHierarchyDates = computed(() => {
  const items = labelStore.filteredLabels;
  if (!items || items.length === 0) return [];
  const dateSet = new Set();
  items.forEach(item => {
    dateSet.add(item.tanggal || 'Tanpa Tanggal');
  });
  return Array.from(dateSet).sort((a, b) => {
    if (a === 'Tanpa Tanggal') return 1;
    if (b === 'Tanpa Tanggal') return -1;
    return new Date(b).getTime() - new Date(a).getTime();
  });
});

const totalHierarchyPages = computed(() => {
  return Math.ceil(allHierarchyDates.value.length / hierarchyDatesPerPage.value) || 1;
});

const paginatedHierarchyDates = computed(() => {
  const start = (hierarchyPage.value - 1) * hierarchyDatesPerPage.value;
  return allHierarchyDates.value.slice(start, start + hierarchyDatesPerPage.value);
});

const activeFocusHierarchyKeys = computed(() => {
  const tree = hierarchyTree.value;
  if (!tree || tree.length === 0) return { dateKey: null, shiftKey: null, lotKey: null };

  // Tanggal pertama di tree (tanggal paling baru)
  const targetDate = tree[0];
  if (!targetDate || !targetDate.shifts || targetDate.shifts.length === 0) {
    return { dateKey: targetDate?.date || null, shiftKey: null, lotKey: null };
  }

  // Cari shift dan lot yang memuat roll terakhir (turunan atau kode pack paling akhir)
  // Shift terakhir dalam tanggal tersebut
  const targetShift = targetDate.shifts[targetDate.shifts.length - 1];
  if (!targetShift || !targetShift.lots || targetShift.lots.length === 0) {
    return { dateKey: targetDate.date, shiftKey: targetShift?.uniqueKey || null, lotKey: null };
  }

  // Lot terakhir dalam shift tersebut
  const targetLot = targetShift.lots[targetShift.lots.length - 1];
  return {
    dateKey: targetDate.date,
    shiftKey: targetShift.uniqueKey,
    lotKey: targetLot?.uniqueKey || null
  };
});

const isDateExpanded = (dateKey) => {
  if (expandedDates[dateKey] !== undefined) {
    return expandedDates[dateKey];
  }
  // Jika sedang mencari kata kunci, otomatis buka tanggal yang cocok
  if (labelStore.searchTerm) return true;
  // Default: Hanya tanggal terakhir (paling baru) yang terbuka
  return dateKey === activeFocusHierarchyKeys.value.dateKey;
};

const isShiftExpanded = (uniqueKey) => {
  if (expandedShifts[uniqueKey] !== undefined) {
    return expandedShifts[uniqueKey];
  }
  if (labelStore.searchTerm) return true;
  // Default: Hanya shift yang memuat lot/turunan/kodepack terakhir yang terbuka
  return uniqueKey === activeFocusHierarchyKeys.value.shiftKey;
};

const isLotExpanded = (uniqueKey) => {
  if (expandedLots[uniqueKey] !== undefined) {
    return expandedLots[uniqueKey];
  }
  if (labelStore.searchTerm) return true;
  // Default: Hanya lot yang memuat turunan atau kode pack terakhir yang terbuka
  return uniqueKey === activeFocusHierarchyKeys.value.lotKey;
};

const toggleDateExpand = (dateKey) => {
  expandedDates[dateKey] = !isDateExpanded(dateKey);
};

const toggleShiftExpand = (uniqueKey) => {
  expandedShifts[uniqueKey] = !isShiftExpanded(uniqueKey);
};

const toggleLotExpand = (uniqueKey) => {
  expandedLots[uniqueKey] = !isLotExpanded(uniqueKey);
};

const expandAllHierarchy = () => {
  hierarchyTree.value.forEach(d => {
    expandedDates[d.date] = true;
    (d.shifts || []).forEach(s => {
      expandedShifts[s.uniqueKey] = true;
      (s.lots || []).forEach(l => {
        expandedLots[l.uniqueKey] = true;
      });
    });
  });
};

const collapseAllHierarchy = () => {
  hierarchyTree.value.forEach(d => {
    expandedDates[d.date] = false;
    (d.shifts || []).forEach(s => {
      expandedShifts[s.uniqueKey] = false;
      (s.lots || []).forEach(l => {
        expandedLots[l.uniqueKey] = false;
      });
    });
  });
};

const isAllHierarchyExpanded = computed(() => {
  if (!hierarchyTree.value || hierarchyTree.value.length === 0) return false;
  return hierarchyTree.value.every(d => {
    if (!isDateExpanded(d.date)) return false;
    return (d.shifts || []).every(s => {
      if (!isShiftExpanded(s.uniqueKey)) return false;
      return (s.lots || []).every(l => isLotExpanded(l.uniqueKey));
    });
  });
});

const toggleAllHierarchy = () => {
  if (isAllHierarchyExpanded.value) {
    collapseAllHierarchy();
  } else {
    expandAllHierarchy();
  }
};

const handleReseed100Dummy = async () => {
  if (confirm('Hapus seluruh data label dan buat ulang 100 data simulasi standar sesuai aturan sistem (Kode Pack, Turunan, Operator, dsb)?')) {
    await labelStore.reseed100DummyLabels();
  }
};

// ── HIERARCHY CIRCULAR CHECKBOX SELECTION HELPERS ─────────────────────────────
const toggleSelectItem = (id) => {
  const idx = selectedIds.value.indexOf(id);
  if (idx !== -1) {
    selectedIds.value.splice(idx, 1);
  } else {
    selectedIds.value.push(id);
  }
};

const isLotAllSelected = (lotNode) => {
  if (!lotNode || !lotNode.items || lotNode.items.length === 0) return false;
  return lotNode.items.every(item => selectedIds.value.includes(item.id));
};

const isLotSomeSelected = (lotNode) => {
  if (!lotNode || !lotNode.items || lotNode.items.length === 0) return false;
  const count = lotNode.items.filter(item => selectedIds.value.includes(item.id)).length;
  return count > 0 && count < lotNode.items.length;
};

const toggleSelectLot = (lotNode) => {
  if (!lotNode || !lotNode.items) return;
  const lotItemIds = lotNode.items.map(i => i.id);
  const allSelected = isLotAllSelected(lotNode);
  if (allSelected) {
    selectedIds.value = selectedIds.value.filter(id => !lotItemIds.includes(id));
  } else {
    selectedIds.value = Array.from(new Set([...selectedIds.value, ...lotItemIds]));
  }
};

const isShiftAllSelected = (shiftNode) => {
  if (!shiftNode || !shiftNode.items || shiftNode.items.length === 0) return false;
  return shiftNode.items.every(item => selectedIds.value.includes(item.id));
};

const isShiftSomeSelected = (shiftNode) => {
  if (!shiftNode || !shiftNode.items || shiftNode.items.length === 0) return false;
  const count = shiftNode.items.filter(item => selectedIds.value.includes(item.id)).length;
  return count > 0 && count < shiftNode.items.length;
};

const toggleSelectShift = (shiftNode) => {
  if (!shiftNode || !shiftNode.items) return;
  const shiftItemIds = shiftNode.items.map(i => i.id);
  const allSelected = isShiftAllSelected(shiftNode);
  if (allSelected) {
    selectedIds.value = selectedIds.value.filter(id => !shiftItemIds.includes(id));
  } else {
    selectedIds.value = Array.from(new Set([...selectedIds.value, ...shiftItemIds]));
  }
};

const getDateItemIds = (dateNode) => {
  if (!dateNode || !dateNode.shifts) return [];
  const ids = [];
  dateNode.shifts.forEach(shift => {
    if (shift.items) {
      shift.items.forEach(item => ids.push(item.id));
    }
  });
  return ids;
};

const isDateAllSelected = (dateNode) => {
  const ids = getDateItemIds(dateNode);
  if (ids.length === 0) return false;
  return ids.every(id => selectedIds.value.includes(id));
};

const isDateSomeSelected = (dateNode) => {
  const ids = getDateItemIds(dateNode);
  if (ids.length === 0) return false;
  const count = ids.filter(id => selectedIds.value.includes(id)).length;
  return count > 0 && count < ids.length;
};

const toggleSelectDate = (dateNode) => {
  const ids = getDateItemIds(dateNode);
  if (ids.length === 0) return;
  const allSelected = isDateAllSelected(dateNode);
  if (allSelected) {
    selectedIds.value = selectedIds.value.filter(id => !ids.includes(id));
  } else {
    selectedIds.value = Array.from(new Set([...selectedIds.value, ...ids]));
  }
};

function resolveOperator(item) {
  if (!item) return null;
  const list = configStore.operatorList || [];
  if (!list.length) return null;

  const rawOp = String(item.operator || '').trim();
  const rawCode = String(item.kodeOperator || '').trim();
  const machine = String(item.mesin || '').trim().toUpperCase();
  const targetDate = item.tanggalShift || item.tanggalProduksi || item.tanggal || (item.createdAt ? String(item.createdAt).slice(0, 10) : null);

  // 0. ATURAN KHUSUS MESIN REWIND:
  // Pada mesin REWIND, operator HANYA BOLEH operator REWIND (DZAKI [J] atau DAVVA [K]).
  // Kode operator di awal prefix turunan compound (seperti 'I' pada 'IB02/J101' atau 'IB02 J101') adalah turunan slitting parent,
  // BUKAN operator mesin rewind! Kode operator rewind berada di segmen rewind (J101 -> 'J' = Dzaki).
  if (machine === 'REWIND' || (item.kodePack && String(item.kodePack).toUpperCase().startsWith('R'))) {
    const rewindCode = getOperatorCodeFromTurunan(item.turunan, 'REWIND');
    if (rewindCode) {
      if (typeof configStore.getOperatorByDate === 'function') {
        const byDate = configStore.getOperatorByDate(rewindCode, 'REWIND', targetDate);
        if (byDate) return byDate;
      }
      const byCodeRewind = list.find(o => isMachineMatch(o.mesin, 'REWIND') && o.kodeOperator && o.kodeOperator.toUpperCase() === rewindCode.toUpperCase() && o.active !== false)
        || list.find(o => isMachineMatch(o.mesin, 'REWIND') && o.kodeOperator && o.kodeOperator.toUpperCase() === rewindCode.toUpperCase());
      if (byCodeRewind) return byCodeRewind;
    }
    if (rawCode) {
      const byRawCodeRewind = list.find(o => isMachineMatch(o.mesin, 'REWIND') && o.kodeOperator && o.kodeOperator.toUpperCase() === rawCode.toUpperCase());
      if (byRawCodeRewind) return byRawCodeRewind;
    }
    if (rawOp) {
      const byRawOpRewind = list.find(o => isMachineMatch(o.mesin, 'REWIND') && o.nama && o.nama.toUpperCase().includes(rawOp.toUpperCase()));
      if (byRawOpRewind) return byRawOpRewind;
    }
    const rewindDefault = list.find(o => isMachineMatch(o.mesin, 'REWIND') && o.active !== false)
      || list.find(o => isMachineMatch(o.mesin, 'REWIND'));
    if (rewindDefault) return rewindDefault;
  }

  // 1. PRIORITAS UTAMA: Ekstrak kode operator sah (dari kodeOperator atau dari Turunan) dan cocokkan Masa Jabatan
  let effectiveCode = rawCode;
  if (!effectiveCode && item.turunan) {
    effectiveCode = getOperatorCodeFromTurunan(item.turunan, machine) || '';
  }

  if (effectiveCode) {
    if (typeof configStore.getOperatorByDate === 'function') {
      const byDate = configStore.getOperatorByDate(effectiveCode, machine, targetDate);
      if (byDate) return byDate;
    }

    const byCodeMachine = list.find(o => o.kodeOperator && o.kodeOperator.toUpperCase() === effectiveCode.toUpperCase() && o.mesin && o.mesin.toUpperCase() === machine && o.active !== false)
      || list.find(o => o.kodeOperator && o.kodeOperator.toUpperCase() === effectiveCode.toUpperCase() && o.mesin && o.mesin.toUpperCase() === machine);
    if (byCodeMachine) return byCodeMachine;

    const byCode = list.find(o => o.kodeOperator && o.kodeOperator.toUpperCase() === effectiveCode.toUpperCase() && o.active !== false)
      || list.find(o => o.kodeOperator && o.kodeOperator.toUpperCase() === effectiveCode.toUpperCase());
    if (byCode) return byCode;
  }

  // 2. Match by nama or bracketed in item.operator
  if (rawOp) {
    let cleanedOp = rawOp;
    if (cleanedOp.toUpperCase().startsWith('OPERATOR ')) {
      cleanedOp = cleanedOp.substring(9).trim();
    } else if (cleanedOp.toUpperCase() === 'OPERATOR') {
      cleanedOp = '';
    }

    if (cleanedOp) {
      // Bracketed match e.g. "GUNAWAN (G)" or "GUNAWAN [G]"
      const bracketMatch = cleanedOp.match(/^(.+?)\s*[\(\[]([A-Za-z0-9]+)[\)\]]$/);
      if (bracketMatch) {
        const bName = bracketMatch[1].trim().toUpperCase();
        const bCode = bracketMatch[2].trim().toUpperCase();
        if (typeof configStore.getOperatorByDate === 'function') {
          const byDate = configStore.getOperatorByDate(bCode, machine, targetDate);
          if (byDate) return byDate;
        }
        const byBracket = list.find(o => (o.kodeOperator && o.kodeOperator.toUpperCase() === bCode) || (o.nama && o.nama.toUpperCase() === bName));
        if (byBracket) return byBracket;
      }

      // Check if cleanedOp matches operator's nama
      const byNameMachine = list.find(o => o.nama && o.nama.toUpperCase() === cleanedOp.toUpperCase() && o.mesin && o.mesin.toUpperCase() === machine);
      if (byNameMachine) return byNameMachine;

      const byName = list.find(o => o.nama && o.nama.toUpperCase() === cleanedOp.toUpperCase());
      if (byName) return byName;
    }
  }

  return null;
}

function getOperatorDisplayName(item) {
  if (!item) return '—';
  const op = resolveOperator(item);
  if (op && op.nama) {
    return op.nama.toUpperCase();
  }
  const rawOp = (item.operator || '').trim();
  if (rawOp && rawOp.toUpperCase() !== 'OPERATOR' && !rawOp.toUpperCase().startsWith('OPERATOR ')) {
    return rawOp.toUpperCase();
  }
  if (item.turunan) {
    const targetDate = item.tanggalShift || item.tanggalProduksi || item.tanggal || (item.createdAt ? String(item.createdAt).slice(0, 10) : null);
    const fromTurunan = getOperatorFromTurunan(item.turunan, item.mesin, targetDate);
    if (fromTurunan) return fromTurunan.toUpperCase();
  }
  return rawOp ? rawOp.toUpperCase() : '—';
}

function getOperatorCode(item) {
  if (!item) return '';
  const op = resolveOperator(item);
  if (op && op.kodeOperator) return op.kodeOperator.toUpperCase();
  if (item.kodeOperator) return item.kodeOperator.toUpperCase();
  if (item.turunan) {
    const parsed = parseTurunan(item.turunan);
    if (parsed) {
      if (parsed.isCasting && parsed.op) return parsed.op.toUpperCase();
      if (parsed.prefix) return parsed.prefix.toUpperCase();
    }
  }
  return '';
}

function getOperatorInitial(item) {
  const name = getOperatorDisplayName(item);
  if (name && name !== '—' && name !== 'OPERATOR' && !name.startsWith('OPERATOR ')) {
    return name.charAt(0).toUpperCase();
  }
  const code = getOperatorCode(item);
  if (code) return code.charAt(0).toUpperCase();
  return 'O';
}

function getOperatorGroup(item) {
  const op = resolveOperator(item);
  return op && op.kodeGrup ? op.kodeGrup.toUpperCase() : '';
}

function resolveOperatorName(item) {
  if (!item) return 'OPERATOR';
  const op = resolveOperator(item);
  if (op && op.nama) {
    return `${op.nama} (${op.kodeOperator})`.toUpperCase();
  }
  const name = getOperatorDisplayName(item);
  const code = getOperatorCode(item);
  if (code && name !== '—' && !name.includes(code)) {
    return `${name} (${code})`.toUpperCase();
  }
  return name !== '—' ? name.toUpperCase() : 'OPERATOR';
}

function getOperatorFromTurunan(turunanVal, mesinVal, targetDateVal = null) {
  if (!turunanVal) return '';
  const parsed = parseTurunan(turunanVal);
  if (!parsed) return '';
  const opPrefix = (parsed.isCasting && parsed.op) ? parsed.op : parsed.prefix;
  if (!opPrefix) return '';

  if (typeof configStore.getOperatorByDate === 'function') {
    const byDate = configStore.getOperatorByDate(opPrefix, mesinVal, targetDateVal);
    if (byDate) return `${byDate.nama} (${byDate.kodeOperator})`;
  }

  const list = configStore.operatorList || [];
  const op = list.find(o => o.kodeOperator === opPrefix && (!mesinVal || !o.mesin || o.mesin.toUpperCase() === mesinVal.toUpperCase()))
    || list.find(o => o.kodeOperator === opPrefix);
  return op ? `${op.nama} (${op.kodeOperator})` : `OPERATOR ${opPrefix}`;
}

function isBlownMachine(mesin) {
  const m = String(mesin || '').trim().toUpperCase();
  return m.includes('BLOWN') || /^BF\d*$/i.test(m);
}

const formatDateToDDMMYY = (dateStr) => {
  if (!dateStr) return '';
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}${m[2]}${m[1].slice(-2)}`;
  return '';
};

const getBlownOperatorGrup = () => {
  const ops = configStore.operatorList || [];
  const targetName = String(form.operator || '').trim().toUpperCase();
  const targetCode = String(form.kodeOperator || '').trim().toUpperCase();
  const matched = ops.find(o =>
    (targetName && String(o.nama || '').trim().toUpperCase() === targetName && isMachineMatch(o.mesin, form.mesin))
    || (targetCode && String(o.kodeOperator || '').trim().toUpperCase() === targetCode && isMachineMatch(o.mesin, form.mesin))
  ) || ops.find(o =>
    (targetName && String(o.nama || '').trim().toUpperCase() === targetName)
    || (targetCode && String(o.kodeOperator || '').trim().toUpperCase() === targetCode)
  );
  return String(matched?.kodeGrup || '').trim().toUpperCase();
};

const buildBlownLotPrefix = (customDateStr = null) => {
  const existingMatch = String(form.lot || '').trim().toUpperCase().match(/^(BF\d+)-/);
  const machinePrefix = existingMatch ? existingMatch[1] : 'BF1';
  const ddmmyy = formatDateToDDMMYY(customDateStr || form.tanggalManual || form.tanggal || form.tanggalShift || calculateShiftDate());
  const grup = getBlownOperatorGrup();
  const shift = String(form.shift || '').trim();
  const grupShift = `${grup}${shift}`;
  return `${machinePrefix}-${ddmmyy}-${grupShift}`;
};

const formatLotTable = (item) => {
  if (!item) return { parentLot: '', childTurunan: '' };
  let lotStr = (item.lot || '').trim();
  let turunanStr = (item.turunan || '').trim().toUpperCase();

  // 0a. Khusus Mesin BLOWN: BF1-DDMMYY-GRUPSHIFT, Turunan: A001 / B003
  if (isBlownMachine(item.mesin) || /^BF\d+-/i.test(lotStr)) {
    const cleanLot = lotStr.toUpperCase();
    const parts = cleanLot.split('-').filter(Boolean);
    if (parts.length >= 4 && /^[A-Z]\d{3,}$/.test(parts[parts.length - 1])) {
      return {
        parentLot: parts.slice(0, -1).join('-'),
        childTurunan: turunanStr || parts[parts.length - 1]
      };
    }
    return {
      parentLot: lotStr,
      childTurunan: turunanStr
    };
  }

  // 0. Khusus Mesin CASTING: [Formula 3][Date 6][Op 1][Shift 1] -> e.g. L01011026A2, Turunan: B01
  // Format Gabungan: L01011026A2B01 (TANPA PARSER '/')
  const isCasting = String(item.mesin || '').toUpperCase() === 'CASTING' || (/^[ML]0\d/i.test(lotStr) && !lotStr.includes('/'));
  if (isCasting) {
    const cleanLot = lotStr.toUpperCase();
    const cleanTurunan = turunanStr || 'A01';
    const mCastFull = cleanLot.match(/^([ML]0\d\d{6}[A-Z]\d)([A-Z]\d{1,2})$/);
    if (mCastFull) {
      return {
        parentLot: mCastFull[1],
        childTurunan: turunanStr || `${mCastFull[2].charAt(0)}${String(parseInt(mCastFull[2].slice(1), 10)).padStart(2, '0')}`
      };
    }
    return {
      parentLot: lotStr,
      childTurunan: cleanTurunan
    };
  }

  // 1. Jika item memiliki turunan eksplisit (dari input form manual atau parsing)
  if (turunanStr) {
    const upperLot = lotStr.toUpperCase();
    if (turunanStr.includes('/')) {
      const slittingPart = turunanStr.split('/')[0].trim().toUpperCase();
      if (slittingPart && upperLot.endsWith('/' + slittingPart)) {
        const parent = lotStr.slice(0, -(slittingPart.length + 1)).trim();
        return {
          parentLot: parent.split('/').map(s => s.trim()).join(' / '),
          childTurunan: turunanStr
        };
      }
    }
    if (upperLot.endsWith('/' + turunanStr)) {
      const parent = lotStr.slice(0, -(turunanStr.length + 1)).trim();
      return {
        parentLot: parent.split('/').map(s => s.trim()).join(' / '),
        childTurunan: turunanStr
      };
    } else if (upperLot.endsWith(turunanStr) && upperLot.length > turunanStr.length && !upperLot.endsWith('0' + turunanStr)) {
      const parent = lotStr.slice(0, -turunanStr.length).trim();
      return {
        parentLot: parent.split('/').map(s => s.trim()).join(' / '),
        childTurunan: turunanStr
      };
    } else {
      return {
        parentLot: lotStr.split('/').map(s => s.trim()).join(' / '),
        childTurunan: turunanStr
      };
    }
  }

  // 2. Jika item tidak memiliki turunan eksplisit, periksa apakah bagian akhir lot adalah turunan slitting
  if (lotStr.includes('/')) {
    const parts = lotStr.split('/').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const lastPart = parts[parts.length - 1];
      // Turunan slitting umumnya berupa format 1-2 huruf + 1-2 angka (misal HA01, A01, GA02)
      if (/^[A-Za-z]{1,2}\d{1,2}$/.test(lastPart)) {
        return {
          parentLot: parts.slice(0, -1).join(' / '),
          childTurunan: lastPart
        };
      }
    }
  }

  // 3. Fallback continuous lot parser
  const parsed = parseContinuousLot(lotStr, item.mesin || 'SLITTING', item.supplier || 'INHOUSE');
  if (parsed && parsed.baseLot && parsed.turunan && parsed.baseLot !== parsed.turunan) {
    return {
      parentLot: parsed.baseLot.split('/').map(s => s.trim()).join(' / '),
      childTurunan: parsed.turunan
    };
  }

  return {
    parentLot: lotStr,
    childTurunan: turunanStr || ''
  };
};

const labelPagination = computed(() => {
  const current = labelStore.currentPage || 1;
  const total = Math.max(1, labelStore.totalPages || 1);
  const windowSize = 5;

  let start = Math.max(1, current - windowSize);
  let end = Math.min(total, current + windowSize);

  const pages = [];
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return {
    current,
    total,
    pages,
    showFirst: start > 1,
    hasFirstEllipsis: start > 2,
    showLast: end < total,
    hasLastEllipsis: end < total - 1
  };
});

const jumpPageInput = ref('');
const jumpToPage = () => {
  const p = parseInt(jumpPageInput.value, 10);
  if (!isNaN(p) && p >= 1 && p <= (labelStore.totalPages || 1)) {
    labelStore.currentPage = p;
    jumpPageInput.value = '';
  } else {
    alert(`Masukkan nomor halaman antara 1 hingga ${labelStore.totalPages || 1}`);
  }
};

const getDensityForJenis = (jenis, kodeFormula = '') => {
  if (!jenis) return 0.91;
  const j = String(jenis).trim().toUpperCase();
  const k = String(kodeFormula || '').trim().toUpperCase();
  if (k) {
    const matched = configStore.filmConfigs.find(
      r => String(r.jenis || '').trim().toUpperCase() === j && String(r.kodeFormula || '').trim().toUpperCase() === k
    );
    if (matched && matched.density) return parseFloat(matched.density);
  }
  return getDefaultDensityByJenis(j);
};

const calculateBeratTeori = (thick, width, meter, density) => {
  const t = parseFloat(thick) || 0;
  const w = parseFloat(width) || 0;
  const m = parseFloat(meter) || 0;
  const d = parseFloat(density) || 0.91;
  if (!t || !w || !m || !d) return 0;
  return (t * w * m * d) / 1000000;
};

const calculateChartinganWidthSummary = (items) => {
  const chartinganMap = new Map();
  (items || []).forEach(item => {
    const parsed = parseTurunan(item.turunan);
    const ch = parsed.chartingan || 'A';
    const w = parseFloat(item.width) || 0;
    if (!chartinganMap.has(ch)) {
      chartinganMap.set(ch, { chartingan: ch, width: w, rollCount: 1 });
    } else {
      chartinganMap.get(ch).rollCount++;
    }
  });

  const uniquePositions = Array.from(chartinganMap.values()).sort((a, b) => a.chartingan.localeCompare(b.chartingan));
  const baseChartWidth = uniquePositions.reduce((acc, pos) => acc + pos.width, 0);

  return {
    uniquePositions,
    baseChartWidth
  };
};

const calculateSequenceLengthSummary = (items) => {
  const sequenceMap = new Map();
  (items || []).forEach(item => {
    const parsed = parseTurunan(item.turunan);
    const seq = parsed.noUrut || 1;
    const len = parseFloat(item.meter || item.length) || 0;
    if (!sequenceMap.has(seq)) {
      sequenceMap.set(seq, { noUrut: seq, length: len, rolls: [item] });
    } else {
      const existing = sequenceMap.get(seq);
      existing.rolls.push(item);
      if (len > existing.length) {
        existing.length = len;
      }
    }
  });

  const uniqueSequences = Array.from(sequenceMap.values()).sort((a, b) => a.noUrut - b.noUrut);
  const totalParentLength = uniqueSequences.reduce((acc, s) => acc + s.length, 0);

  return {
    uniqueSequences,
    totalParentLength
  };
};

const spkPlanCache = new Map();
const findSpkPlanForLot = (spkNo) => {
  if (!spkNo || spkNo === '-' || spkNo === 'ALL') return null;
  const cleanSpk = String(spkNo).trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  if (!cleanSpk) return null;
  if (spkPlanCache.has(cleanSpk)) return spkPlanCache.get(cleanSpk);
  if (spkPlanCache.size > 1000) spkPlanCache.clear();

  const plans = spkStore.plans || [];
  const found = plans.find(p => {
    if (!p.spkNo) return false;
    const cleanP = String(p.spkNo).trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
    return cleanP === cleanSpk || cleanSpk.includes(cleanP) || cleanP.includes(cleanSpk);
  }) || null;
  spkPlanCache.set(cleanSpk, found);
  return found;
};

const wipRollCache = new Map();
const findWipRollForLot = (lotStr, spkNo) => {
  const cleanLot = (lotStr || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  const cleanSpk = (spkNo || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  const cacheKey = `${cleanLot}__${cleanSpk}`;
  if (wipRollCache.has(cacheKey)) return wipRollCache.get(cacheKey);
  if (wipRollCache.size > 2000) wipRollCache.clear();

  const allWip = wipStore.wipRolls || [];
  let found = null;
  if (cleanLot) {
    found = allWip.find(r => {
      const rLot = (r.lot || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
      return rLot && (rLot === cleanLot || rLot.includes(cleanLot) || cleanLot.includes(rLot));
    });
  }
  if (!found && cleanSpk && cleanSpk !== '-') {
    found = allWip.find(r => {
      const rSpk = (r.spk || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
      return rSpk && (rSpk === cleanSpk || rSpk.includes(cleanSpk));
    });
  }
  wipRollCache.set(cacheKey, found || null);
  return found || null;
};

const getSumChildWidthForLot = (items, spkPlan) => {
  if (!items || items.length === 0) return 0;
  
  // 1. PRIORITAS UTAMA: Akumulasi pisau fisik aktual dari roll-roll yang ada pada lot ini (misal A: 910mm + C: 1220mm = 2130mm)
  const chartSummary = calculateChartinganWidthSummary(items);
  if (chartSummary.baseChartWidth > 0 && chartSummary.uniquePositions.length > 1) {
    return chartSummary.baseChartWidth;
  }

  // 2. Jika baru terdata 1 posisi atau pisau belum lengkap, gunakan acuan rencana SPK jika ada
  if (spkPlan) {
    if (Array.isArray(spkPlan.upList) && spkPlan.upList.length > 0) {
      const sumUp = spkPlan.upList.reduce((acc, u) => acc + (parseFloat(u.lebar) || 0), 0);
      if (sumUp > 0) return sumUp;
    }
    const chartJson = typeof spkPlan.chartingJson === 'string' ? JSON.parse(spkPlan.chartingJson || '[]') : (spkPlan.chartingJson || []);
    if (Array.isArray(chartJson) && chartJson.length > 0) {
      const sumChart = chartJson.reduce((acc, c) => acc + (parseFloat(c.lebar || c.width) || 0), 0);
      if (sumChart > 0) return sumChart;
    }
  }

  const firstSeqRolls = items.filter(i => {
    const parsed = parseTurunan(i.turunan);
    return (parsed.noUrut || 1) === 1;
  });
  if (firstSeqRolls.length > 1) {
    const sumSet = firstSeqRolls.reduce((acc, r) => acc + (parseFloat(r.width) || 0), 0);
    if (sumSet > 0) return sumSet;
  }

  if (chartSummary.baseChartWidth > 0) {
    return chartSummary.baseChartWidth;
  }
  return parseFloat(items[0]?.width) || 0;
};

const hierarchyTree = computed(() => {
  // Hanya proses jika mode hierarki sedang aktif, untuk menghemat CPU & memori saat mode tabel
  if (viewMode.value !== 'hierarchy') return [];
  const items = labelStore.filteredLabels;
  if (!items || items.length === 0) return [];

  const targetDateSet = new Set(paginatedHierarchyDates.value);
  if (targetDateSet.size === 0) return [];

  // Group Level 1: Tanggal (HANYA proses item yang ada di halaman tanggal aktif)
  const dateMap = new Map();
  items.forEach(item => {
    const dateKey = item.tanggal || 'Tanpa Tanggal';
    if (targetDateSet.has(dateKey)) {
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, []);
      }
      dateMap.get(dateKey).push(item);
    }
  });

  // Urutan tanggal sesuai paginatedHierarchyDates
  const sortedDates = paginatedHierarchyDates.value.filter(d => dateMap.has(d));

  const tree = [];

  sortedDates.forEach(dateKey => {
    const dateItems = dateMap.get(dateKey);

    // Group Level 2: Mesin, Shift & Operator
    const shiftMap = new Map();
    dateItems.forEach(item => {
      const shiftNum = String(item.shift || '1');
      const machine = String(item.mesin || item.machineName || 'SLITTING').toUpperCase();
      const opName = resolveOperatorName(item);
      const shiftKey = `${machine} • Shift ${shiftNum} • ${opName}`;
      if (!shiftMap.has(shiftKey)) {
        shiftMap.set(shiftKey, { machine, shiftNum, opName, items: [] });
      }
      shiftMap.get(shiftKey).items.push(item);
    });

    const sortedShiftKeys = Array.from(shiftMap.keys()).sort();

    const shifts = [];
    let dateTotalNetto = 0;
    let dateTotalWaste = 0;
    let datePassCount = 0;
    let dateHoldCount = 0;
    let dateRejectCount = 0;

    sortedShiftKeys.forEach(shiftKey => {
      const shiftData = shiftMap.get(shiftKey);
      const shiftItems = shiftData.items;

      // Group Level 3: No Lot Induk Lengkap Sesuai Input User (Per Sesi Pengerjaan Jumbo Roll)
      const lotMap = new Map();
      shiftItems.forEach(item => {
        let parentLot = (item.lot || 'TANPA-LOT').trim().toUpperCase();
        const turunan = (item.turunan || '').trim().toUpperCase();
        const itemIsBlown = isBlownMachine(item.mesin) || /^BF\d+-/i.test(parentLot);

        if (itemIsBlown) {
          const dashParts = parentLot.split('-').filter(Boolean);
          if (dashParts.length >= 4 && /^[A-Z]\d{3,}$/.test(dashParts[dashParts.length - 1])) {
            parentLot = dashParts.slice(0, -1).join('-');
          }
        } else if (parentLot.includes('/')) {
          // Jika item.lot mengandung slash '/', periksa apakah segmen terakhir adalah turunan (misal /A01 atau /01)
          if (turunan && turunan.includes('/')) {
            const slittingPart = turunan.split('/')[0].trim();
            if (slittingPart && parentLot.endsWith('/' + slittingPart)) {
              parentLot = parentLot.slice(0, -(slittingPart.length + 1)).trim();
            }
          }
          if (turunan && parentLot.endsWith('/' + turunan)) {
            parentLot = parentLot.slice(0, -(turunan.length + 1)).trim();
          } else if (turunan) {
            const parts = parentLot.split('/').filter(Boolean);
            if (parts.length > 1 && parts[parts.length - 1] === turunan) {
              parentLot = parts.slice(0, -1).join('/');
            }
          }
        } else {
          // Lot continuous tanpa slash (misal Casting L01050125C2A12)
          const parsed = parseContinuousLot(parentLot, item.mesin || 'SLITTING', item.supplier || 'INHOUSE');
          if (parsed && parsed.baseLot && parsed.turunan && parsed.baseLot !== parsed.turunan) {
            parentLot = parsed.baseLot;
          }
        }

        const sessionOrder = itemIsBlown ? 1 : (item._lotSessionOrder || 1);
        const sessionPart = itemIsBlown ? 1 : (item._lotSessionPart || 1);
        const totalSessions = itemIsBlown ? 1 : (item._lotTotalSessions || 1);
        const lotGroupKey = (!itemIsBlown && totalSessions > 1) ? `${parentLot}__SESI_${sessionPart}_${sessionOrder}` : parentLot;

        if (!lotMap.has(lotGroupKey)) {
          lotMap.set(lotGroupKey, {
            pureLot: parentLot,
            isBlown: itemIsBlown,
            sessionOrder,
            sessionPart,
            totalSessions,
            items: []
          });
        }
        lotMap.get(lotGroupKey).items.push(item);
      });

      const lots = [];
      let shiftTotalNetto = 0;
      let shiftPassCount = 0;
      let shiftHoldCount = 0;
      let shiftRejectCount = 0;

      const firstShiftItem = shiftItems[0] || {};
      const shiftWaste = parseFloat(firstShiftItem.shiftWaste || firstShiftItem.parentWaste || 0) || 0;
      const shiftWasteNote = firstShiftItem.shiftWasteNote || firstShiftItem.parentWasteNote || '';

      lotMap.forEach((lotGroup, lotGroupKey) => {
        const pureLot = lotGroup.pureLot;
        const lotItems = lotGroup.items;
        // Group Level 4: Urutkan Turunan Berdasarkan No Urut Tarikan, Chartingan (Arm A/C), SubKode, dan ID
        // Khusus BLOWN: urutkan berdasarkan Kode Formula dulu, lalu No Urut, Sisi (A/B), SubKode, ID
        const sortedTurunan = [...lotItems].sort((a, b) => {
          if (lotGroup.isBlown) {
            const kodeComp = String(a.kode || '').trim().toUpperCase().localeCompare(
              String(b.kode || '').trim().toUpperCase(),
              undefined,
              { numeric: true, sensitivity: 'base' }
            );
            if (kodeComp !== 0) return kodeComp;
          }
          const parsedA = parseTurunan(a.turunan);
          const parsedB = parseTurunan(b.turunan);
          if (parsedA.noUrut !== parsedB.noUrut) {
            return parsedA.noUrut - parsedB.noUrut;
          }
          const armComp = (parsedA.chartingan || '').localeCompare(parsedB.chartingan || '');
          if (armComp !== 0) return armComp;

          // Jika sama, urutkan SubKode numerik resmi (>0) lebih dulu
          const subA = parseInt(String(a.subKode || '').trim(), 10);
          const subB = parseInt(String(b.subKode || '').trim(), 10);
          const validSubA = (!isNaN(subA) && subA > 0) ? subA : 999999;
          const validSubB = (!isNaN(subB) && subB > 0) ? subB : 999999;
          if (validSubA !== validSubB) return validSubA - validSubB;

          // ID timeline pembuatan
          return (Number(a.id) || 0) - (Number(b.id) || 0);
        });

        let lotTotalNetto = 0;
        sortedTurunan.forEach(t => {
          const n = parseFloat(t.netto || t.berat || 0) || 0;
          lotTotalNetto += n;
          shiftTotalNetto += n;
          dateTotalNetto += n;
          if (t.status === 'PASS' || t.status === 'OK') { shiftPassCount++; datePassCount++; }
          else if (t.status === 'HOLD') { shiftHoldCount++; dateHoldCount++; }
          else if (t.status === 'REJECT') { shiftRejectCount++; dateRejectCount++; }
        });

        const firstItem = sortedTurunan[0] || {};
        const uniqueKey = lotGroup.totalSessions > 1
          ? `${dateKey}_${shiftData.shiftNum}_${shiftData.opName}_${pureLot}_S${lotGroup.sessionPart}`
          : `${dateKey}_${shiftData.shiftNum}_${shiftData.opName}_${pureLot}`;

        const spkPlan = findSpkPlanForLot(firstItem.spk);
        const wipRoll = findWipRollForLot(pureLot, firstItem.spk);
        const machine = String(firstItem.mesin || shiftData.machine || '').toUpperCase();
        const isRewindMachine = machine === 'REWIND';
        const sumChildWidth = getSumChildWidthForLot(sortedTurunan, spkPlan);

        // 1. Tentukan Lebar Teori Parent (Parent Width) & Trim
        // KHUSUS MESIN REWIND: Tidak ada charting / pisau slitting dan tidak ada trim potong (lebar parent = lebar roll = 1:1)
        let chartWidth = 0;
        let parentTrim = 0;
        let parentWidth = 0;

        if (isRewindMachine) {
          // Rewind: Lebar roll anak adalah lebar parent roll (tanpa chart & tanpa trim)
          const primaryWidth = parseFloat(firstItem.width) || (sortedTurunan.find(it => parseFloat(it.width) > 0)?.width ? parseFloat(sortedTurunan.find(it => parseFloat(it.width) > 0).width) : 0);
          chartWidth = primaryWidth;
          parentTrim = 0;
          if (firstItem.parentWidth && parseFloat(firstItem.parentWidth) > 0) {
            parentWidth = Math.round(parseFloat(firstItem.parentWidth));
          } else if (wipRoll && parseFloat(wipRoll.width) > 0) {
            parentWidth = Math.round(parseFloat(wipRoll.width));
          } else {
            parentWidth = primaryWidth > 0 ? Math.round(primaryWidth) : 1000;
          }
        } else {
          // MESIN SLITTING & LAINNYA: Aturan Standar = Chart (sumChildWidth) + Estimasi Trim (30mm)
          chartWidth = sumChildWidth > 0 ? sumChildWidth : (parseFloat(firstItem.width) || 0);
          parentTrim = 30; // Default standar estimasi trim 30mm

          // Jika user pernah menyimpan trim secara eksplisit (batas wajar <= 100mm)
          if (firstItem.parentTrim !== undefined && firstItem.parentTrim !== null && firstItem.parentTrim !== '' && parseFloat(firstItem.parentTrim) > 0 && parseFloat(firstItem.parentTrim) <= 100) {
            parentTrim = parseFloat(firstItem.parentTrim);
          } else if (firstItem.parentWidth && parseFloat(firstItem.parentWidth) >= chartWidth) {
            const diff = parseFloat(firstItem.parentWidth) - chartWidth;
            // Hanya gunakan parentWidth tersimpan jika selisihnya wajar (5mm s/d 100mm) untuk memfilter anomali data lama
            if (diff >= 5 && diff <= 100) {
              parentTrim = Math.round(diff);
            }
          } else if (spkPlan && parseFloat(spkPlan.lebarParent) >= chartWidth) {
            const spkTrim = parseFloat(spkPlan.lebarParent) - chartWidth;
            if (spkTrim >= 10 && spkTrim <= 80) {
              parentTrim = Math.round(spkTrim);
            }
          }

          parentWidth = chartWidth > 0 ? Math.round(chartWidth + parentTrim) : 2350;
        }

        // 2. Tentukan Panjang Teori Parent (Parent Meter) - Mengikuti estimasi berdasarkan child, tapi bisa di-input manual
        const seqSummary = calculateSequenceLengthSummary(sortedTurunan);
        const sumChildLength = seqSummary.totalParentLength > 0 ? seqSummary.totalParentLength : (parseFloat(firstItem.length || firstItem.meter) || 0);
        let parentMeter = 0;
        if (firstItem.parentMeter && parseFloat(firstItem.parentMeter) > 0) {
          parentMeter = parseFloat(firstItem.parentMeter);
        } else if (sumChildLength > 0) {
          parentMeter = sumChildLength;
        } else if (spkPlan && parseFloat(spkPlan.panjangParent) > 0) {
          parentMeter = parseFloat(spkPlan.panjangParent);
        } else if (wipRoll && parseFloat(wipRoll.length) > 0) {
          parentMeter = parseFloat(wipRoll.length);
        } else {
          parentMeter = 12000;
        }

        // 3. Tebal Parent
        const parentThickness = parseFloat(firstItem.thickness) || (spkPlan ? parseFloat(spkPlan.thickness) : 0) || (wipRoll ? parseFloat(wipRoll.thickness) : 0) || 20;

        // 4. Density
        const parentDensity = firstItem.parentDensity || getFilmDensity(firstItem.jenis, firstItem.kode, firstItem.spk) || 0.91;

        // 5. Berat Teori Parent dari dimensi Parent
        let parentBeratTeori = 0;
        if (firstItem.parentBeratTeori && parseFloat(firstItem.parentBeratTeori) > 0) {
          parentBeratTeori = parseFloat(firstItem.parentBeratTeori);
        } else {
          parentBeratTeori = calculateBeratTeori(parentThickness, parentWidth, parentMeter, parentDensity);
        }

        // 6. Berat Aktual Timbangan (jika user pernah input manual)
        const parentBeratAktual = (firstItem.parentBeratAktual !== undefined && firstItem.parentBeratAktual !== null && firstItem.parentBeratAktual !== '') ? parseFloat(firstItem.parentBeratAktual) : null;
        const parentBeratMasuk = parentBeratAktual && parentBeratAktual > 0 ? parentBeratAktual : parentBeratTeori;
        
        // Sisa Panjang Jumbo Induk (Meter & Kg)
        const parentSisaMeter = firstItem.parentSisaMeter !== undefined ? parseFloat(firstItem.parentSisaMeter) : 0;
        const parentSisaKg = parentSisaMeter > 0 ? calculateBeratTeori(parentThickness, parentWidth, parentSisaMeter, parentDensity) : 0;

        // Total Output Terdata = Sum Netto Child + Sisa Jumbo (Kg)
        const totalOutputTerdata = lotTotalNetto + parentSisaKg;
        const diffNetto = parentBeratMasuk > 0 ? (parentBeratMasuk - totalOutputTerdata) : null;
        const diffPercent = (parentBeratMasuk > 0 && diffNetto !== null) ? ((diffNetto / parentBeratMasuk) * 100) : 0;
        const absDiffPct = Math.abs(diffPercent);
        const diffStatus = absDiffPct <= 2.0 ? 'OK' : absDiffPct <= 5.0 ? 'WARNING' : 'DANGER';

        lots.push({
          lotKey: lotGroupKey,
          uniqueKey,
          lot: pureLot,
          sessionOrder: lotGroup.sessionOrder,
          sessionPart: lotGroup.sessionPart,
          totalSessions: lotGroup.totalSessions,
          spk: firstItem.spk || '-',
          mesin: firstItem.mesin || '-',
          jenis: firstItem.jenis || '',
          kode: firstItem.kode || '',
          thickness: parentThickness,
          width: firstItem.width || '',
          length: firstItem.length || '',
          parentWidth,
          parentTrim,
          parentMeter,
          parentRollsJoint: (Array.isArray(firstItem.parentRollsJoint) && firstItem.parentRollsJoint.length > 0)
            ? firstItem.parentRollsJoint
            : (sortedTurunan.find(it => Array.isArray(it.parentRollsJoint) && it.parentRollsJoint.length > 0)?.parentRollsJoint || null),
          sumChildLength,
          parentSisaMeter,
          parentSisaKg: parentSisaKg > 0 ? parseFloat(parentSisaKg.toFixed(2)) : 0,
          parentDensity,
          parentBeratTeori: parentBeratTeori > 0 ? parseFloat(parentBeratTeori.toFixed(2)) : 0,
          parentBeratAktual: parentBeratAktual > 0 ? parseFloat(parentBeratAktual.toFixed(2)) : null,
          parentBeratMasuk: parentBeratMasuk > 0 ? parseFloat(parentBeratMasuk.toFixed(2)) : null,
          sumChildWidth,
          totalOutputTerdata: parseFloat(totalOutputTerdata.toFixed(2)),
          diffNetto: diffNetto !== null ? parseFloat(diffNetto.toFixed(2)) : null,
          diffPercent: parseFloat(diffPercent.toFixed(1)),
          diffStatus,
          supplier: firstItem.supplier || 'INHOUSE',
          operator: firstItem.operator || shiftData.opName,
          shift: firstItem.shift || shiftData.shiftNum,
          totalNetto: lotTotalNetto.toFixed(2),
          totalItems: sortedTurunan.length,
          items: sortedTurunan
        });
      });

      // Urutkan Lot Induk persis sesuai aturan hierarki label list
      lots.sort((la, lb) => {
        const firstA = la.items && la.items.length > 0 ? la.items[0] : null;
        const firstB = lb.items && lb.items.length > 0 ? lb.items[0] : null;
        if (firstA && firstB) {
          return compareHierarkiLabel(firstA, firstB, 'asc');
        }
        return (la.lot || '').localeCompare(lb.lot || '', undefined, { numeric: true, sensitivity: 'base' });
      });

      const shiftUniqueKey = `${dateKey}_${shiftData.machine}_${shiftData.shiftNum}_${shiftData.opName}`;
      dateTotalWaste += shiftWaste;

      // Hitung estimasi berat trim & bahan masuk dari seluruh parent lot di shift ini
      lots.forEach(l => {
        const lotTrimMm = (l.parentTrim !== undefined && l.parentTrim !== null && l.parentTrim !== '' && parseFloat(l.parentTrim) > 0)
          ? parseFloat(l.parentTrim)
          : Math.max(0, (parseFloat(l.parentWidth) || 0) - (parseFloat(l.sumChildWidth) || 0));
        let lotTrimKg = 0;
        if (lotTrimMm > 0 && l.thickness && l.parentMeter && l.parentDensity) {
          lotTrimKg = calculateBeratTeori(l.thickness, lotTrimMm, l.parentMeter, l.parentDensity);
        }
        l.lotTrimMm = lotTrimMm;
        l.lotTrimKg = parseFloat(lotTrimKg.toFixed(2));
      });

      const totalShiftTrimKg = parseFloat(lots.reduce((acc, l) => acc + (l.lotTrimKg || 0), 0).toFixed(2));
      const totalShiftTrimMm = lots.reduce((acc, l) => acc + (l.lotTrimMm || 0), 0);
      const totalShiftInputKg = parseFloat(lots.reduce((acc, l) => acc + (parseFloat(l.parentBeratMasuk) || parseFloat(l.parentBeratTeori) || 0), 0).toFixed(2));
      const shiftYieldPercent = totalShiftInputKg > 0 ? parseFloat(((shiftTotalNetto / totalShiftInputKg) * 100).toFixed(1)) : 0;

      // Distribusi Ukuran Pisau Potong (Blade Widths)
      const bladeWidthMap = new Map();
      shiftItems.forEach(item => {
        const w = parseFloat(item.width) || parseFloat(item.lebar) || 0;
        if (w > 0) {
          const existing = bladeWidthMap.get(w) || { width: w, count: 0, netto: 0 };
          existing.count += 1;
          existing.netto += parseFloat(item.netto || item.berat) || 0;
          bladeWidthMap.set(w, existing);
        }
      });
      const bladeWidthDistribution = Array.from(bladeWidthMap.values()).sort((a, b) => b.width - a.width).map(b => ({
        ...b,
        netto: parseFloat(b.netto.toFixed(2))
      }));

      // Parse Multi-Waste Details jika tersimpan
      let parsedWasteDetails = null;
      if (firstShiftItem.shiftWasteDetails) {
        try {
          parsedWasteDetails = Array.isArray(firstShiftItem.shiftWasteDetails)
            ? firstShiftItem.shiftWasteDetails
            : JSON.parse(firstShiftItem.shiftWasteDetails);
        } catch (e) {
          parsedWasteDetails = null;
        }
      }

      // Akumulasi defisit/loss material unrecorded dari seluruh lot di shift ini
      const shiftUnaccountedDeficit = lots.reduce((acc, l) => acc + (l.diffNetto && l.diffNetto > 0 ? l.diffNetto : 0), 0);
      const totalShiftSisaJumboKg = lots.reduce((acc, l) => acc + (l.parentSisaKg || 0), 0);

      shifts.push({
        shiftKey,
        uniqueKey: shiftUniqueKey,
        machine: shiftData.machine,
        shiftNum: shiftData.shiftNum,
        operator: shiftData.opName,
        totalLots: lots.length,
        totalRolls: shiftItems.length,
        totalNetto: shiftTotalNetto.toFixed(2),
        shiftWaste,
        shiftWasteNote,
        shiftWasteDetails: parsedWasteDetails,
        totalShiftTrimKg,
        totalShiftTrimMm,
        totalShiftInputKg,
        shiftYieldPercent,
        bladeWidthDistribution,
        shiftUnaccountedDeficit: parseFloat(shiftUnaccountedDeficit.toFixed(2)),
        totalShiftSisaJumboKg: parseFloat(totalShiftSisaJumboKg.toFixed(2)),
        passCount: shiftPassCount,
        holdCount: shiftHoldCount,
        rejectCount: shiftRejectCount,
        items: shiftItems,
        lots
      });
    });

    // Urutkan Shift di dalam Tanggal persis sesuai alur roll list
    shifts.sort((sa, sb) => {
      const firstRollA = sa.items && sa.items.length > 0 ? sa.items[0] : null;
      const firstRollB = sb.items && sb.items.length > 0 ? sb.items[0] : null;
      if (firstRollA && firstRollB) {
        return compareHierarkiLabel(firstRollA, firstRollB, 'asc');
      }
      return sa.shiftKey.localeCompare(sb.shiftKey);
    });

    tree.push({
      date: dateKey,
      displayDate: formatTanggalIndonesia(dateKey),
      totalShifts: shifts.length,
      totalLots: shifts.reduce((acc, s) => acc + s.totalLots, 0),
      totalRolls: dateItems.length,
      totalNetto: dateTotalNetto.toFixed(2),
      totalWaste: dateTotalWaste.toFixed(2),
      passCount: datePassCount,
      holdCount: dateHoldCount,
      rejectCount: dateRejectCount,
      shifts
    });
  });

  return tree;
});

// ── SHIFT & WASTE EDIT MODAL STATE & HANDLERS ────────────────────────────────
const showShiftModal = ref(false);
const activeShiftModalTab = ref('waste'); // 'waste' | 'analisis'
const currentEditingShiftNode = ref(null);
const shiftForm = reactive({
  oldShift: '1',
  oldOperator: '',
  shift: '1',
  operator: '',
  wasteList: []
});

const addWasteItem = (initial = {}) => {
  const isSlitting = (currentEditingShiftNode.value?.machine || '').toUpperCase() === 'SLITTING';
  shiftForm.wasteList.push({
    id: `w_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    jenis: initial.jenis || (isSlitting ? 'TRIM' : 'Setting / Start-up'),
    customJenis: initial.customJenis || '',
    berat: initial.berat !== undefined ? initial.berat : '',
    catatan: initial.catatan || ''
  });
};

const removeWasteItem = (index) => {
  shiftForm.wasteList.splice(index, 1);
};

// Satu klik menerapkan estimasi berat trim rekomendasi ke daftar waste
const applyTrimRecommendation = () => {
  if (!currentEditingShiftNode.value) return;
  const trimKg = currentEditingShiftNode.value.totalShiftTrimKg || 0;
  if (trimKg <= 0) return;

  const existingTrim = shiftForm.wasteList.find(w => w.jenis === 'TRIM');
  if (existingTrim) {
    existingTrim.berat = trimKg;
    if (!existingTrim.catatan) {
      existingTrim.catatan = `Rekomendasi akumulasi trim ${currentEditingShiftNode.value.totalLots} lot (${currentEditingShiftNode.value.totalShiftTrimMm} mm)`;
    }
  } else {
    addWasteItem({
      jenis: 'TRIM',
      berat: trimKg,
      catatan: `Rekomendasi akumulasi trim ${currentEditingShiftNode.value.totalLots} lot (${currentEditingShiftNode.value.totalShiftTrimMm} mm)`
    });
  }
};

const computedMultiWasteTotal = computed(() => {
  if (!shiftForm.wasteList || !shiftForm.wasteList.length) return 0;
  return shiftForm.wasteList.reduce((acc, w) => acc + (parseFloat(w.berat) || 0), 0);
});

const computedShiftTotalOutput = computed(() => {
  if (!currentEditingShiftNode.value) return 0;
  const netto = parseFloat(currentEditingShiftNode.value.totalNetto) || 0;
  const waste = computedMultiWasteTotal.value;
  return netto + waste;
});

const computedShiftWasteRatio = computed(() => {
  const total = computedShiftTotalOutput.value;
  if (total === 0) return 0;
  const waste = computedMultiWasteTotal.value;
  return (waste / total) * 100;
});

const openShiftModal = (shiftNode) => {
  currentEditingShiftNode.value = shiftNode;
  activeShiftModalTab.value = 'waste';
  const items = shiftNode.items || [];
  const first = items[0] || {};

  shiftForm.oldShift = String(shiftNode.shiftNum || first.shift || '1');
  shiftForm.oldOperator = shiftNode.operator || first.operator || '';
  shiftForm.shift = String(shiftNode.shiftNum || first.shift || '1');
  shiftForm.operator = shiftNode.operator || first.operator || '';

  // Load existing multi-waste list
  let loadedList = [];
  if (shiftNode.shiftWasteDetails && Array.isArray(shiftNode.shiftWasteDetails) && shiftNode.shiftWasteDetails.length > 0) {
    loadedList = JSON.parse(JSON.stringify(shiftNode.shiftWasteDetails));
  } else if (first.shiftWasteDetails) {
    try {
      const parsed = Array.isArray(first.shiftWasteDetails) ? first.shiftWasteDetails : JSON.parse(first.shiftWasteDetails);
      if (Array.isArray(parsed) && parsed.length > 0) {
        loadedList = parsed;
      }
    } catch (e) {}
  }

  if (loadedList.length > 0) {
    shiftForm.wasteList = loadedList.map(item => ({
      id: item.id || `w_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      jenis: item.jenis || ((shiftNode.machine || '').toUpperCase() === 'SLITTING' ? 'TRIM' : 'Setting / Start-up'),
      customJenis: item.customJenis || '',
      berat: item.berat !== undefined ? item.berat : '',
      catatan: item.catatan || ''
    }));
  } else if (shiftNode.shiftWaste > 0 || (first.shiftWaste && parseFloat(first.shiftWaste) > 0)) {
    const oldWasteVal = parseFloat(shiftNode.shiftWaste || first.shiftWaste) || 0;
    const oldNote = shiftNode.shiftWasteNote || first.shiftWasteNote || '';
    const isSlit = (shiftNode.machine || '').toUpperCase() === 'SLITTING';
    let detectedJenis = isSlit ? 'TRIM' : (oldNote || 'General Waste');
    if (isSlit) {
      if (oldNote.toUpperCase().includes('TRIM')) detectedJenis = 'TRIM';
      else if (oldNote.toUpperCase().includes('SESET')) detectedJenis = 'SESETAN';
      else if (oldNote.toUpperCase().includes('GULUNG')) detectedJenis = 'GULUNGAN';
    }
    shiftForm.wasteList = [{
      id: `w_1`,
      jenis: detectedJenis,
      customJenis: '',
      berat: oldWasteVal,
      catatan: oldNote
    }];
  } else {
    shiftForm.wasteList = [];
    if ((shiftNode.machine || '').toUpperCase() === 'SLITTING') {
      shiftForm.wasteList.push({
        id: `w_1`,
        jenis: 'TRIM',
        customJenis: '',
        berat: shiftNode.totalShiftTrimKg > 0 ? shiftNode.totalShiftTrimKg : '',
        catatan: shiftNode.totalShiftTrimKg > 0 ? `Rekomendasi trim ${shiftNode.totalLots} lot` : ''
      });
    }
  }

  showShiftModal.value = true;
};

const saveShiftData = async () => {
  if (isSavingShift.value) return;
  if (!currentEditingShiftNode.value || !currentEditingShiftNode.value.items) return;
  isSavingShift.value = true;

  try {
    const items = currentEditingShiftNode.value.items;
    const newShift = String(shiftForm.shift || '1').trim();
    const newOperator = (shiftForm.operator || '').trim().toUpperCase();

    // Filter dan normalisasi multi-waste list
    const validWasteList = (shiftForm.wasteList || []).filter(w => (parseFloat(w.berat) > 0 || (w.catatan || '').trim() !== '')).map(w => {
      const finalJenis = (w.jenis === 'LAINNYA' && w.customJenis) ? w.customJenis.trim().toUpperCase() : (w.jenis || 'TRIM').trim().toUpperCase();
      return {
        id: w.id,
        jenis: finalJenis,
        berat: parseFloat(parseFloat(w.berat || 0).toFixed(2)),
        catatan: (w.catatan || '').trim()
      };
    });

    const totalWasteKg = parseFloat(validWasteList.reduce((acc, w) => acc + (w.berat || 0), 0).toFixed(2));
    const summaryNotes = validWasteList.map(w => `${w.jenis}: ${w.berat} kg${w.catatan ? ` (${w.catatan})` : ''}`).join(', ');

    for (const item of items) {
      const isRoll = item.isDataRoll || (typeof item.id === 'string' && item.id.startsWith('roll_'));
      const rollId = isRoll ? (item.originalRollId || parseInt(String(item.id).replace('roll_', ''), 10)) : null;

      const payload = {
        ...(newShift ? { shift: newShift } : {}),
        ...(newOperator ? { operator: newOperator } : {}),
        shiftWaste: totalWasteKg,
        shiftWasteNote: summaryNotes,
        shiftWasteDetails: validWasteList,
        synced: 0,
        updatedAt: new Date().toISOString()
      };

      if (isRoll && rollId && db.data_rolls) {
        await db.data_rolls.update(rollId, payload);
      } else if (typeof item.id === 'number' || (typeof item.id === 'string' && !item.id.startsWith('roll_'))) {
        await db.labels.update(item.id, payload);
      }
    }

    await labelStore.loadLabels(true);
    pushLocalToSupabase().catch(() => {});
    showShiftModal.value = false;
  } catch (err) {
    console.error('Failed to save shift data:', err);
    alert('Gagal menyimpan data shift: ' + (err.message || 'Terjadi kesalahan'));
  } finally {
    isSavingShift.value = false;
  }
};

// ── PARENT LOT EDIT MODAL STATE & HANDLERS ────────────────────────────────────
const showParentLotModal = ref(false);
const activeParentLotTab = ref('analisa');
const currentEditingLotNode = ref(null);
const parentLotForm = reactive({
  oldLot: '',
  newLot: '',
  spk: '',
  mesin: '',
  jenis: '',
  kode: '',
  thickness: '',
  parentWidth: '',
  parentMeter: '',
  sisaMeter: 0,
  parentDensity: 0.91,
  chartinganBaseWidth: 0,
  uniqueChartList: [],
  trim: 0,
  sequenceLengthBase: 0,
  uniqueSeqList: [],

  // Acuan Berat Material Masuk & Rekomendasi
  parentBeratAktual: '', // Berat timbangan aktual masuk (jika kosong pakai berat teori)
  recommendedParentRoll: null, // roll yang cocok di WIP / Data Roll
  recommendedParentBerat: null,

  // Multi-parent Joint for REWIND / Doctoring
  isMultiParent: false,
  multiParents: [],

  // Keterangan / Alasan Sisa Jumbo & Joint
  sisaNote: '',

  // Resin batch consumption for CASTING
  isResinMode: false,
  resinConsumptions: []
});

const quickSisaTags = [
  'Order SPK Terpenuhi',
  'Disimpan di Staging / WIP',
  'Cacat / Bintik Ujung Roll',
  'Sambungan Putus Film',
  'Sisa Habis (0 Meter)'
];

const applySisaNoteTag = (tag) => {
  if (tag === 'Sisa Habis (0 Meter)') {
    parentLotForm.sisaMeter = 0;
  }
  if (!parentLotForm.sisaNote || parentLotForm.sisaNote.trim() === '') {
    parentLotForm.sisaNote = tag;
  } else if (!parentLotForm.sisaNote.includes(tag)) {
    parentLotForm.sisaNote = `${parentLotForm.sisaNote.trim()}, ${tag}`;
  }
};

const selectedActiveParentLotIndex = ref(0);

// Helper Cari Rekomendasi No Lot Induk di Stok WIP / Data Roll
const findParentRecommendation = (lotQuery) => {
  if (!lotQuery) return null;
  const q = String(lotQuery).trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  if (!q) return null;

  // 1. Cari di WIP Jumbo
  const allWip = (wipStore.activeWipRolls && wipStore.activeWipRolls.length > 0)
    ? wipStore.activeWipRolls
    : (wipStore.wipRolls || []);
  const foundWip = allWip.find(r => {
    const l = (r.lot || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
    return l === q || (q.length >= 6 && l.startsWith(q)) || (l.length >= 6 && q.startsWith(l));
  });
  if (foundWip) {
    const berat = parseFloat(foundWip.berat || foundWip.netto || 0);
    return {
      source: 'WIP Jumbo',
      roll: foundWip,
      lot: foundWip.lot,
      spk: foundWip.spk || '-',
      jenis: foundWip.jenis || '',
      thickness: parseFloat(foundWip.thickness || 0),
      width: parseFloat(foundWip.width || 0),
      meter: parseFloat(foundWip.length || 0),
      berat: berat > 0 ? berat : 0
    };
  }

  // 2. Cari di Data Roll (FG/Casting/Metalize)
  const allDataRolls = dataRollStore.dataRolls || [];
  const foundData = allDataRolls.find(r => {
    const l = (r.lot || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
    return l === q || (q.length >= 6 && l.startsWith(q)) || (l.length >= 6 && q.startsWith(l));
  });
  if (foundData) {
    const berat = parseFloat(foundData.netto || foundData.berat || 0);
    return {
      source: `Data Roll (${foundData.mesin || 'FG'})`,
      roll: foundData,
      lot: foundData.lot,
      spk: foundData.spk || '-',
      jenis: foundData.jenis || '',
      thickness: parseFloat(foundData.thickness || 0),
      width: parseFloat(foundData.width || 0),
      meter: parseFloat(foundData.length || foundData.meter || 0),
      berat: berat > 0 ? berat : 0
    };
  }

  return null;
};

// State & Helper untuk Pencarian / Rekomendasi Roll Sambungan (Joint)
const showJointSearchModal = ref(false);
const targetJointRollIndex = ref(-1);
const jointSearchQuery = ref('');
const jointSearchSource = ref('ALL');

const openJointSearchModal = async (pIdx) => {
  targetJointRollIndex.value = pIdx;
  const currentLot = parentLotForm.multiParents?.[pIdx]?.lotNo || '';
  jointSearchQuery.value = currentLot;
  showJointSearchModal.value = true;

  // Pastikan data roll dari store sudah termuat di browser
  if (!wipStore.wipRolls || wipStore.wipRolls.length === 0) {
    try { await wipStore.loadWipRolls(); } catch (e) { console.error('Gagal memuat WIP Rolls:', e); }
  }
  if (!dataRollStore.rolls || dataRollStore.rolls.length === 0) {
    try { await dataRollStore.loadRolls(); } catch (e) { console.error('Gagal memuat Data Rolls:', e); }
  }
};

const jointMatchedRolls = computed(() => {
  const q = (jointSearchQuery.value || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
  const results = [];

  // Cari di WIP
  if (jointSearchSource.value === 'ALL' || jointSearchSource.value === 'WIP') {
    const allWip = (wipStore.activeWipRolls && wipStore.activeWipRolls.length > 0)
      ? wipStore.activeWipRolls
      : (wipStore.wipRolls || []);
    for (let i = 0; i < allWip.length; i++) {
      const r = allWip[i];
      if (!r) continue;
      const l = (r.lot || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
      const s = (r.spk || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
      if (!q || l.includes(q) || s.includes(q)) {
        results.push({
          source: 'WIP',
          roll: r,
          lot: r.lot || '-',
          spk: r.spk || '-',
          jenis: r.jenis || '',
          thickness: parseFloat(r.thickness) || 0,
          width: parseFloat(r.width) || 0,
          meter: parseFloat(r.length) || 0,
          berat: parseFloat(r.berat || r.netto || 0)
        });
        if (results.length >= 60) break;
      }
    }
  }

  // Cari di Data Roll
  if (jointSearchSource.value === 'ALL' || jointSearchSource.value === 'DATA_ROLL') {
    const allData = dataRollStore.rolls || dataRollStore.dataRolls || [];
    for (let i = 0; i < allData.length; i++) {
      const r = allData[i];
      if (!r) continue;
      const l = (r.lot || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
      const s = (r.spk || '').trim().toUpperCase().replace(/[\/\.\-\s]/g, '');
      if (!q || l.includes(q) || s.includes(q)) {
        results.push({
          source: 'DATA_ROLL',
          roll: r,
          lot: r.lot || '-',
          spk: r.spk || '-',
          jenis: r.jenis || '',
          thickness: parseFloat(r.thickness) || 0,
          width: parseFloat(r.width) || 0,
          meter: parseFloat(r.length || r.meter) || 0,
          berat: parseFloat(r.netto || r.berat || 0)
        });
        if (results.length >= 100) break;
      }
    }
  }

  return results;
});

const selectJointRollRecommendation = (rec) => {
  if (targetJointRollIndex.value < 0) return;
  ensurePrimaryParentInJoints();

  if (!parentLotForm.multiParents[targetJointRollIndex.value]) {
    while (parentLotForm.multiParents.length <= targetJointRollIndex.value) {
      parentLotForm.multiParents.push({
        lotNo: '',
        spk: '',
        thickness: 20,
        width: 1000,
        meter: 1000,
        berat: '',
        note: `Roll Sambungan #${parentLotForm.multiParents.length}`
      });
    }
  }

  const pRoll = parentLotForm.multiParents[targetJointRollIndex.value];
  pRoll.lotNo = rec.lot;
  if (rec.spk && rec.spk !== '-') pRoll.spk = rec.spk;
  if (rec.width > 0) pRoll.width = rec.width;
  if (rec.meter > 0) pRoll.meter = rec.meter;
  if (rec.thickness > 0) pRoll.thickness = rec.thickness;
  if (rec.berat > 0) pRoll.berat = rec.berat;
  pRoll.note = targetJointRollIndex.value === 0
    ? `Parent Utama dari ${rec.source}`
    : `Sambungan ${rec.source} (${rec.spk && rec.spk !== '-' ? rec.spk : 'Stok'})`;

  // Jika baris roll ini adalah yang terpilih sebagai lot induk aktif, sinkronkan newLot
  if (selectedActiveParentLotIndex.value === targetJointRollIndex.value) {
    parentLotForm.newLot = rec.lot.trim().toUpperCase();
  }

  // Jika targetnya adalah index 0 (Parent Utama), sinkronkan juga ke form Dimensi
  if (targetJointRollIndex.value === 0) {
    if (rec.spk && rec.spk !== '-') parentLotForm.spk = rec.spk;
    if (rec.width > 0) {
      parentLotForm.parentWidth = rec.width;
      onParentWidthChange();
    }
    if (rec.meter > 0) parentLotForm.parentMeter = rec.meter;
    if (rec.thickness > 0) parentLotForm.thickness = rec.thickness;
    if (rec.berat > 0) parentLotForm.parentBeratAktual = rec.berat;
  }

  showJointSearchModal.value = false;
};

const onTrimChange = () => {
  const isRewind = String(parentLotForm.mesin || '').toUpperCase() === 'REWIND';
  const base = parseFloat(parentLotForm.chartinganBaseWidth) || 0;
  if (isRewind) {
    parentLotForm.parentWidth = Math.round(base);
    parentLotForm.trim = 0;
    return;
  }
  const trimVal = parseFloat(parentLotForm.trim) || 0;
  parentLotForm.parentWidth = Math.round(base + trimVal);
};

const onParentWidthChange = () => {
  const isRewind = String(parentLotForm.mesin || '').toUpperCase() === 'REWIND';
  if (isRewind) {
    parentLotForm.trim = 0;
    return;
  }
  const base = parseFloat(parentLotForm.chartinganBaseWidth) || 0;
  const pWidth = parseFloat(parentLotForm.parentWidth) || 0;
  parentLotForm.trim = Math.max(0, Math.round(pWidth - base));
};

const onSelectActiveParentLot = (idx) => {
  selectedActiveParentLotIndex.value = idx;
  if (parentLotForm.multiParents[idx] && parentLotForm.multiParents[idx].lotNo) {
    parentLotForm.newLot = parentLotForm.multiParents[idx].lotNo.trim().toUpperCase();
  }
};

const onMultiParentFieldChange = (idx, field) => {
  if (idx === 0) {
    if (field === 'lotNo') {
      if (selectedActiveParentLotIndex.value === 0) {
        parentLotForm.newLot = (parentLotForm.multiParents[0].lotNo || '').trim().toUpperCase();
      }
    } else if (field === 'berat') {
      parentLotForm.parentBeratAktual = parentLotForm.multiParents[0].berat;
    } else if (field === 'meter') {
      parentLotForm.parentMeter = parentLotForm.multiParents[0].meter;
    } else if (field === 'width') {
      parentLotForm.parentWidth = parentLotForm.multiParents[0].width;
      onParentWidthChange();
    } else if (field === 'thickness') {
      parentLotForm.thickness = parentLotForm.multiParents[0].thickness;
    } else if (field === 'spk') {
      parentLotForm.spk = parentLotForm.multiParents[0].spk;
    }
  } else {
    if (field === 'lotNo' && selectedActiveParentLotIndex.value === idx) {
      parentLotForm.newLot = (parentLotForm.multiParents[idx].lotNo || '').trim().toUpperCase();
    }
  }
};

const ensurePrimaryParentInJoints = () => {
  if (!parentLotForm.multiParents || parentLotForm.multiParents.length === 0) {
    parentLotForm.multiParents = [
      {
        lotNo: parentLotForm.newLot || parentLotForm.oldLot || '',
        spk: parentLotForm.spk || '',
        thickness: parentLotForm.thickness || 20,
        width: parentLotForm.parentWidth || 1000,
        meter: parentLotForm.parentMeter || 1000,
        berat: parentLotForm.parentBeratAktual || '',
        note: 'Parent Utama (Roll 1)'
      }
    ];
  } else if (!parentLotForm.multiParents[0].lotNo) {
    parentLotForm.multiParents[0].lotNo = parentLotForm.newLot || parentLotForm.oldLot || '';
  }
};

const addMultiParentRoll = () => {
  ensurePrimaryParentInJoints();
  const jointNum = parentLotForm.multiParents.length; // Roll Sambungan #1, #2, dst di bawah Roll 1 (Parent Utama)
  parentLotForm.multiParents.push({
    lotNo: '',
    spk: parentLotForm.spk || '',
    thickness: parentLotForm.thickness || 20,
    width: parentLotForm.parentWidth || 1000,
    meter: 1000,
    berat: '',
    note: `Roll Sambungan #${jointNum}`
  });
  parentLotForm.isMultiParent = true;
};

const removeMultiParentRoll = (idx) => {
  if (idx === 0) {
    alert('Parent utama (Roll 1) tidak dapat dihapus, namun Anda dapat mengedit datanya.');
    return;
  }

  parentLotForm.multiParents.splice(idx, 1);

  if (selectedActiveParentLotIndex.value === idx) {
    // Jika roll yang dihapus adalah yang terpilih aktif, kembalikan pilihan aktif ke Parent Utama (0)
    selectedActiveParentLotIndex.value = 0;
    if (parentLotForm.multiParents[0] && parentLotForm.multiParents[0].lotNo) {
      parentLotForm.newLot = parentLotForm.multiParents[0].lotNo.trim().toUpperCase();
    }
  } else if (selectedActiveParentLotIndex.value > idx) {
    // Geser 1 langkah ke atas agar tetap menunjuk ke roll yang sama
    selectedActiveParentLotIndex.value -= 1;
  }

  if (parentLotForm.multiParents.length <= 1) {
    parentLotForm.isMultiParent = false;
  }
};

watch(() => parentLotForm.newLot, (val) => {
  if (parentLotForm.multiParents && parentLotForm.multiParents.length > 0 && selectedActiveParentLotIndex.value === 0) {
    parentLotForm.multiParents[0].lotNo = val;
  }
});

watch(() => parentLotForm.parentBeratAktual, (val) => {
  if (parentLotForm.multiParents && parentLotForm.multiParents.length > 0) {
    parentLotForm.multiParents[0].berat = val;
  }
});

watch(() => parentLotForm.parentMeter, (val) => {
  if (parentLotForm.multiParents && parentLotForm.multiParents.length > 0) {
    parentLotForm.multiParents[0].meter = val;
  }
});

watch(() => parentLotForm.parentWidth, (val) => {
  if (parentLotForm.multiParents && parentLotForm.multiParents.length > 0) {
    parentLotForm.multiParents[0].width = val;
  }
});

const addResinItem = () => {
  parentLotForm.resinConsumptions.push({
    name: 'Homopolymer PP',
    code: 'HP-01',
    lot: 'RSN-001',
    weight: 100
  });
};

const removeResinItem = (idx) => {
  parentLotForm.resinConsumptions.splice(idx, 1);
};

const totalResinWeight = computed(() => {
  return (parentLotForm.resinConsumptions || []).reduce((acc, r) => acc + (parseFloat(r.weight) || 0), 0);
});

const computedBeratSisaJumbo = computed(() => {
  const sisa = parseFloat(parentLotForm.sisaMeter) || 0;
  if (sisa <= 0) return 0;
  return calculateBeratTeori(
    parentLotForm.thickness,
    parentLotForm.parentWidth,
    sisa,
    parentLotForm.parentDensity
  );
});

// Berat Teori Murni (Kalkulasi Dimensi Matematika)
const computedParentBeratTeori = computed(() => {
  if (parentLotForm.isResinMode && parentLotForm.mesin === 'CASTING' && parentLotForm.resinConsumptions.length > 0) {
    return totalResinWeight.value;
  }
  if (parentLotForm.isMultiParent && parentLotForm.multiParents.length > 1) {
    return parentLotForm.multiParents.reduce((acc, p) => {
      const th = parseFloat(p.thickness) || parseFloat(parentLotForm.thickness) || 20;
      const w = parseFloat(p.width) || parseFloat(parentLotForm.parentWidth) || 1000;
      const m = parseFloat(p.meter) || 0;
      return acc + calculateBeratTeori(th, w, m, parentLotForm.parentDensity);
    }, 0);
  }
  return calculateBeratTeori(
    parentLotForm.thickness,
    parentLotForm.parentWidth,
    parentLotForm.parentMeter,
    parentLotForm.parentDensity
  );
});

// Berat Material Masuk Efektif (Mempertimbangkan Berat Aktual Timbangan / Rekomendasi)
const computedParentBeratMasuk = computed(() => {
  if (parentLotForm.isResinMode && parentLotForm.mesin === 'CASTING' && parentLotForm.resinConsumptions.length > 0) {
    return totalResinWeight.value;
  }
  if (parentLotForm.isMultiParent && parentLotForm.multiParents.length > 1) {
    return parentLotForm.multiParents.reduce((acc, p, idx) => {
      const b = parseFloat(p.berat);
      if (!isNaN(b) && b > 0) return acc + b;
      if (idx === 0) {
        const pAktual = parseFloat(parentLotForm.parentBeratAktual);
        if (!isNaN(pAktual) && pAktual > 0) return acc + pAktual;
      }
      const th = parseFloat(p.thickness) || parseFloat(parentLotForm.thickness) || 20;
      const w = parseFloat(p.width) || parseFloat(parentLotForm.parentWidth) || 1000;
      const m = parseFloat(p.meter) || 0;
      return acc + calculateBeratTeori(th, w, m, parentLotForm.parentDensity);
    }, 0);
  }
  const manual = parseFloat(parentLotForm.parentBeratAktual);
  if (!isNaN(manual) && manual > 0) {
    return manual;
  }
  return computedParentBeratTeori.value;
});

const currentLotChildNettoSum = computed(() => {
  if (!currentEditingLotNode.value || !currentEditingLotNode.value.items) return 0;
  return currentEditingLotNode.value.items.reduce((acc, it) => acc + (parseFloat(it.netto || it.berat || 0) || 0), 0);
});

const currentLotChildWidthSum = computed(() => {
  if (!currentEditingLotNode.value || !currentEditingLotNode.value.items) return 0;
  return currentEditingLotNode.value.items.reduce((acc, it) => acc + (parseFloat(it.width) || 0), 0);
});

const computedTotalOutputTerdata = computed(() => {
  return currentLotChildNettoSum.value + computedBeratSisaJumbo.value;
});

const computedWeightDiff = computed(() => {
  return computedParentBeratMasuk.value - computedTotalOutputTerdata.value;
});

const weightDiffSign = computed(() => {
  if (computedWeightDiff.value >= 0) return '+';
  return '-';
});

const computedWeightDiffPercent = computed(() => {
  if (computedParentBeratMasuk.value === 0) return 0;
  return (computedWeightDiff.value / computedParentBeratMasuk.value) * 100;
});

// Diagram Perbandingan Hasil (Yields & Breakdown)
const chartYieldChildPct = computed(() => {
  const masuk = computedParentBeratMasuk.value;
  if (masuk <= 0) return 0;
  return Math.min(100, Math.max(0, (currentLotChildNettoSum.value / masuk) * 100));
});

const chartYieldSisaPct = computed(() => {
  const masuk = computedParentBeratMasuk.value;
  if (masuk <= 0) return 0;
  return Math.min(100, Math.max(0, (computedBeratSisaJumbo.value / masuk) * 100));
});

const chartYieldLossPct = computed(() => {
  const masuk = computedParentBeratMasuk.value;
  if (masuk <= 0 || computedWeightDiff.value <= 0) return 0;
  return Math.min(100, Math.max(0, (computedWeightDiff.value / masuk) * 100));
});

const chartYieldSurplusPct = computed(() => {
  const masuk = computedParentBeratMasuk.value;
  if (masuk <= 0 || computedWeightDiff.value >= 0) return 0;
  return Math.min(100, Math.max(0, (Math.abs(computedWeightDiff.value) / masuk) * 100));
});

const toleranceStatus = computed(() => {
  const absPct = Math.abs(computedWeightDiffPercent.value);
  if (absPct <= 2.0) {
    return {
      level: 'OK',
      label: 'NORMAL (TOLERANSI STANDAR ±2%)',
      color: 'text-emerald-500',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      alertBg: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
      icon: 'check',
      description: 'Keseimbangan material berada dalam batas toleransi standar variasi mikron dan densitas film.'
    };
  }
  if (absPct <= 5.0) {
    return {
      level: 'WARNING',
      label: 'PERHATIAN: DEVIASI ±2% s/d ±5%',
      color: 'text-amber-500',
      badgeBg: 'bg-amber-50 text-amber-700 border-amber-300',
      alertBg: 'bg-amber-50/80 border-amber-200 text-amber-900',
      icon: 'alert',
      description: 'Selisih berat melebihi toleransi standar. Periksa ketebalan aktual mikron, sisa meter jumbo, atau akurasi timbangan netto.'
    };
  }
  return {
    level: 'DANGER',
    label: 'PERINGATAN: SELISIH > ±5%',
    color: 'text-red-500',
    badgeBg: 'bg-red-50 text-red-700 border-red-300 font-bold',
    alertBg: 'bg-red-50/80 border-red-200 text-red-900',
    icon: 'danger',
    description: 'Deviasi material signifikan! Jika defisit (kurang), kehilangan berat ini otomatis dialirkan ke akumulasi loss waste shift.'
  };
});

const onParentJenisChange = () => {
  parentLotForm.parentDensity = getDensityForJenis(parentLotForm.jenis, parentLotForm.kode);
};

const openParentLotModal = (lotNode) => {
  currentEditingLotNode.value = lotNode;
  const items = lotNode.items || [];
  const first = items[0] || {};

  const chartSummary = calculateChartinganWidthSummary(items);
  parentLotForm.uniqueChartList = chartSummary.uniquePositions;
  const chartBase = (chartSummary.baseChartWidth > 0 && chartSummary.uniquePositions.length > 1)
    ? chartSummary.baseChartWidth
    : (parseFloat(lotNode.sumChildWidth) > 0 ? parseFloat(lotNode.sumChildWidth) : (chartSummary.baseChartWidth || parseFloat(first.width) || 0));
  parentLotForm.chartinganBaseWidth = chartBase;

  const seqSummary = calculateSequenceLengthSummary(items);
  parentLotForm.uniqueSeqList = seqSummary.uniqueSequences;
  parentLotForm.sequenceLengthBase = seqSummary.totalParentLength;

  parentLotForm.oldLot = lotNode.lot || '';
  parentLotForm.newLot = lotNode.lot || '';
  parentLotForm.spk = lotNode.spk !== '-' ? lotNode.spk : (first.spk || '');
  parentLotForm.mesin = lotNode.mesin !== '-' ? lotNode.mesin : (first.mesin || '');
  parentLotForm.jenis = lotNode.jenis || first.jenis || 'CPP';
  parentLotForm.kode = lotNode.kode || first.kode || '';
  parentLotForm.thickness = lotNode.thickness || first.thickness || '';

  const isRewindModal = String(parentLotForm.mesin || '').toUpperCase() === 'REWIND';
  
  if (isRewindModal) {
    // KHUSUS MESIN REWIND: Tidak ada konsep chartingan dan tidak ada trim potong (1:1)
    const childRollWidth = parseFloat(first.width) || (items.find(it => parseFloat(it.width) > 0)?.width ? parseFloat(items.find(it => parseFloat(it.width) > 0).width) : 0);
    parentLotForm.chartinganBaseWidth = childRollWidth;
    parentLotForm.trim = 0;
    if (first.parentWidth && parseFloat(first.parentWidth) > 0) {
      parentLotForm.parentWidth = Math.round(parseFloat(first.parentWidth));
    } else if (lotNode.parentWidth && parseFloat(lotNode.parentWidth) > 0) {
      parentLotForm.parentWidth = Math.round(parseFloat(lotNode.parentWidth));
    } else {
      parentLotForm.parentWidth = childRollWidth > 0 ? Math.round(childRollWidth) : 1000;
    }
  } else {
    // Evaluasi Trim & Lebar Parent SLITTING & Lainnya: Standar = Chart (Base) + Estimasi Trim (30mm)
    let initialTrim = 30;
    if (first.parentTrim !== undefined && first.parentTrim !== null && first.parentTrim !== '' && parseFloat(first.parentTrim) > 0 && parseFloat(first.parentTrim) <= 100) {
      initialTrim = parseFloat(first.parentTrim);
    } else if (lotNode.parentTrim !== undefined && lotNode.parentTrim !== null && lotNode.parentTrim !== '' && parseFloat(lotNode.parentTrim) > 0 && parseFloat(lotNode.parentTrim) <= 100) {
      initialTrim = parseFloat(lotNode.parentTrim);
    } else if (first.parentWidth && parseFloat(first.parentWidth) >= chartBase) {
      const diff = parseFloat(first.parentWidth) - chartBase;
      if (diff >= 5 && diff <= 100) {
        initialTrim = Math.round(diff);
      }
    } else if (lotNode.parentWidth && parseFloat(lotNode.parentWidth) >= chartBase) {
      const diff = parseFloat(lotNode.parentWidth) - chartBase;
      if (diff >= 5 && diff <= 100) {
        initialTrim = Math.round(diff);
      }
    }

    parentLotForm.trim = initialTrim;
    parentLotForm.parentWidth = chartBase > 0 ? Math.round(chartBase + initialTrim) : 2350;
  }

  if (first.parentMeter && parseFloat(first.parentMeter) > 0) {
    parentLotForm.parentMeter = parseFloat(first.parentMeter);
  } else if (lotNode.parentMeter && parseFloat(lotNode.parentMeter) > 0) {
    parentLotForm.parentMeter = parseFloat(lotNode.parentMeter);
  } else {
    parentLotForm.parentMeter = seqSummary.totalParentLength || parseFloat(first.length || first.meter) || 12000;
  }

  parentLotForm.sisaMeter = first.parentSisaMeter !== undefined ? parseFloat(first.parentSisaMeter) : 0;
  parentLotForm.sisaNote = first.parentSisaNote || first.sisaNote || '';
  parentLotForm.parentDensity = lotNode.parentDensity || getDensityForJenis(parentLotForm.jenis, parentLotForm.kode);

  // Cari Rekomendasi No Lot Induk di Stok WIP / Data Roll
  const rec = findParentRecommendation(lotNode.lot || first.lot || '');
  parentLotForm.recommendedParentRoll = rec;
  parentLotForm.recommendedParentBerat = rec ? rec.berat : null;

  // Jika data roll anak sudah pernah menyimpan parentBeratAktual permanen, gunakan data tersebut
  if (first.parentBeratAktual !== undefined && first.parentBeratAktual !== null && first.parentBeratAktual !== '') {
    parentLotForm.parentBeratAktual = parseFloat(first.parentBeratAktual);
  } else if (rec && rec.berat > 0) {
    // Otomatis terapkan berat aktual dari rekomendasi WIP/Data Roll
    parentLotForm.parentBeratAktual = rec.berat;
  } else {
    // Kosongkan agar otomatis default menggunakan Berat Teori Rumus
    parentLotForm.parentBeratAktual = '';
  }

  // Multi-parent Joint: Roll 1 selalu otomatis menjadi Parent Utama (Jumbo Awal)
  const existingJoints = Array.isArray(first.parentRollsJoint) && first.parentRollsJoint.length > 0
    ? JSON.parse(JSON.stringify(first.parentRollsJoint))
    : [];

  if (existingJoints.length > 0) {
    parentLotForm.multiParents = existingJoints;
    parentLotForm.isMultiParent = existingJoints.length > 1;
    // Pastikan Roll 1 (Parent Utama) sinkron
    if (!parentLotForm.multiParents[0].lotNo) {
      parentLotForm.multiParents[0].lotNo = lotNode.lot || first.lot || '';
    }
  } else {
    // Default: Roll 1 selalu otomatis menjadi Parent Utama
    parentLotForm.multiParents = [
      {
        lotNo: lotNode.lot || first.lot || '',
        spk: parentLotForm.spk || '',
        thickness: parentLotForm.thickness || 20,
        width: parentLotForm.parentWidth || 1000,
        meter: parentLotForm.parentMeter || 1000,
        berat: parentLotForm.parentBeratAktual || '',
        note: 'Parent Utama (Roll 1)'
      }
    ];
    if (parentLotForm.mesin === 'REWIND') {
      // Mesin Rewind default menyertakan 1 roll sambungan di bawahnya
      parentLotForm.multiParents.push({
        lotNo: '',
        spk: parentLotForm.spk || '',
        thickness: parentLotForm.thickness || 20,
        width: parentLotForm.parentWidth || 1000,
        meter: 1000,
        berat: '',
        note: 'Roll Sambungan #1'
      });
      parentLotForm.isMultiParent = true;
    } else {
      parentLotForm.isMultiParent = false;
    }
  }

  // Set default active parent lot: indeks 0 atau baris yang cocok dengan lotNode.lot
  if (parentLotForm.multiParents.length > 0) {
    const existingIdx = parentLotForm.multiParents.findIndex(p => p.lotNo && p.lotNo.trim().toUpperCase() === (lotNode.lot || '').trim().toUpperCase());
    selectedActiveParentLotIndex.value = existingIdx >= 0 ? existingIdx : 0;
  } else {
    selectedActiveParentLotIndex.value = 0;
  }

  // PENTING: No lot induk tetap persis seperti yang ada, tidak boleh ditimpa otomatis
  parentLotForm.newLot = lotNode.lot || first.lot || '';

  // Resin for CASTING
  parentLotForm.isResinMode = parentLotForm.mesin === 'CASTING' || (Array.isArray(first.resinConsumptions) && first.resinConsumptions.length > 0);
  parentLotForm.resinConsumptions = parentLotForm.isResinMode && Array.isArray(first.resinConsumptions) && first.resinConsumptions.length > 0
    ? JSON.parse(JSON.stringify(first.resinConsumptions))
    : (parentLotForm.mesin === 'CASTING' ? [
        { name: 'Homopolymer PP (Core)', code: 'HP-01', lot: 'RSN-PP-01', weight: 650 },
        { name: 'Copolymer PP (Skin)', code: 'CP-02', lot: 'RSN-CP-02', weight: 250 },
        { name: 'Slip Masterbatch', code: 'MB-01', lot: 'RSN-MB-01', weight: 50 },
        { name: 'Regrind / Recycle', code: 'RG-01', lot: 'CRUSH-01', weight: 50 }
      ] : []);

  activeParentLotTab.value = 'joint_sisa';
  showParentLotModal.value = true;
};

const saveParentLotData = async () => {
  if (isSavingParentLot.value) return;
  if (!currentEditingLotNode.value || !currentEditingLotNode.value.items) return;

  const newLot = (parentLotForm.newLot || '').trim().toUpperCase();
  if (!newLot) {
    alert('No Lot Induk tidak boleh kosong!');
    return;
  }
  isSavingParentLot.value = true;

  try {
    const items = currentEditingLotNode.value.items;
    const beratTeori = computedParentBeratTeori.value;
    const beratMasukVal = parseFloat(computedParentBeratMasuk.value.toFixed(2));
    const bAktualVal = (parentLotForm.parentBeratAktual !== '' && parentLotForm.parentBeratAktual !== null)
      ? parseFloat(parentLotForm.parentBeratAktual)
      : null;
    const sisaMeterVal = parseFloat(parentLotForm.sisaMeter) || 0;
    const sisaKgVal = parseFloat(computedBeratSisaJumbo.value.toFixed(2));

    // Bersihkan daftar parentRollsJoint: hanya roll dengan nomor lot yang terisi
    const cleanedJointRolls = parentLotForm.isMultiParent && Array.isArray(parentLotForm.multiParents)
      ? parentLotForm.multiParents
          .filter(p => p && (p.lotNo || p.lot) && String(p.lotNo || p.lot).trim() !== '')
          .map(p => ({
            ...p,
            lotNo: String(p.lotNo || p.lot).trim().toUpperCase()
          }))
      : [];
    const savedParentRollsJoint = cleanedJointRolls.length > 1 ? cleanedJointRolls : null;

    for (const item of items) {
      const isRoll = item.isDataRoll || (typeof item.id === 'string' && item.id.startsWith('roll_'));
      const rollId = isRoll ? (item.originalRollId || parseInt(String(item.id).replace('roll_', ''), 10)) : null;

      const payload = {
        lot: newLot,
        ...(parentLotForm.spk ? { spk: parentLotForm.spk } : {}),
        ...(parentLotForm.jenis ? { jenis: parentLotForm.jenis } : {}),
        ...(parentLotForm.kode !== undefined ? { kode: parentLotForm.kode } : {}),
        ...(parentLotForm.thickness ? { thickness: parseFloat(parentLotForm.thickness) || 0 } : {}),
        parentWidth: parseFloat(parentLotForm.parentWidth) || '',
        parentTrim: parseFloat(parentLotForm.trim) || 0,
        parentMeter: parseFloat(parentLotForm.parentMeter) || '',
        parentSisaMeter: sisaMeterVal,
        parentSisaKg: sisaKgVal,
        parentSisaNote: (parentLotForm.sisaNote || '').trim(),
        parentDensity: parseFloat(parentLotForm.parentDensity) || 0.91,
        parentBeratTeori: parseFloat(beratTeori.toFixed(2)),
        parentBeratAktual: bAktualVal,
        parentBeratMasuk: beratMasukVal,
        parentRollsJoint: savedParentRollsJoint,
        resinConsumptions: parentLotForm.isResinMode ? JSON.parse(JSON.stringify(parentLotForm.resinConsumptions)) : null,
        synced: 0,
        updatedAt: new Date().toISOString()
      };

      if (isRoll && rollId && db.data_rolls) {
        await db.data_rolls.update(rollId, payload);
      } else if (typeof item.id === 'number' || (typeof item.id === 'string' && !item.id.startsWith('roll_'))) {
        const turunan = (item.turunan || '').trim().toUpperCase();
        payload.lotAkhir = turunan ? `${newLot}/${turunan}` : newLot;
        await db.labels.update(item.id, payload);
      }
    }

    await labelStore.loadLabels(true);
    pushLocalToSupabase().catch(() => {});
    showParentLotModal.value = false;
  } catch (err) {
    console.error('Failed to save parent lot data:', err);
    alert('Gagal menyimpan data parent lot: ' + (err.message || 'Terjadi kesalahan'));
  } finally {
    isSavingParentLot.value = false;
  }
};

// ── INLINE PARENT LOT EDITING (HIERARCHY VIEW) ──
const editingParentLotKey = ref(null); // uniqueKey of lot currently editing
const editingParentField = ref(null); // 'width' | 'length' | 'berat'
const inlineParentWidthVal = ref('');
const inlineParentLengthVal = ref('');
const inlineParentBeratVal = ref('');

// Helper: Ekstraksi daftar roll induk (Parent Utama & Parent Sambungan/Joint) untuk tampilan row hierarki
const getLotParentRolls = (lotNode) => {
  if (!lotNode) return [];

  const lotStr = String(lotNode.lot || '').trim();

  // Sumber HANYA dari data parentRollsJoint yang diinput/disimpan pada form rekonsiliasi material / parent lot
  // Abaikan slash pada nomor lot anak ataupun informasi join yang melekat pada label child
  const jointList = Array.isArray(lotNode.parentRollsJoint) && lotNode.parentRollsJoint.length > 0
    ? lotNode.parentRollsJoint
    : (Array.isArray(lotNode.items?.[0]?.parentRollsJoint) && lotNode.items[0].parentRollsJoint.length > 0
      ? lotNode.items[0].parentRollsJoint
      : null);

  if (jointList && jointList.length > 1) {
    const validRolls = jointList
      .filter(p => p && (p.lotNo || p.lot) && String(p.lotNo || p.lot).trim() !== '')
      .map((p, idx) => ({
        lotNo: String(p.lotNo || p.lot || '').trim().toUpperCase(),
        isPrimary: idx === 0,
        meter: p.meter ? parseFloat(p.meter) : null,
        berat: p.berat ? parseFloat(p.berat) : null,
        width: p.width ? parseFloat(p.width) : null,
        spk: p.spk || null,
        note: p.note || (idx === 0 ? 'Parent Utama' : `Joint #${idx}`)
      }));

    if (validRolls.length > 1) {
      return validRolls;
    }
  }

  // Single parent roll (default normal)
  return [
    {
      lotNo: lotStr || 'Tanpa Lot',
      isPrimary: true,
      meter: lotNode.parentMeter || null,
      berat: lotNode.parentBeratAktual || null,
      width: lotNode.parentWidth || null,
      spk: lotNode.spk || null,
      note: 'Parent Utama'
    }
  ];
};

// Helper: Evaluasi status lebar parent terhadap estimasi lebar (sumChildWidth)
const getParentWidthStatus = (lotNode) => {
  const currentW = parseFloat(lotNode.parentWidth) || 0;
  const estimatedW = parseFloat(lotNode.sumChildWidth) || 0;
  const isRewind = String(lotNode.mesin || '').toUpperCase() === 'REWIND';

  if (!currentW || !estimatedW) {
    return {
      status: 'normal',
      diff: 0,
      estimatedW,
      currentW,
      bgClass: '',
      textClass: 'text-zinc-700 font-bold',
      tooltip: `Lebar Parent: ${currentW} MM (Estimasi child: ${estimatedW} MM)`
    };
  }

  const diff = currentW - estimatedW; // Positif jika parent lebih lebar, negatif jika kurang dari child

  if (isRewind) {
    // Pada Mesin REWIND: Tidak ada chart dan trim, lebar parent harus sama dengan lebar roll child (1:1)
    if (diff === 0) {
      return {
        status: 'exact',
        diff: 0,
        estimatedW,
        currentW,
        bgClass: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
        textClass: 'text-emerald-900 font-black',
        tooltip: `✓ REWIND PAS (1:1): Lebar Parent ${currentW} mm sama dengan roll child (${estimatedW} mm). Tanpa trim/chart.`
      };
    } else {
      return {
        status: 'diff',
        diff,
        estimatedW,
        currentW,
        bgClass: 'bg-amber-100/90 text-amber-900 border border-amber-300 ring-1 ring-amber-300/60',
        textClass: 'text-amber-900 font-black',
        tooltip: `⚠️ REWIND SELISIH: Lebar parent (${currentW} mm) berbeda dengan lebar roll child (${estimatedW} mm). Selisih: ${diff > 0 ? '+' : ''}${diff} mm.`
      };
    }
  }

  if (diff < 0) {
    // Width kurang dari estimasi child -> Kuning tipis + info float
    return {
      status: 'under',
      diff,
      estimatedW,
      currentW,
      bgClass: 'bg-amber-100/90 text-amber-900 border border-amber-300 ring-1 ring-amber-300/60',
      textClass: 'text-amber-900 font-black',
      tooltip: `⚠️ PERINGATAN LEBAR: Lebar parent (${currentW} mm) KURANG dari estimasi akumulasi pisau potong/child (${estimatedW} mm)! Selisih: ${diff} mm.`
    };
  } else if (diff === 0) {
    // Sama persis dengan estimasi
    return {
      status: 'exact',
      diff: 0,
      estimatedW,
      currentW,
      bgClass: 'bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200',
      textClass: 'text-stone-800 font-bold',
      tooltip: `Lebar parent pas sesuai estimasi (${currentW} mm). Tanpa trim.`
    };
  } else if (diff >= 10 && diff <= 40) {
    // Melebihi estimasi antara 10-40 mm -> Wajar standar trim (standar 30 mm)
    return {
      status: 'trim_ok',
      diff,
      estimatedW,
      currentW,
      bgClass: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
      textClass: 'text-emerald-900 font-bold',
      tooltip: `✓ Lebar Parent: ${currentW} mm (Estimasi Child: ${estimatedW} mm, Trim: +${diff} mm - Standar wajar trim 10-40 mm).`
    };
  } else if (diff > 0 && diff < 10) {
    // Melebihi estimasi tapi di bawah 10 mm (Trim tipis)
    return {
      status: 'trim_small',
      diff,
      estimatedW,
      currentW,
      bgClass: 'bg-blue-50 text-blue-800 border border-blue-200',
      textClass: 'text-blue-900 font-bold',
      tooltip: `ℹ️ Lebar Parent: ${currentW} mm (Estimasi Child: ${estimatedW} mm, Trim: +${diff} mm - Trim tipis <10 mm).`
    };
  } else {
    // diff > 40 mm -> Warning peringatan melebihi batas wajar standar trim (>40 mm), tapi tetap diperbolehkan
    return {
      status: 'trim_warning',
      diff,
      estimatedW,
      currentW,
      bgClass: 'bg-rose-100 text-rose-900 border border-rose-300 ring-1 ring-rose-400/50',
      textClass: 'text-rose-900 font-black',
      tooltip: `⚠️ PERINGATAN TRIM BESAR: Lebar parent (${currentW} mm) melebihi estimasi (${estimatedW} mm) sebesar +${diff} mm (>40 mm batas wajar trim)! Tetap diperbolehkan namun periksa kembali.`
    };
  }
};

// Helper: Evaluasi status panjang parent terhadap estimasi child (sumChildLength)
const getParentLengthStatus = (lotNode) => {
  const currentL = parseFloat(lotNode.parentMeter) || 0;
  const estimatedL = parseFloat(lotNode.sumChildLength) || 0;
  if (!currentL || !estimatedL) {
    return {
      status: 'normal',
      diff: 0,
      estimatedL,
      currentL,
      bgClass: 'bg-stone-100 text-stone-800 border border-stone-200',
      textClass: 'text-stone-800 font-bold',
      tooltip: `Panjang Parent: ${currentL} M (Estimasi child: ${estimatedL} M)`
    };
  }

  const diff = currentL - estimatedL;

  if (diff < 0) {
    return {
      status: 'under',
      diff,
      estimatedL,
      currentL,
      bgClass: 'bg-amber-100/90 text-amber-900 border border-amber-300 ring-1 ring-amber-300/60',
      textClass: 'text-amber-900 font-black',
      tooltip: `⚠️ PERINGATAN PANJANG: Panjang parent (${currentL} M) KURANG dari estimasi akumulasi child (${estimatedL} M)! Selisih: ${diff} M.`
    };
  } else if (diff === 0) {
    return {
      status: 'exact',
      diff: 0,
      estimatedL,
      currentL,
      bgClass: 'bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200',
      textClass: 'text-stone-800 font-bold',
      tooltip: `Panjang parent pas sesuai estimasi tarikan child (${currentL} M). Klik untuk edit.`
    };
  } else {
    return {
      status: 'over',
      diff,
      estimatedL,
      currentL,
      bgClass: 'bg-blue-50 text-blue-800 border border-blue-200',
      textClass: 'text-blue-900 font-bold',
      tooltip: `Panjang Parent: ${currentL} M (Estimasi tarikan child: ${estimatedL} M, Selisih sisa jumbo/tarikan: +${diff} M). Klik untuk edit.`
    };
  }
};

// Helper: Evaluasi status berat parent (Aktual vs Teori Rumus)
const getParentBeratStatus = (lotNode) => {
  const isManual = lotNode.parentBeratAktual !== null && lotNode.parentBeratAktual !== undefined && lotNode.parentBeratAktual > 0;
  const currentWeight = isManual ? lotNode.parentBeratAktual : (lotNode.parentBeratTeori || 0);
  const teoriWeight = lotNode.parentBeratTeori || 0;

  if (!isManual) {
    return {
      isManual: false,
      weight: currentWeight,
      teoriWeight,
      bgClass: 'bg-stone-100 text-stone-800 border border-stone-200',
      textClass: 'text-stone-800 font-bold',
      tooltip: `Berat Teori Rumus: ${currentWeight} kg (Dihitung dari Tebal × Lebar × Panjang × Density). Klik untuk input manual.`
    };
  }

  // Jika input manual, hitung deviasi dari rumus teori
  const diff = currentWeight - teoriWeight;
  const pct = teoriWeight > 0 ? ((diff / teoriWeight) * 100) : 0;
  const absPct = Math.abs(pct);

  if (absPct <= 2.0) {
    return {
      isManual: true,
      weight: currentWeight,
      teoriWeight,
      diff,
      pct,
      bgClass: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
      textClass: 'text-emerald-950 font-bold',
      tooltip: `Berat Aktual Manual: ${currentWeight} kg (Teori: ${teoriWeight} kg, Deviasi: ${diff >= 0 ? '+' : ''}${diff.toFixed(1)} kg / ${pct.toFixed(1)}% - Sangat Sesuai).`
    };
  } else if (absPct <= 5.0) {
    return {
      isManual: true,
      weight: currentWeight,
      teoriWeight,
      diff,
      pct,
      bgClass: 'bg-amber-100 text-amber-900 border border-amber-300 ring-1 ring-amber-300/60',
      textClass: 'text-amber-950 font-black',
      tooltip: `⚠️ PERHATIAN BERAT: Berat manual (${currentWeight} kg) selisih ${diff >= 0 ? '+' : ''}${diff.toFixed(1)} kg (${pct.toFixed(1)}%) dari berat teori (${teoriWeight} kg).`
    };
  } else {
    return {
      isManual: true,
      weight: currentWeight,
      teoriWeight,
      diff,
      pct,
      bgClass: 'bg-rose-100 text-rose-900 border border-rose-300 ring-1 ring-rose-400/60',
      textClass: 'text-rose-950 font-black',
      tooltip: `🚨 PERINGATAN DEVIASI BERAT TINGGI: Berat manual (${currentWeight} kg) berbeda ${diff >= 0 ? '+' : ''}${diff.toFixed(1)} kg (${pct.toFixed(1)}%) dari berat teori (${teoriWeight} kg)! Tetap tersimpan.`
    };
  }
};

// Mulai inline edit Width
const startInlineEditWidth = (lotNode) => {
  editingParentLotKey.value = lotNode.uniqueKey;
  editingParentField.value = 'width';
  inlineParentWidthVal.value = String(lotNode.parentWidth || '');
};

// Simpan inline edit Width
const saveInlineParentWidth = async (lotNode) => {
  if (editingParentLotKey.value !== lotNode.uniqueKey || editingParentField.value !== 'width') return;
  const newW = parseFloat(inlineParentWidthVal.value);
  editingParentLotKey.value = null;
  editingParentField.value = null;

  if (isNaN(newW) || newW <= 0) return;
  if (newW === parseFloat(lotNode.parentWidth)) return;

  const items = lotNode.items || [];
  if (!items.length) return;

  const estChildW = parseFloat(lotNode.sumChildWidth) || 0;
  const newTrim = Math.max(0, newW - estChildW);

  // Recalculate teori weight with new width and existing length
  const thk = parseFloat(lotNode.thickness) || parseFloat(items[0]?.thickness) || 20;
  const mtr = parseFloat(lotNode.parentMeter) || parseFloat(items[0]?.parentMeter) || parseFloat(items[0]?.length) || 0;
  const den = parseFloat(lotNode.parentDensity) || 0.91;
  const newTeori = calculateBeratTeori(thk, newW, mtr, den);

  for (const item of items) {
    const isRoll = item.isDataRoll || (typeof item.id === 'string' && item.id.startsWith('roll_'));
    const rollId = isRoll ? (item.originalRollId || parseInt(String(item.id).replace('roll_', ''), 10)) : null;

    const payload = {
      parentWidth: newW,
      parentTrim: newTrim,
      parentBeratTeori: parseFloat(newTeori.toFixed(2)),
      ...(!item.parentBeratAktual ? { parentBeratMasuk: parseFloat(newTeori.toFixed(2)) } : {}),
      synced: 0,
      updatedAt: new Date().toISOString()
    };

    if (isRoll && rollId && db.data_rolls) {
      await db.data_rolls.update(rollId, payload);
    } else if (typeof item.id === 'number' || (typeof item.id === 'string' && !item.id.startsWith('roll_'))) {
      await db.labels.update(item.id, payload);
    }
  }

  await labelStore.loadLabels(true);
  pushLocalToSupabase().catch(() => {});
};

// Mulai inline edit Length
const startInlineEditLength = (lotNode) => {
  editingParentLotKey.value = lotNode.uniqueKey;
  editingParentField.value = 'length';
  inlineParentLengthVal.value = String(lotNode.parentMeter || '');
};

// Simpan inline edit Length
const saveInlineParentLength = async (lotNode) => {
  if (editingParentLotKey.value !== lotNode.uniqueKey || editingParentField.value !== 'length') return;
  const newL = parseFloat(inlineParentLengthVal.value);
  editingParentLotKey.value = null;
  editingParentField.value = null;

  if (isNaN(newL) || newL <= 0) return;
  if (newL === parseFloat(lotNode.parentMeter)) return;

  const items = lotNode.items || [];
  if (!items.length) return;

  // Recalculate teori weight with new length and existing width
  const thk = parseFloat(lotNode.thickness) || parseFloat(items[0]?.thickness) || 20;
  const w = parseFloat(lotNode.parentWidth) || parseFloat(items[0]?.parentWidth) || parseFloat(items[0]?.width) || 0;
  const den = parseFloat(lotNode.parentDensity) || 0.91;
  const newTeori = calculateBeratTeori(thk, w, newL, den);

  for (const item of items) {
    const isRoll = item.isDataRoll || (typeof item.id === 'string' && item.id.startsWith('roll_'));
    const rollId = isRoll ? (item.originalRollId || parseInt(String(item.id).replace('roll_', ''), 10)) : null;

    const payload = {
      parentMeter: newL,
      parentLength: newL,
      parentBeratTeori: parseFloat(newTeori.toFixed(2)),
      ...(!item.parentBeratAktual ? { parentBeratMasuk: parseFloat(newTeori.toFixed(2)) } : {}),
      synced: 0,
      updatedAt: new Date().toISOString()
    };

    if (isRoll && rollId && db.data_rolls) {
      await db.data_rolls.update(rollId, payload);
    } else if (typeof item.id === 'number' || (typeof item.id === 'string' && !item.id.startsWith('roll_'))) {
      await db.labels.update(item.id, payload);
    }
  }

  await labelStore.loadLabels(true);
  pushLocalToSupabase().catch(() => {});
};

// Mulai inline edit Berat
const startInlineEditBerat = (lotNode) => {
  editingParentLotKey.value = lotNode.uniqueKey;
  editingParentField.value = 'berat';
  const currentAktual = lotNode.parentBeratAktual;
  inlineParentBeratVal.value = currentAktual ? String(currentAktual) : '';
};

// Simpan inline edit Berat (Kosongkan input untuk kembali ke Teori)
const saveInlineParentBerat = async (lotNode) => {
  if (editingParentLotKey.value !== lotNode.uniqueKey || editingParentField.value !== 'berat') return;
  const raw = inlineParentBeratVal.value.trim();
  editingParentLotKey.value = null;
  editingParentField.value = null;

  const items = lotNode.items || [];
  if (!items.length) return;

  let bAktual = null;
  if (raw !== '') {
    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && parsed > 0) {
      bAktual = parseFloat(parsed.toFixed(2));
    }
  }

  const thk = parseFloat(lotNode.thickness) || parseFloat(items[0]?.thickness) || 20;
  const w = parseFloat(lotNode.parentWidth) || parseFloat(items[0]?.parentWidth) || parseFloat(items[0]?.width) || 0;
  const mtr = parseFloat(lotNode.parentMeter) || parseFloat(items[0]?.parentMeter) || parseFloat(items[0]?.length) || 0;
  const den = parseFloat(lotNode.parentDensity) || 0.91;
  const teori = calculateBeratTeori(thk, w, mtr, den);

  for (const item of items) {
    const isRoll = item.isDataRoll || (typeof item.id === 'string' && item.id.startsWith('roll_'));
    const rollId = isRoll ? (item.originalRollId || parseInt(String(item.id).replace('roll_', ''), 10)) : null;

    const payload = {
      parentBeratAktual: bAktual,
      parentBeratTeori: parseFloat(teori.toFixed(2)),
      parentBeratMasuk: bAktual !== null ? bAktual : parseFloat(teori.toFixed(2)),
      synced: 0,
      updatedAt: new Date().toISOString()
    };

    if (isRoll && rollId && db.data_rolls) {
      await db.data_rolls.update(rollId, payload);
    } else if (typeof item.id === 'number' || (typeof item.id === 'string' && !item.id.startsWith('roll_'))) {
      await db.labels.update(item.id, payload);
    }
  }

  await labelStore.loadLabels(true);
  pushLocalToSupabase().catch(() => {});
};

const cancelInlineParentEdit = () => {
  editingParentLotKey.value = null;
  editingParentField.value = null;
};

// State dialog peringatan duplikat HOLD diubah ke PASS dengan keterangan belum dihapus
const duplicatedFromHold = ref(false);
const showHoldKeteranganAlert = ref(false);
const isDuplicating = ref(false);

const form = reactive({
  id: null,
  uniqId: '',
  supplier: 'INHOUSE',
  spk: '',
  tanggal: '',
  tanggalManual: '',
  tanggalShift: '',
  shift: '',
  mesin: 'SLITTING',
  jenis: '',
  alias: '',
  jenisKey: '',
  type: 'TRANSPARENT',
  thickness: '',
  width: '',
  length: '',
  meter: '',
  joint: '',
  netto: '',
  diameterCore: 6,
  paperCore: '',
  kodePack: '',
  subKodeType: 'numeric',
  subKodeNumeric: '',
  subKode: '0000',
  status: 'PASS',
  treatment: 'INSIDE',
  od: '',
  lot: '',
  turunan: '',
  operator: '',
  kodeOperator: '',
  kode: '',
  keterangan: '',
  jenisPrint: 'FINISH GOODS',
  parentWidth: '',
  parentMeter: '',
  parentTrim: '',
  parentBeratAktual: ''
});

const lotMismatch = computed(() => {
  if (isBlownMachine(form.mesin) || /^BF\d+-/i.test(form.lot || '')) return false;
  // Hanya berlaku jika supplier adalah INHOUSE (case-insensitive)
  const supplier = (form.supplier || '').trim().toUpperCase();
  if (supplier !== 'INHOUSE') return false;

  const lot = (form.lot || '').trim().toUpperCase();
  const kode = (form.kode || '').trim().toUpperCase();
  if (lot.length >= 3 && kode.length >= 3) {
    return lot.substring(0, 3) !== kode.substring(0, 3);
  }
  return false;
});

const isAllSelected = computed(() => {
  const currentItems = labelStore.paginatedLabels;
  return currentItems.length > 0 && currentItems.every(item => selectedIds.value.includes(item.id));
});

const toggleAll = () => {
  const currentItems = labelStore.paginatedLabels || [];
  if (currentItems.length === 0) return;
  if (!isAllSelected.value) {
    const idsToAdd = currentItems.map(i => i.id);
    selectedIds.value = Array.from(new Set([...selectedIds.value, ...idsToAdd]));
  } else {
    const currentIds = currentItems.map(i => i.id);
    selectedIds.value = selectedIds.value.filter(id => !currentIds.includes(id));
  }
};

const selectAllFiltered = () => {
  const allFiltered = labelStore.filteredLabels || [];
  selectedIds.value = allFiltered.map(i => i.id);
};

const currentDateTimeString = ref('');

const updatePrintTimestamp = () => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  currentDateTimeString.value = `${dd}/${mm}/${yy}, ${hh}:${min}:${ss}`;
};

// Inisialisasi awal print timestamp
updatePrintTimestamp();

function calculateShiftDate() {
  if (scheduleStore && typeof scheduleStore.getWorkDate === 'function') {
    return scheduleStore.getWorkDate(new Date());
  }
  const now = new Date();
  const currentHour = now.getHours();
  const shiftDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (currentHour < 7) {
    shiftDate.setDate(shiftDate.getDate() - 1);
  }
  const year = shiftDate.getFullYear();
  const month = (shiftDate.getMonth() + 1).toString().padStart(2, '0');
  const day = shiftDate.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMonthName(dateStr) {
  if (!dateStr) return '';
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                 "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    const p = dateStr.split('-');
    const m = parseInt(p[1], 10) - 1;
    return months[m] || '';
  }
  const date = new Date(dateStr);
  return months[date.getMonth()] || '';
}

function formatTanggalIndonesia(dateString) {
  if (!dateString) return '';
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  if (typeof dateString === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateString)) {
    const p = dateString.split('-');
    const y = p[0];
    const m = parseInt(p[1], 10) - 1;
    const d = parseInt(p[2], 10);
    return `${d} ${bulan[m] || ''} ${y}`;
  }
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`;
}

function generateKodePack(tanggal, mesin) {
  if (!tanggal) tanggal = calculateShiftDate();
  let bulan = '01';
  let tahun = '26';
  if (typeof tanggal === 'string' && /^\d{4}-\d{2}-\d{2}/.test(tanggal)) {
    const p = tanggal.split('-');
    bulan = p[1];
    tahun = p[0].slice(-2);
  } else {
    const d = new Date(tanggal);
    if (!isNaN(d.getTime())) {
      bulan = String(d.getMonth() + 1).padStart(2, '0');
      tahun = String(d.getFullYear()).slice(-2);
    }
  }
  let prefix = '';
  // Lookup custom praKodePack dari configStore.mesinList
  const matchedMesin = configStore.mesinList.find(m => m.nama === mesin);
  if (matchedMesin && matchedMesin.praKodePack !== undefined && matchedMesin.praKodePack !== null && matchedMesin.praKodePack !== '') {
    prefix = matchedMesin.praKodePack;
  } else {
    // Fallback default
    if (mesin === 'REWIND') prefix = 'R';
    if (mesin === 'SML') prefix = 'S';
  }
  return `${prefix}3B${bulan}${tahun}`;
}

function getLabelSign(item) {
  if (!item) return null;
  const activeRules = configStore.labelSignList.filter(r => r.active !== false);
  for (const rule of activeRules) {
    const rawVal = (rule.triggerValue || '').toUpperCase();
    const vals = rawVal.split(',').map(s => s.trim()).filter(Boolean);

    if (rule.triggerType === 'custom_bgrade') {
      const isBGrade = item.jenisPrint === 'B-GRADE' ||
        (item.kode || '').toUpperCase() === 'B-GRADE' ||
        (item.jenis || '').toUpperCase() === 'B-GRADE' ||
        (item.type || '').toUpperCase() === 'B-GRADE';
      if (isBGrade) return rule;
    } else if (rule.triggerType === 'mesin') {
      const mesinUpper = (item.mesin || '').toUpperCase();
      if (vals.some(v => mesinUpper === v || mesinUpper.includes(v))) {
        return rule;
      }
    } else if (rule.triggerType === 'jenis') {
      const jenisUpper = (item.jenis || '').toUpperCase();
      if (vals.some(v => jenisUpper === v)) {
        return rule;
      }
    } else if (rule.triggerType === 'kode') {
      const kodeUpper = (item.kode || '').toUpperCase();
      if (vals.some(v => kodeUpper === v)) {
        return rule;
      }
    } else if (rule.triggerType === 'status') {
      const statusUpper = (item.status || '').toUpperCase();
      if (vals.some(v => statusUpper === v)) {
        return rule;
      }
    }
  }

  // Fallbacks if no rule matched
  if (item.jenisPrint === 'B-GRADE' || (item.kode || '').toUpperCase() === 'B-GRADE') {
    return { badgeText: 'B-GRADE', textColor: '#ffffff', bgColor: '#4c1d95' };
  }
  if (item.mesin === 'SML' || item.mesin === 'CASTING') {
    return { badgeText: 'INLINE SML', textColor: '#ffffff', bgColor: '#15803d' };
  }
  return null;
}

function calculateNetto(thick, width, length, jenis, kode) {
  if (!thick || !width || !length) return '';
  const faktor = getDensityForJenis(jenis, kode);
  return ((parseFloat(thick || 0) * parseFloat(width || 0) * parseFloat(length || 0) * faktor) / 1000000).toFixed(2);
}

function calculatePaperCore(width, diameterCore = 6) {
  if (!width) return '';
  const d = parseFloat(diameterCore) || 6;
  const base6Inch = 0.003077 * parseFloat(width || 0) + 3.01532;
  return ((base6Inch * d) / 6).toFixed(2);
}

// ── DETEKSI VISUAL: KODE PACK DOUBLE (MERAH) & KODE PACK LOMPAT (KUNING) ──────
const duplicateKodePackMap = computed(() => {
  const map = new Map();
  const labels = labelStore.labels || [];
  for (const l of labels) {
    if (l.status === 'HOLD' || l.status === 'REJECT' || l.subKode === '0000' || l.subKode === 'REJECT') continue;
    const full = `${l.kodePack || ''}${l.subKode || ''}`;
    const m = (l.mesin || 'PRODUKSI').toUpperCase();
    const k = `${m}::${full}`;
    map.set(k, (map.get(k) || 0) + 1);
  }
  return map;
});

function isDuplicateKodePack(item) {
  if (!item || item.status === 'HOLD' || item.status === 'REJECT' || item.subKode === '0000' || item.subKode === 'REJECT') return false;
  const full = `${item.kodePack || ''}${item.subKode || ''}`;
  const m = (item.mesin || 'PRODUKSI').toUpperCase();
  if ((duplicateKodePackMap.value.get(`${m}::${full}`) || 0) > 1) return true;
  return labelStore.duplicateKodePacks.has(full);
}

const skippedKodePackMap = computed(() => {
  const map = new Map();
  const labels = labelStore.labels || [];
  if (labels.length === 0) return map;

  const groups = new Map();
  for (const l of labels) {
    if (l.status === 'HOLD' || l.status === 'REJECT' || l.subKode === '0000' || l.subKode === 'REJECT') continue;
    const rawNum = parseInt(l.subKodeNumeric || l.subKode, 10);
    if (isNaN(rawNum) || rawNum <= 0 || rawNum >= 5000) continue;

    const mName = (l.mesin || 'PRODUKSI').toUpperCase();
    const kPack = (l.kodePack || '').toUpperCase();
    const groupKey = `${mName}::${kPack}`;

    if (!groups.has(groupKey)) {
      groups.set(groupKey, { mesin: mName, kodePack: kPack, nums: new Set() });
    }
    groups.get(groupKey).nums.add(rawNum);
  }

  for (const [, grp] of groups.entries()) {
    const uniqueNums = Array.from(grp.nums).sort((a, b) => a - b);
    for (let i = 0; i < uniqueNums.length - 1; i++) {
      const prevNum = uniqueNums[i];
      const nextNum = uniqueNums[i + 1];
      const gap = nextNum - prevNum;
      if (gap > 1) {
        const skippedCount = gap - 1;
        const fromPack = `${grp.kodePack}${String(prevNum).padStart(4, '0')}`;
        const toPack = `${grp.kodePack}${String(nextNum).padStart(4, '0')}`;
        const startMissing = String(prevNum + 1).padStart(4, '0');
        const endMissing = String(nextNum - 1).padStart(4, '0');
        const skippedRange = skippedCount === 1 ? startMissing : `${startMissing} s/d ${endMissing}`;

        map.set(`${grp.mesin}::${toPack}`, {
          type: 'SKIPPED',
          mesin: grp.mesin,
          fromPack,
          toPack,
          skippedCount,
          skippedRange,
          prevNum,
          nextNum
        });
      }
    }
  }

  return map;
});

function skippedKodePackInfo(item) {
  if (!item || item.status === 'HOLD' || item.status === 'REJECT' || item.subKode === '0000' || item.subKode === 'REJECT') return null;
  const subNum = parseInt(item.subKodeNumeric || item.subKode, 10);
  const formattedSub = !isNaN(subNum) && subNum > 0 ? String(subNum).padStart(4, '0') : (item.subKode || '');
  const full = `${item.kodePack || ''}${formattedSub}`;
  const m = (item.mesin || 'PRODUKSI').toUpperCase();
  const found = skippedKodePackMap.value.get(`${m}::${full}`);
  if (found) {
    if (item.keterangan && item.keterangan.includes('[ALASAN NOMOR LOMPAT')) {
      const match = item.keterangan.match(/\[ALASAN NOMOR LOMPAT[^\]]*\]:\s*([^;]+)/);
      if (match) {
        return { ...found, reason: match[1].trim() };
      }
    }
    return found;
  }
  return null;
}

function isSkippedKodePack(item) {
  return !!skippedKodePackInfo(item);
}

const syncFormulaConfigs = () => {
  if (!form.jenis && !form.kode) return;

  // Cari konfigurasi film dengan acuan kode formula dulu baru jenis
  let matched = null;
  if (form.kode && form.jenis) {
    matched = configStore.filmConfigs.find(
      r => r.kodeFormula?.toUpperCase() === form.kode?.toUpperCase() && r.jenis?.toUpperCase() === form.jenis?.toUpperCase()
    );
  }
  if (!matched && form.kode) {
    matched = configStore.filmConfigs.find(
      r => r.kodeFormula?.toUpperCase() === form.kode?.toUpperCase()
    );
  }
  if (!matched && form.jenis) {
    matched = configStore.filmConfigs.find(
      r => r.jenis?.toUpperCase() === form.jenis?.toUpperCase()
    );
  }

  if (matched) {
    if (matched.alias) {
      form.alias = matched.alias;
    } else {
      form.alias = getDefaultFilmAlias(form.jenis || matched.jenis, form.kode || matched.kodeFormula);
    }
    // 1. Auto-fill Supplier berdasarkan konfigurasi formula
    if (matched.supplier) {
      form.supplier = matched.supplier;
    }
    // 2. Auto-fill Type berdasarkan konfigurasi formula
    if (matched.jenisBahan) {
      form.type = matched.jenisBahan.toUpperCase();
      handleTypeChange();
    }
  } else if (form.jenis) {
    form.alias = getDefaultFilmAlias(form.jenis, form.kode || '');
  }
  updateJenisKey();
};

const syncTypeFromFormula = syncFormulaConfigs;

const handleFormulaInput = () => {
  form.kode = (form.kode || '').toUpperCase();
  syncFormulaConfigs();
  updateAutoFields();
};

const handleJenisChange = () => {
  syncFormulaConfigs();
  updateAutoFields();
};

const handleTypeChange = () => {
  if (form.type === "METALIZED") {
    form.od = form.jenis === 'VMPET' ? "OD3.2+PLASMA" : "OD2.4+PLASMA";
  } else {
    form.od = "";
  }
};

const handleSubKode = () => {
  if (form.subKodeType === 'numeric') {
    // Jika awalnya kosong atau dari HOLD ('0' / '0000'), isi otomatis urutan subKode nomor pack berikutnya
    if (!form.subKodeNumeric || form.subKodeNumeric === '0' || form.subKodeNumeric === '0000' || form.subKode === '0000') {
      const nextSubNum = getSmartNextSubKode(null, form.mesin, form.kodePack);
      form.subKodeNumeric = String(nextSubNum);
    }
    const raw = String(form.subKodeNumeric || '').replace(/[^0-9]/g, '');
    form.subKode = raw ? raw.padStart(4, '0') : '0000';
    form.status = form.subKode === '0000' ? 'HOLD' : 'PASS';
    if (form.status === 'PASS' && duplicatedFromHold.value && form.keterangan && form.keterangan.trim() !== '') {
      showHoldKeteranganAlert.value = true;
    }
  } else if (form.subKodeType === 'reject') {
    form.subKode = 'REJECT';
    form.status = 'REJECT';
  } else if (form.subKodeType === 'hold') {
    form.subKode = '0000';
    form.status = 'HOLD';
  }
};

const subKodeValidation = computed(() => {
  if (form.subKodeType !== 'numeric' || !form.subKodeNumeric) {
    return { isDuplicate: false, isSkipped: false, message: '' };
  }

  const rawNum = parseInt(form.subKodeNumeric, 10);
  if (isNaN(rawNum) || rawNum <= 0) {
    return { isDuplicate: false, isSkipped: false, message: '' };
  }

  // Toleransi kode khusus kepala 5*** sampai 9*** (5000 s/d 9999)
  if (rawNum >= 5000 && rawNum <= 9999) {
    return { isDuplicate: false, isSkipped: false, message: '' };
  }

  const targetKodePack = (form.kodePack || '').trim().toUpperCase();
  const targetMesin = (form.mesin || '').trim().toUpperCase();
  const currentId = form.id;

  // Evaluasi label lain pada mesin & kode pack yang sama secara menyeluruh
  const otherLabels = (labelStore.labels || []).filter(l => {
    if (currentId && (l.id === currentId || l.uniqId === currentId)) return false;
    const lKodePack = (l.kodePack || '').trim().toUpperCase();
    const lMesin = (l.mesin || '').trim().toUpperCase();
    const mesinMatches = !targetMesin || isMachineMatch(lMesin, targetMesin);
    const kodePackMatches = !targetKodePack || lKodePack === targetKodePack;
    return mesinMatches && kodePackMatches;
  });

  const existingNums = new Set();
  let maxRegular = 0;
  for (const l of otherLabels) {
    if (l.status === 'HOLD' || l.status === 'REJECT' || l.subKode === '0000' || l.subKode === 'REJECT') continue;
    const lNum = parseInt(l.subKodeNumeric || l.subKode, 10);
    if (!isNaN(lNum) && lNum > 0 && lNum < 5000) {
      existingNums.add(lNum);
      if (lNum > maxRegular) maxRegular = lNum;
    }
  }

  const expectedNext = maxRegular > 0 ? maxRegular + 1 : 1;
  const inputFormatted = String(rawNum).padStart(4, '0');
  const expectedFormatted = String(expectedNext).padStart(4, '0');
  const inputFullCode = `${form.kodePack || ''}${inputFormatted}`;
  const expectedFullCode = `${form.kodePack || ''}${expectedFormatted}`;
  const lastRecordedFormatted = maxRegular > 0 ? String(maxRegular).padStart(4, '0') : '-';
  const lastRecordedFullCode = maxRegular > 0 ? `${form.kodePack || ''}${lastRecordedFormatted}` : '-';

  // 1. Cek DUPLIKAT (Double)
  if (existingNums.has(rawNum)) {
    return {
      isDuplicate: true,
      isSkipped: false,
      inputSubNum: inputFormatted,
      expectedSubNum: expectedFormatted,
      inputKodePack: inputFullCode,
      expectedKodePack: expectedFullCode,
      maxRegular: lastRecordedFormatted,
      lastRecordedKodePack: lastRecordedFullCode,
      skippedCount: 0,
      skippedRange: '',
      message: `⚠️ No. Pack ${inputFullCode} sudah terdaftar di mesin ini (Double)! Rekomendasi urutan berikutnya: ${expectedFullCode}`
    };
  }

  // 2. Cek LOMPAT (Skip Sequence) di bawah kepala 5 (< 5000):
  // Aturan Kelayakan Nomor:
  // - Jika rawNum <= maxRegular: Ini adalah pengisian nomor yang terlewat sebelumnya (gap-fill), BUKAN lompat!
  // - Jika rawNum === expectedNext (maxRegular + 1): Ini adalah penerus langsung yang sah, BUKAN lompat!
  // - Nomor HANYA lompat jika rawNum > expectedNext (ada celah kosong di atas maxRegular yang terlewati).
  if (maxRegular > 0 && rawNum > expectedNext) {
    const skippedCount = rawNum - expectedNext;
    const skippedRange = skippedCount > 1
      ? `${expectedFormatted} s/d ${String(rawNum - 1).padStart(4, '0')}`
      : expectedFormatted;

    return {
      isDuplicate: false,
      isSkipped: true,
      inputSubNum: inputFormatted,
      expectedSubNum: expectedFormatted,
      inputKodePack: inputFullCode,
      expectedKodePack: expectedFullCode,
      maxRegular: lastRecordedFormatted,
      lastRecordedKodePack: lastRecordedFullCode,
      skippedCount,
      skippedRange,
      message: `⚠️ No. Pack lompat dari ${lastRecordedFullCode} ke ${inputFullCode}! (${skippedCount} nomor terlewat: ${skippedRange})`
    };
  }

  return { isDuplicate: false, isSkipped: false, inputKodePack: '', expectedKodePack: '', inputSubNum: '', expectedSubNum: '', maxRegular: '', lastRecordedKodePack: '', skippedCount: 0, skippedRange: '', message: '' };
});

const quickTags = ref([...DEFAULT_DEFECT_TAGS]);

const refreshQuickTags = async () => {
  try {
    const tags = await getActiveQuickTags();
    if (Array.isArray(tags) && tags.length > 0) {
      quickTags.value = tags;
    }
  } catch (e) {
    console.warn('Gagal memuat quickTags:', e);
  }
};

const addQuickTag = (tag) => {
  if (!form.keterangan || form.keterangan.trim() === '') {
    form.keterangan = tag;
  } else if (!form.keterangan.includes(tag)) {
    form.keterangan = `${form.keterangan}, ${tag}`;
  }
};

const updateAutoFields = () => {
  const tglShift = form.tanggalShift || calculateShiftDate();
  form.tanggalShift = tglShift;

  if (form.tanggalManual) {
    // Jika user mengisi tanggal manual (baik mode edit maupun tambah baru), prioritaskan tanggal manual
    form.tanggal = form.tanggalManual;
    form.kodePack = generateKodePack(form.tanggalManual, form.mesin);
  } else if (!isEditing.value) {
    // Mode tambah baru tanpa tanggal manual -> gunakan tanggal shift aktif
    form.tanggal = tglShift;
    form.kodePack = generateKodePack(tglShift, form.mesin);
  }

  form.paperCore = calculatePaperCore(form.width, form.diameterCore || 6);
  form.netto = calculateNetto(form.thickness, form.width, form.length, form.jenis, form.kode);
  if (!form.shift && !isEditing.value) {
    const shiftInfo = scheduleStore.getCurrentShiftInfo(null, form.mesin);
    form.shift = shiftInfo.shiftCode;
  }
  handleSubKode();
};

// Reaktif terhadap perubahan tanggal manual secara instan
watch(() => form.tanggalManual, (newVal) => {
  if (newVal) {
    form.tanggal = newVal;
    form.kodePack = generateKodePack(newVal, form.mesin);
  } else if (!isEditing.value) {
    const tglShift = form.tanggalShift || calculateShiftDate();
    form.tanggal = tglShift;
    form.kodePack = generateKodePack(tglShift, form.mesin);
  }
  handleSubKode();
});

const onMachineChange = () => {
  if (!isEditing.value) {
    const shiftInfo = scheduleStore.getCurrentShiftInfo(null, form.mesin);
    form.shift = shiftInfo.shiftCode;
    const activeOp = getActiveShiftOperator(form.mesin);
    if (activeOp) {
      form.operator = activeOp.nama;
      form.kodeOperator = activeOp.kodeOperator;
    } else {
      form.operator = '';
      form.kodeOperator = '';
    }
    const opPrefix = form.kodeOperator || (form.mesin === 'REWIND' ? 'J' : 'H');
    if (form.mesin === 'CASTING') {
      lotSearchSource.value = 'WIP';
      form.turunan = 'A01';
    } else if (form.mesin === 'REWIND') {
      lotSearchSource.value = 'DATA_ROLL';
      const shiftDigit = (String(form.shift).includes('2')) ? '2' : '1';
      form.turunan = `${opPrefix}${shiftDigit}01`;
    } else {
      lotSearchSource.value = 'WIP';
      form.turunan = `${opPrefix}A01`;
    }
    updateAutoFields();
    const nextSubNum = getSmartNextSubKode(null, form.mesin, form.kodePack);
    form.subKodeType = 'numeric';
    form.subKodeNumeric = String(nextSubNum);
    form.subKode = String(nextSubNum).padStart(4, '0');
    form.status = 'PASS';
  } else {
    updateAutoFields();
  }
};

// ── TURUNAN & CHARTINGAN AUTO-COMPLETE (KHUSUS SLITTING) ─────────────────────
const previousInfo = reactive({
  turunan: '',
  initialSuggestedTurunan: '',
  kodePack: '',
  subKode: '',
  initialSuggestedSubKode: ''
});

const clearPreviousInfo = () => {
  previousInfo.turunan = '';
  previousInfo.initialSuggestedTurunan = '';
  previousInfo.kodePack = '';
  previousInfo.subKode = '';
  previousInfo.initialSuggestedSubKode = '';
};

// Setting Chartingan untuk Slitting (Default 4 Chartingan A, B, C, D atau A, C dll)
const activeChartinganPreset = ref('A, B, C, D');

const activeChartinganList = computed(() => {
  const list = (activeChartinganPreset.value || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  return list.length > 0 ? list : ['A', 'B', 'C', 'D'];
});

// Memoization Cache untuk parseTurunan (O(1) lookup drastis mempercepat sorting dan duplikasi Chart C & multi-chart)
const turunanParseCache = new Map();

function parseTurunan(turunanStr) {
  if (!turunanStr) return { prefix: 'H', chartingan: 'A', noUrut: 1, numDigits: 2 };
  let str = String(turunanStr).trim().toUpperCase();

  // Normalisasi spasi antar token menjadi slash jika format compound (e.g. "IB02 J101" -> "IB02/J101")
  if (!str.includes('/') && str.includes(' ')) {
    const spaceParts = str.split(/\s+/).filter(Boolean);
    if (spaceParts.length >= 2) {
      str = spaceParts.join('/');
    }
  }

  if (turunanParseCache.has(str)) {
    return turunanParseCache.get(str);
  }
  if (turunanParseCache.size > 5000) {
    turunanParseCache.clear();
  }

  let result = null;

  // 1a. Pola Khusus Compound Rewind: <turunan_slitting>/<turunan_rewind>
  // Contoh: HA03/J101, ha03/j101, HA03/JA01, HA03/J01, HA03/, IB02/J101
  if (str.includes('/')) {
    const slashParts = str.split('/');
    const parentTurunan = slashParts[0].trim().toUpperCase();
    const childRaw = slashParts.slice(1).join('/').trim().toUpperCase();

    if (!childRaw) {
      result = {
        isCompoundRewind: true,
        parentTurunan,
        childTurunan: '',
        prefix: '',
        chartingan: 'A',
        noUrut: 0,
        numDigits: 3,
        hasChildLetter: false
      };
      turunanParseCache.set(str, result);
      return result;
    }

    // A. Format misal JA01 (Prefix operator 'J' + Arm 'A' + Urutan '01')
    const matchChildComplex = childRaw.match(/^([A-Za-z]+?)([A-Za-z])(\d+)$/);
    if (matchChildComplex) {
      result = {
        isCompoundRewind: true,
        parentTurunan,
        childTurunan: childRaw,
        prefix: matchChildComplex[1].toUpperCase(),
        chartingan: matchChildComplex[2].toUpperCase(),
        noUrut: parseInt(matchChildComplex[3], 10),
        numDigits: matchChildComplex[3].length,
        hasChildLetter: true
      };
      turunanParseCache.set(str, result);
      return result;
    }

    // B. Format misal J101 atau J01 (Prefix operator 'J' + Urutan '101')
    const matchChildSimple = childRaw.match(/^([A-Za-z]+)(\d+)$/);
    if (matchChildSimple) {
      result = {
        isCompoundRewind: true,
        parentTurunan,
        childTurunan: childRaw,
        prefix: matchChildSimple[1].toUpperCase(),
        chartingan: 'A',
        noUrut: parseInt(matchChildSimple[2], 10),
        numDigits: matchChildSimple[2].length,
        hasChildLetter: false
      };
      turunanParseCache.set(str, result);
      return result;
    }

    // C. Format angka saja misal 101 atau 01
    const matchChildDigitsOnly = childRaw.match(/^(\d+)$/);
    if (matchChildDigitsOnly) {
      result = {
        isCompoundRewind: true,
        parentTurunan,
        childTurunan: childRaw,
        prefix: 'J',
        chartingan: 'A',
        noUrut: parseInt(matchChildDigitsOnly[1], 10),
        numDigits: matchChildDigitsOnly[1].length,
        hasChildLetter: false
      };
      turunanParseCache.set(str, result);
      return result;
    }

    result = {
      isCompoundRewind: true,
      parentTurunan,
      childTurunan: childRaw,
      prefix: 'J',
      chartingan: 'A',
      noUrut: 1,
      numDigits: 3,
      hasChildLetter: false
    };
    turunanParseCache.set(str, result);
    return result;
  }

  // 0b. Pola Khusus Mesin BLOWN: [A/B][3+ digit angka] (contoh: A001, B003, A012)
  const matchBlownTurunan = str.match(/^([AB])(\d{3,})$/);
  if (matchBlownTurunan) {
    result = {
      isBlown: true,
      prefix: '',
      chartingan: matchBlownTurunan[1].toUpperCase(),
      noUrut: parseInt(matchBlownTurunan[2], 10),
      numDigits: matchBlownTurunan[2].length
    };
    turunanParseCache.set(str, result);
    return result;
  }

  // 1. Pola Khusus Format Turunan Casting: [Chartingan 1 huruf][1-2 digit angka] (contoh: A01, A1, B03, B3, C12, A27)
  const matchCastingTurunan = str.match(/^([A-Za-z])(\d{1,2})$/);
  if (matchCastingTurunan) {
    const chart = matchCastingTurunan[1].toUpperCase();
    const num = parseInt(matchCastingTurunan[2], 10);
    result = {
      isCasting: true,
      chartingan: chart,
      noUrut: num,
      numDigits: 2,
      prefix: ''
    };
    turunanParseCache.set(str, result);
    return result;
  }

  // 1b. Pola Khusus Mesin Casting Continuous (e.g. L04270826B1A27):
  const matchCasting = str.match(/^([A-Za-z]\d{2})(\d{6})([A-Za-z])([1-3])([A-Za-z])(\d{1,2})$/);
  if (matchCasting) {
    const formula = matchCasting[1].toUpperCase();
    const date = matchCasting[2];
    const op = matchCasting[3].toUpperCase();
    const sh = matchCasting[4];
    const chart = matchCasting[5].toUpperCase();
    const num = parseInt(matchCasting[6], 10);
    result = {
      isCasting: true,
      formula,
      date,
      op,
      shift: sh,
      prefix: `${formula}${date}${op}${sh}`,
      chartingan: chart,
      noUrut: num,
      numDigits: 2
    };
    turunanParseCache.set(str, result);
    return result;
  }


  // 2. Pola Standar Slitting/Rewind: Kode Operator/Prefix + 1 Huruf Chartingan + Angka No Urut (contoh: HA01, HB02, GC01, A01, C01)
  const match = str.match(/^([A-Za-z]+?)([A-Za-z])(\d+)$/);
  if (match) {
    result = {
      prefix: match[1].toUpperCase(),
      chartingan: match[2].toUpperCase(),
      noUrut: parseInt(match[3], 10),
      numDigits: match[3].length
    };
    turunanParseCache.set(str, result);
    return result;
  }

  const matchSimple = str.match(/^([A-Za-z]+)(\d+)$/);
  if (matchSimple) {
    const letters = matchSimple[1].toUpperCase();
    const num = parseInt(matchSimple[2], 10);
    const digits = matchSimple[2].length;
    if (letters === 'J' || letters === 'K' || digits >= 3) {
      // Format khusus single rewind (e.g. J101, K101, J01, K02): huruf tersebut adalah kode operator rewind!
      result = { prefix: letters, chartingan: '', noUrut: num, numDigits: digits, isSingleRewind: true };
    } else if (letters.length >= 2) {
      result = {
        prefix: letters.substring(0, letters.length - 1),
        chartingan: letters.substring(letters.length - 1),
        noUrut: num,
        numDigits: digits
      };
    } else if (letters.length === 1) {
      // Format 1 huruf (misal A01, C01, B02, D01): huruf tersebut adalah posisi chartingan
      result = { prefix: '', chartingan: letters, noUrut: num, numDigits: digits };
    } else {
      result = { prefix: letters, chartingan: 'A', noUrut: num, numDigits: digits };
    }
    turunanParseCache.set(str, result);
    return result;
  }

  result = { prefix: 'H', chartingan: 'A', noUrut: 1, numDigits: 2 };
  turunanParseCache.set(str, result);
  return result;
}

function parseBlownSideAndNumber(val = '') {
  const clean = String(val || '').trim().toUpperCase();
  const full = clean.match(/^([AB])(\d{1,4})$/);
  if (full) {
    return { side: full[1], num: parseInt(full[2], 10) };
  }
  if (clean === 'B') return { side: 'B', num: 0 };
  if (clean === 'A') return { side: 'A', num: 0 };
  return { side: 'A', num: 0 };
}

function normalizeBlownDimKey(val) {
  const num = parseFloat(String(val ?? '').trim());
  return Number.isFinite(num) && num > 0 ? String(num) : '';
}

function parseBlownDateMs(dateStr) {
  if (!dateStr) return null;
  const iso = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return Date.UTC(parseInt(iso[1], 10), parseInt(iso[2], 10) - 1, parseInt(iso[3], 10));
  }
  const dt = new Date(dateStr);
  if (!isNaN(dt.getTime())) {
    return Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }
  return null;
}

const BLOWN_REPEAT_RESET_DAYS = 2;
const MS_PER_DAY = 86400000;

function getNextBlownTurunan(prevTurunan = '', spec = {}) {
  const resolvedSpec = (spec && typeof spec === 'object') ? spec : { kode: spec };
  const { side, num } = parseBlownSideAndNumber(prevTurunan);
  const targetKode = String(resolvedSpec.kode ?? form?.kode ?? '').trim().toUpperCase();
  const targetThick = normalizeBlownDimKey(resolvedSpec.thickness ?? form?.thickness);
  const targetWidth = normalizeBlownDimKey(resolvedSpec.width ?? form?.width);
  const targetDateMs = parseBlownDateMs(
    resolvedSpec.tanggal ?? form?.tanggalManual ?? form?.tanggal ?? form?.tanggalShift
  );

  // Jika spek belum lengkap, mulai dari 001 (kecuali user sedang melanjutkan angka manual)
  if (!targetKode || !targetThick || !targetWidth) {
    const nextFallback = num > 0 ? num + 1 : 1;
    return `${side}${String(nextFallback).padStart(3, '0')}`;
  }

  const related = (labelStore.labels || [])
    .filter(l => {
      if (!l.turunan) return false;
      if (!isBlownMachine(l.mesin) && !/^BF\d+-/i.test(l.lot || '')) return false;
      if (String(l.kode || '').trim().toUpperCase() !== targetKode) return false;
      if (normalizeBlownDimKey(l.thickness) !== targetThick) return false;
      if (normalizeBlownDimKey(l.width) !== targetWidth) return false;
      const m = String(l.turunan).trim().toUpperCase().match(/^([AB])(\d{1,4})$/);
      if (!m) return false;
      if (targetDateMs !== null) {
        const lDateMs = parseBlownDateMs(l.tanggal || l.tanggalManual || l.tanggalShift || l.createdAt);
        if (lDateMs !== null && lDateMs > targetDateMs) return false;
      }
      return true;
    })
    .map(l => {
      const m = String(l.turunan).trim().toUpperCase().match(/^([AB])(\d{1,4})$/);
      const lDateMs = parseBlownDateMs(l.tanggal || l.tanggalManual || l.tanggalShift || l.createdAt);
      const createdMs = l.createdAt ? (new Date(l.createdAt).getTime() || 0) : 0;
      const numericId = typeof l.id === 'number' ? l.id : (parseInt(String(l.id || '').replace(/\D/g, ''), 10) || 0);
      return {
        seq: parseInt(m[2], 10),
        dateMs: lDateMs,
        createdMs,
        numericId
      };
    })
    .sort((a, b) => {
      if (a.dateMs !== null && b.dateMs !== null && a.dateMs !== b.dateMs) return a.dateMs - b.dateMs;
      if (a.createdMs !== b.createdMs) return a.createdMs - b.createdMs;
      return a.numericId - b.numericId;
    });

  if (related.length === 0) {
    return `${side}001`;
  }

  const latest = related[related.length - 1];
  // Repeat order setelah jeda >= 2 hari reset ke 001 (sesuai pola Excel)
  if (targetDateMs !== null && latest.dateMs !== null) {
    const gapDays = (targetDateMs - latest.dateMs) / MS_PER_DAY;
    if (gapDays >= BLOWN_REPEAT_RESET_DAYS) {
      return `${side}001`;
    }
  }

  // Ambil max nomor urut pada run aktif terakhir (berhenti di jeda >= 2 hari atau reset manual ke 001)
  let runMax = latest.seq;
  let anchor = latest;
  for (let i = related.length - 2; i >= 0; i--) {
    const curr = related[i];
    if (anchor.dateMs !== null && curr.dateMs !== null) {
      const stepGapDays = (anchor.dateMs - curr.dateMs) / MS_PER_DAY;
      if (stepGapDays >= BLOWN_REPEAT_RESET_DAYS) break;
    }
    if (anchor.seq === 1 && curr.seq > 1) break;
    if (curr.seq > runMax) runMax = curr.seq;
    anchor = curr;
  }

  const baseMax = num > 0 ? Math.max(runMax, num) : runMax;
  return `${side}${String(baseMax + 1).padStart(3, '0')}`;
}

function getNextTurunan(prevTurunan, lot = '', forcePrefix = null, targetMesin = '') {
  const currentMesin = String(targetMesin || form?.mesin || '').toUpperCase();
  if (isBlownMachine(currentMesin)) {
    return getNextBlownTurunan(prevTurunan, {
      kode: form?.kode,
      thickness: form?.thickness,
      width: form?.width,
      tanggal: form?.tanggalManual || form?.tanggal || form?.tanggalShift
    });
  }
  const parsed = parseTurunan(prevTurunan);
  const chartingan = parsed.chartingan || 'A';
  const isCasting = currentMesin === 'CASTING' || parsed.isCasting;
  const prefix = forcePrefix !== null ? forcePrefix : parsed.prefix;

  // Kasus Khusus: Casting Turunan Format [CHARTING][2 DIGIT ANGKA] (contoh: A01 -> A02, B03 -> B04)
  if (isCasting) {
    let maxUrut = parsed.noUrut || 0;
    const baseLot = extractCleanParentLot(lot, prevTurunan) || (lot ? String(lot).trim() : '');

    const relatedLabels = (labelStore.labels || []).filter(l => {
      if (!l.turunan) return false;
      const lMesin = String(l.mesin || '').toUpperCase();
      if (lMesin && !isMachineMatch(lMesin, 'CASTING')) return false;
      if (baseLot) {
        const lBase = extractCleanParentLot(l.lot, l.turunan) || (l.lot ? String(l.lot).trim() : '');
        return lBase.trim().toUpperCase() === baseLot.trim().toUpperCase() || (l.lot && l.lot.toUpperCase().startsWith(baseLot.toUpperCase()));
      }
      return true;
    });

    for (const l of relatedLabels) {
      const p = parseTurunan(l.turunan);
      if (p.chartingan === chartingan) {
        if (p.noUrut > maxUrut) maxUrut = p.noUrut;
      }
    }

    const nextNo = maxUrut > 0 ? maxUrut + 1 : (parsed.noUrut > 0 ? parsed.noUrut + 1 : 1);
    const formatted = String(nextNo).padStart(2, '0');
    return `${chartingan}${formatted}`;
  }

  // Kasus Khusus: Compound Rewind Format (e.g. HA03/J101 -> HA03/J102 atau HA03/K102)
  if (parsed.isCompoundRewind) {
    const parentT = parsed.parentTurunan;
    const opPrefix = forcePrefix !== null ? forcePrefix : (parsed.prefix || 'J');
    let maxUrut = parsed.noUrut || 0;

    const relatedLabels = labelStore.labels.filter(l => {
      if (!l.turunan || !l.turunan.includes('/')) return false;
      if (lot && l.lot && l.lot.trim().toUpperCase() !== lot.trim().toUpperCase()) return false;
      const p = parseTurunan(l.turunan);
      return p.isCompoundRewind && p.parentTurunan === parentT;
    });

    for (const l of relatedLabels) {
      const p = parseTurunan(l.turunan);
      if (p.noUrut > maxUrut) maxUrut = p.noUrut;
    }

    const nextNo = maxUrut > 0 ? maxUrut + 1 : (parsed.noUrut > 0 ? parsed.noUrut + 1 : 101);
    const formattedNum = String(nextNo).padStart(parsed.numDigits || 3, '0');

    if (parsed.hasChildLetter) {
      return `${parentT}/${opPrefix}${parsed.chartingan || 'A'}${formattedNum}`;
    }
    return `${parentT}/${opPrefix}${formattedNum}`;
  }

  // Kasus Khusus: Single Rewind Format (e.g. J101 -> J102, K201 -> K202)
  if (parsed.isSingleRewind || (!parsed.isCompoundRewind && !parsed.isCasting && !parsed.chartingan && parsed.numDigits >= 3)) {
    const opPrefix = forcePrefix !== null ? forcePrefix : (parsed.prefix || 'J');
    let maxUrut = parsed.noUrut || 0;
    const relatedLabels = labelStore.labels.filter(l => {
      if (!l.turunan) return false;
      if (lot && l.lot && l.lot.trim().toUpperCase() !== lot.trim().toUpperCase()) return false;
      const p = parseTurunan(l.turunan);
      return !p.isCompoundRewind && (p.prefix === opPrefix || p.prefix === parsed.prefix);
    });
    for (const l of relatedLabels) {
      const p = parseTurunan(l.turunan);
      if (p.noUrut > maxUrut) maxUrut = p.noUrut;
    }
    const nextNo = maxUrut > 0 ? maxUrut + 1 : (parsed.noUrut > 0 ? parsed.noUrut + 1 : 101);
    return `${opPrefix}${String(nextNo).padStart(parsed.numDigits || 3, '0')}`;
  }

  const isCustomUrut = parsed.noUrut >= 8000;

  // Filter labels matching the same lot (or all labels if lot is empty)
  const relatedLabels = labelStore.labels.filter(l => {
    if (lot && l.lot) return l.lot.trim().toUpperCase() === lot.trim().toUpperCase();
    return true;
  });

  if (isCustomUrut) {
    // Range 8000-8999 or 9000-9999
    const rangeMin = Math.floor(parsed.noUrut / 1000) * 1000;
    const rangeMax = rangeMin + 999;
    let maxCustom = parsed.noUrut;
    for (const l of relatedLabels) {
      const p = parseTurunan(l.turunan);
      if ((!prefix || p.prefix === prefix) && p.chartingan === chartingan && p.noUrut >= rangeMin && p.noUrut <= rangeMax) {
        if (p.noUrut > maxCustom) maxCustom = p.noUrut;
      }
    }
    const formatted = String(maxCustom + 1).padStart(parsed.numDigits || 2, '0');
    return `${prefix}${chartingan}${formatted}`;
  }

  // Regular turunan (< 8000)
  let maxUrut = 0;
  for (const l of relatedLabels) {
    const p = parseTurunan(l.turunan);
    if (p.chartingan === chartingan && p.noUrut > 0 && p.noUrut < 8000) {
      if (p.noUrut > maxUrut) maxUrut = p.noUrut;
    }
  }

  // Gunakan noUrut tertinggi di chartingan ini, atau nomor sebelumnya jika lebih tinggi
  const effectivePrevNo = parsed.noUrut || 0;
  const baseNoUrut = Math.max(maxUrut, effectivePrevNo);
  const nextNoUrut = baseNoUrut > 0 ? baseNoUrut + 1 : 1;
  const formattedNum = String(nextNoUrut).padStart(parsed.numDigits || 2, '0');
  return `${prefix}${chartingan}${formattedNum}`;
}

function getSmartNextRewindTurunan({ lot = '', parentTurunan = '', shift = '1', kodeOperator = 'J' } = {}) {
  const cleanParentT = (parentTurunan || '').trim().toUpperCase();
  const cleanLot = (lot || '').trim().toUpperCase();
  const op = (kodeOperator || 'J').trim().toUpperCase();

  // Ambil angka shift (misal '1', '2', '3', 'LS1' -> '1', 'LS2' -> '2')
  let shiftDigit = '1';
  const shiftStr = String(shift || '1').trim();
  if (shiftStr.includes('3')) shiftDigit = '3';
  else if (shiftStr.includes('2')) shiftDigit = '2';
  else shiftDigit = '1';

  const shiftBase = parseInt(shiftDigit, 10) * 100;

  // Filter label mesin REWIND yang valid (abaikan reject / hold)
  const rewindLabels = (labelStore.labels || []).filter(l => {
    if (!isMachineMatch(l.mesin, 'REWIND')) return false;
    if (l.status === 'HOLD' || l.status === 'REJECT' || l.subKode === '0000' || l.subKode === 'REJECT') return false;
    return true;
  });

  let maxSeq = 0;

  if (cleanParentT) {
    // Skenario roll turunan slitting parent sudah ada (misal 'IB02')
    for (const l of rewindLabels) {
      if (!l.turunan) continue;
      const p = parseTurunan(l.turunan);
      if (p.isCompoundRewind && p.parentTurunan === cleanParentT) {
        const num = p.noUrut || 0;
        if (num >= shiftBase && num < shiftBase + 100) {
          const seq = num - shiftBase;
          if (seq > maxSeq) maxSeq = seq;
        } else if (num > 0 && num < 100) {
          if (num > maxSeq) maxSeq = num;
        }
      }
    }
  } else if (cleanLot) {
    // Skenario ada lot tapi tidak ada parent turunan
    for (const l of rewindLabels) {
      if (!l.turunan) continue;
      const lLot = (l.lot || '').trim().toUpperCase();
      if (lLot === cleanLot) {
        const p = parseTurunan(l.turunan);
        const num = p.noUrut || 0;
        if (num >= shiftBase && num < shiftBase + 100) {
          const seq = num - shiftBase;
          if (seq > maxSeq) maxSeq = seq;
        } else if (num > 0 && num < 100) {
          if (num > maxSeq) maxSeq = num;
        }
      }
    }
  } else {
    // Skenario ketik manual murni tanpa lot (awal buka form)
    for (const l of rewindLabels) {
      if (!l.turunan) continue;
      const p = parseTurunan(l.turunan);
      if (p.prefix === op) {
        const num = p.noUrut || 0;
        if (num >= shiftBase && num < shiftBase + 100) {
          const seq = num - shiftBase;
          if (seq > maxSeq) maxSeq = seq;
        } else if (num > 0 && num < 100) {
          if (num > maxSeq) maxSeq = num;
        }
      }
    }
  }

  const nextSeq = maxSeq > 0 ? maxSeq + 1 : 1;
  const fullNum = shiftBase + nextSeq;
  const rewindChild = `${op}${fullNum}`;

  if (cleanParentT) {
    return `${cleanParentT}/${rewindChild}`;
  }
  return rewindChild;
}

function getSmartNextSubKode(item = null, mesinOverride = '', kodePackOverride = '') {
  const targetMesin = (mesinOverride || item?.mesin || form?.mesin || '').trim().toUpperCase();
  const targetKodePack = (kodePackOverride || item?.kodePack || form?.kodePack || '').trim().toUpperCase();
  const rawCurrent = item ? parseInt(item.subKodeNumeric || item.subKode || '0', 10) : 0;
  const isCustomCode = !isNaN(rawCurrent) && rawCurrent >= 5000 && rawCurrent <= 9999;

  // Filter SELURUH label berdasarkan Mesin dan/atau Kode Pack yang sama (Unik keseluruhan per mesin, bukan per lot)
  const relatedLabels = (labelStore.labels || []).filter(l => {
    if (l.status === 'HOLD' || l.status === 'REJECT' || l.subKode === '0000' || l.subKode === 'REJECT') return false;
    const lKodePack = (l.kodePack || '').trim().toUpperCase();
    const lMesin = (l.mesin || '').trim().toUpperCase();
    const mesinMatches = !targetMesin || isMachineMatch(lMesin, targetMesin);
    const kodePackMatches = !targetKodePack || lKodePack === targetKodePack;
    return mesinMatches && kodePackMatches;
  });

  if (isCustomCode) {
    // Custom 5xxx s/d 9xxx bracket: increment within its own thousands bracket
    const rangeMin = Math.floor(rawCurrent / 1000) * 1000;
    const rangeMax = rangeMin + 999;
    let maxCustom = rawCurrent;
    for (const l of relatedLabels) {
      const num = parseInt(l.subKodeNumeric || l.subKode || '0', 10);
      if (!isNaN(num) && num >= rangeMin && num <= rangeMax) {
        if (num > maxCustom) maxCustom = num;
      }
    }
    return maxCustom + 1;
  }

  // Regular packs (< 5000, e.g. 1..4999): EXCLUDE ALL 5xxx to 9xxx codes!
  let maxRegular = 0;
  for (const l of relatedLabels) {
    const num = parseInt(l.subKodeNumeric || l.subKode || '0', 10);
    if (!isNaN(num) && num > 0 && num < 5000) {
      if (num > maxRegular) maxRegular = num;
    }
  }

  return maxRegular > 0 ? maxRegular + 1 : (!isNaN(rawCurrent) && rawCurrent > 0 ? rawCurrent + 1 : 1);
}

const applyChartinganToForm = (letter) => {
  const parsed = parseTurunan(form.turunan);
  if (isBlownMachine(form.mesin)) {
    const formattedNum = String(parsed.noUrut || 1).padStart(3, '0');
    form.turunan = `${letter.toUpperCase()}${formattedNum}`;
    return;
  }
  const formattedNum = String(parsed.noUrut || 1).padStart(2, '0');
  if (parsed.isCasting || form.mesin === 'CASTING') {
    form.turunan = `${letter.toUpperCase()}${formattedNum}`;
  } else if (parsed.isCompoundRewind) {
    form.turunan = `${parsed.parentTurunan}/${parsed.prefix || 'J'}${letter.toUpperCase()}${formattedNum}`;
  } else {
    form.turunan = `${parsed.prefix}${letter.toUpperCase()}${formattedNum}`;
  }
};

const advanceFormTurunan = () => {
  form.turunan = getNextTurunan(form.turunan, form.lot, null, form.mesin);
};

// Menambah (+1) atau mengurangi (-1) nomor urut turunan sesuai karakteristik mesin
const stepFormTurunan = (delta) => {
  if (!form.turunan) {
    if (isBlownMachine(form.mesin)) {
      form.turunan = 'A001';
    } else if (form.mesin === 'CASTING') {
      form.turunan = 'A01';
    } else if (form.mesin === 'REWIND') {
      const op = form.kodeOperator || 'J';
      form.turunan = `${op}101`;
    } else {
      const op = form.kodeOperator || 'H';
      form.turunan = `${op}A01`;
    }
    return;
  }

  const parsed = parseTurunan(form.turunan);
  const currentNum = parsed.noUrut || 1;
  const newNum = Math.max(1, currentNum + delta);
  if (isBlownMachine(form.mesin)) {
    const side = parsed.chartingan === 'B' ? 'B' : 'A';
    form.turunan = `${side}${String(newNum).padStart(3, '0')}`;
    return;
  }
  const numDigits = (parsed.isCasting || form.mesin === 'CASTING') ? 2 : (parsed.numDigits || 2);
  const formattedNum = String(newNum).padStart(numDigits, '0');

  // 1. Kasus Compound Rewind (contoh: HA03/J101 -> HA03/J102 atau HA03/J100)
  if (parsed.isCompoundRewind) {
    const parentT = parsed.parentTurunan || '';
    const opPrefix = parsed.prefix || form.kodeOperator || 'J';
    if (parsed.hasChildLetter) {
      form.turunan = `${parentT}/${opPrefix}${parsed.chartingan || 'A'}${formattedNum}`;
    } else {
      form.turunan = `${parentT}/${opPrefix}${formattedNum}`;
    }
    return;
  }

  // 2. Kasus Single Rewind (contoh: J101, K201)
  if (parsed.isSingleRewind || (form.mesin === 'REWIND' && !parsed.chartingan)) {
    const opPrefix = parsed.prefix || form.kodeOperator || 'J';
    form.turunan = `${opPrefix}${formattedNum}`;
    return;
  }

  // 3. Kasus Mesin Casting (contoh: A01 -> A02 / B03 -> B04)
  if (parsed.isCasting || form.mesin === 'CASTING') {
    const chart = parsed.chartingan || 'A';
    form.turunan = `${chart}${formattedNum}`;
    return;
  }

  // 4. Kasus Standar Mesin Slitting / SML / Metalize (contoh: HA01 -> HA02 / HA01)
  const prefix = parsed.prefix || '';
  const chartingan = parsed.chartingan || 'A';
  form.turunan = `${prefix}${chartingan}${formattedNum}`;
};

const onTurunanInput = () => {
  if (form.turunan) {
    form.turunan = form.turunan.toUpperCase();
  }
};

const onTurunanBlur = () => {
  if (form.turunan) {
    form.turunan = normalizeTurunan(form.turunan);
  }
};

// ── OPERATOR LOOKUP & TRACKING ────────────────────────────────────────────────
const detectedPrefix = computed(() => {
  const p = parseTurunan(form.turunan);
  if (p.isCasting) return p.op || '';
  return p.prefix || '';
});

// Helper normalisasi grup dan pencocokan mesin yang fleksibel
const cleanGroupStr = (val) => String(val || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^GR(O)?UP/, '').trim();

const isMachineMatch = (opMesin, targetMesin) => {
  if (!opMesin || !targetMesin) return false;
  const o = String(opMesin).trim().toUpperCase();
  const t = String(targetMesin).trim().toUpperCase();
  if (o === t) return true;
  if (o.includes(t) || t.includes(o)) return true;
  const normO = o.replace(/[^A-Z]/g, '');
  const normT = t.replace(/[^A-Z]/g, '');
  if (normO && normT && (normO.includes(normT) || normT.includes(normO))) return true;
  return false;
};

const detectedOperator = computed(() => {
  const targetDate = form.tanggalShift || form.tanggal || new Date().toISOString().slice(0, 10);
  const isHistorical = isEditing.value;
  // Jika tambah baru atau duplikasi, hanya gunakan operator yang aktif!
  const baseList = isHistorical 
    ? (configStore.operatorList || [])
    : (configStore.activeOperators || []).filter(o => o.active !== false);

  // Isolasi ketat: batasi candidateList hanya pada operator yang sesuai mesin form saat ini jika mesin terisi
  const candidateList = form.mesin
    ? baseList.filter(o => isMachineMatch(o.mesin, form.mesin))
    : baseList;

  if (form.operator) {
    const opClean = form.operator.trim().toUpperCase();
    const byName = candidateList.find(o => o.nama && o.nama.trim().toUpperCase() === opClean);
    if (byName) return byName;
  }
  if (form.kodeOperator) {
    const codeClean = form.kodeOperator.trim().toUpperCase();
    if (typeof configStore.getOperatorByDate === 'function') {
      const byDate = configStore.getOperatorByDate(codeClean, form.mesin, targetDate);
      if (byDate && (isHistorical || byDate.active !== false) && (!form.mesin || isMachineMatch(byDate.mesin, form.mesin))) return byDate;
    }
    const byCode = candidateList.find(o => o.kodeOperator && o.kodeOperator.trim().toUpperCase() === codeClean);
    if (byCode) return byCode;
  }
  if (!detectedPrefix.value) return null;
  if (typeof configStore.getOperatorByDate === 'function') {
    const byDate = configStore.getOperatorByDate(detectedPrefix.value, form.mesin, targetDate);
    if (byDate && (isHistorical || byDate.active !== false) && (!form.mesin || isMachineMatch(byDate.mesin, form.mesin))) return byDate;
  }
  return candidateList.find(o => o.kodeOperator === detectedPrefix.value) || null;
});

// Daftar operator khusus untuk mesin yang sedang dipilih di form (HANYA OPERATOR YANG AKTIF MENJABAT PADA MESIN INI)
const machineOperators = computed(() => {
  const list = (configStore.activeOperators || []).filter(o => o.active !== false);
  let matched = [];
  if (form.mesin) {
    matched = list.filter(o => isMachineMatch(o.mesin, form.mesin));
  } else {
    matched = list;
  }
  // Khusus jika sedang edit record lama dan operator pada label lama sudah non-aktif/demisioner,
  // sertakan operator tersebut agar tidak hilang saat meninjau/mengedit atribut lain pada record lama
  if (isEditing.value && detectedOperator.value && !matched.some(o => o.id === detectedOperator.value.id)) {
    matched = [...matched, detectedOperator.value];
  }
  return [...matched].sort((a, b) => (a.kodeOperator || '').localeCompare(b.kodeOperator || ''));
});

const selectedOperatorId = computed(() => {
  if (detectedOperator.value && detectedOperator.value.id) {
    const existsInMachine = machineOperators.value.some(o => String(o.id) === String(detectedOperator.value.id));
    if (existsInMachine) return detectedOperator.value.id;
  }
  if (form.operator) {
    const opClean = form.operator.trim().toUpperCase();
    const op = machineOperators.value.find(o => o.nama && o.nama.trim().toUpperCase() === opClean);
    if (op) return op.id;
  }
  return '';
});

const handleOperatorSelect = (opId) => {
  const op = machineOperators.value.find(o => String(o.id) === String(opId))
    || (configStore.activeOperators || []).find(o => String(o.id) === String(opId));
  if (!op) return;
  form.operator = op.nama;
  form.kodeOperator = op.kodeOperator;
  if (isBlownMachine(form.mesin)) {
    if (!form.lot || /^BF\d+-\d{6}-[A-Z0-9]*$/i.test(form.lot.trim())) {
      form.lot = buildBlownLotPrefix();
    }
    updateAutoFields();
    return;
  }
  // Ganti kode operator pada prefix turunan
  if (form.turunan) {
    const parsed = parseTurunan(form.turunan);
    const formattedNum = String(parsed.noUrut || 1).padStart(parsed.numDigits || 2, '0');
    if (parsed.isCompoundRewind) {
      const childPart = parsed.hasChildLetter ? `${op.kodeOperator}${parsed.chartingan || 'A'}${formattedNum}` : `${op.kodeOperator}${formattedNum}`;
      form.turunan = `${parsed.parentTurunan}/${childPart}`;
    } else if (form.mesin === 'REWIND') {
      form.turunan = `${op.kodeOperator}${formattedNum}`;
    } else {
      form.turunan = `${op.kodeOperator}${parsed.chartingan || 'A'}${formattedNum}`;
    }
  } else {
    if (form.mesin === 'REWIND') {
      form.turunan = `${op.kodeOperator}101`;
    } else {
      form.turunan = `${op.kodeOperator}A01`;
    }
  }
  updateAutoFields();
};
const onSelectOperator = handleOperatorSelect;

// Sinkronisasi otomatis form.operator saat mengetik form.turunan pada mode input baru / duplicate
watch(() => form.turunan, () => {
  if (isBlownMachine(form.mesin)) return;
  if (!isEditing.value || !form.operator) {
    if (detectedOperator.value) {
      form.operator = detectedOperator.value.nama;
      form.kodeOperator = detectedOperator.value.kodeOperator;
    }
  }
});

// Mendapatkan operator aktif untuk mesin tertentu dari jadwal shift / roster handover (100% OPERATOR AKTIF & KHUSUS MESIN TERSEBUT)
const getActiveShiftOperator = (machineName) => {
  const m = (machineName || form.mesin || 'SLITTING').toUpperCase();
  const shift = scheduleStore.getCurrentShiftInfo(null, m);
  const currentGroup = cleanGroupStr(shift?.group);

  // Wajib HANYA operator yang aktif menjabat hari ini
  const activeOps = (configStore.activeOperators || []).filter(o => o.active !== false);

  // ISOLASI KETAT: Hanya operator yang terdaftar di mesin target! DILARANG fallback ke operator mesin lain!
  const machineOps = activeOps.filter(o => isMachineMatch(o.mesin, m));
  if (machineOps.length === 0) return null;

  // 1. Roster konfirmasi handover (HANYA valid jika tanggal dan shift COCOK PERSIS dengan shift aktif saat ini)
  if (scheduleStore.confirmedRoster && scheduleStore.confirmedRosterDate && scheduleStore.confirmedRosterShift) {
    const isCurrent = scheduleStore.confirmedRosterDate === shift.date
      && String(scheduleStore.confirmedRosterShift) === String(shift.shiftCode);
    if (isCurrent) {
      for (const [key, r] of Object.entries(scheduleStore.confirmedRoster)) {
        if (r && r.operator && isMachineMatch(key, m)) {
          const op = machineOps.find(o => o.nama && o.nama.toUpperCase() === r.operator.toUpperCase());
          if (op) return op;
        }
      }
    }
  }

  // 2. Kasus Khusus Mesin REWIND (Shift 1: Dzaki [J/Grup A], Shift 2: Davva [K/Grup B])
  if (m === 'REWIND') {
    if (String(shift.shiftCode) === '2') {
      const opShift2 = machineOps.find(o => cleanGroupStr(o.kodeGrup) === 'B' || o.kodeOperator === 'K' || (o.nama && o.nama.toUpperCase() === 'DAVVA'));
      if (opShift2) return opShift2;
    } else {
      const opShift1 = machineOps.find(o => cleanGroupStr(o.kodeGrup) === 'A' || o.kodeOperator === 'J' || (o.nama && o.nama.toUpperCase() === 'DZAKI'));
      if (opShift1) return opShift1;
    }
    return machineOps[0] || null;
  }

  // 3. Cari dari master operator mesin tersebut yang cocok GRUP shift saat ini
  if (currentGroup) {
    const matchedByGroupAndMachine = machineOps.find(o => cleanGroupStr(o.kodeGrup) === currentGroup);
    if (matchedByGroupAndMachine) return matchedByGroupAndMachine;
  }

  // 4. Roster terjadwal shift saat ini dari scheduleStore (khusus mesin target)
  try {
    const scheduled = scheduleStore.getScheduledOperators(shift.date, shift.shiftCode, shift.group);
    if (scheduled && scheduled.roster) {
      for (const [key, rOp] of Object.entries(scheduled.roster)) {
        if (rOp && isMachineMatch(key, m)) {
          const validActive = machineOps.find(o => o.nama && rOp.nama && o.nama.toUpperCase() === rOp.nama.toUpperCase());
          if (validActive) return validActive;
        }
      }
    }
  } catch (e) {
    console.warn('Error getScheduledOperators:', e);
  }

  // 5. Fallback real database: Operator aktif pertama dari mesin target
  return machineOps[0] || null;
};

// Sinkronisasi otomatis template No. Lot & reset turunan per formula khusus Mesin BLOWN
watch(() => [form.shift, form.tanggal, form.tanggalManual], () => {
  if (!isEditing.value && isBlownMachine(form.mesin)) {
    if (!form.lot || /^BF\d+-\d{6}-[A-Z0-9]*$/i.test(String(form.lot).trim())) {
      form.lot = buildBlownLotPrefix();
    }
  }
});

watch(() => [form.kode, form.thickness, form.width], (newVals, oldVals) => {
  if (isEditing.value || isDuplicating.value || !isBlownMachine(form.mesin)) return;
  const changed = newVals.some((v, idx) => String(v ?? '') !== String(oldVals?.[idx] ?? ''));
  if (!changed) return;
  const { side } = parseBlownSideAndNumber(form.turunan);
  form.turunan = getNextBlownTurunan(side, {
    kode: form.kode,
    thickness: form.thickness,
    width: form.width,
    tanggal: form.tanggalManual || form.tanggal || form.tanggalShift
  });
});

// Saat operator mengubah pilihan mesin di form modal, sesuaikan operator & turunan ke operator aktif shift mesin tersebut
watch(() => form.mesin, (newMesin, oldMesin) => {
  if (isDuplicating.value) return;
  if (newMesin && newMesin !== oldMesin) {
    updateAutoFields();
    if (newMesin === 'REWIND') {
      lotSearchSource.value = 'DATA_ROLL';
    } else {
      lotSearchSource.value = 'WIP';
    }
    if (!isEditing.value) {
      if (isBlownMachine(newMesin)) {
        // Khusus BLOWN: nonaktifkan auto-shift & auto-operator; user pilih sendiri
        form.shift = '';
        form.operator = '';
        form.kodeOperator = '';
        form.lot = buildBlownLotPrefix();
        form.turunan = getNextBlownTurunan('', {
          kode: form.kode,
          thickness: form.thickness,
          width: form.width,
          tanggal: form.tanggalManual || form.tanggal || form.tanggalShift
        });
      } else {
        const activeOp = getActiveShiftOperator(newMesin);
        if (activeOp) {
          form.operator = activeOp.nama;
          form.kodeOperator = activeOp.kodeOperator;
        } else {
          form.operator = '';
          form.kodeOperator = '';
        }
        const opPrefix = form.kodeOperator || (newMesin === 'REWIND' ? 'J' : 'H');
        if (newMesin === 'CASTING') {
          form.turunan = 'A01';
        } else if (newMesin === 'REWIND') {
          const shiftDigit = (String(form.shift).includes('2')) ? '2' : '1';
          form.turunan = `${opPrefix}${shiftDigit}01`;
        } else {
          form.turunan = `${opPrefix}A01`;
        }
      }
      // Otomatis terisi urutan kodePack mesin baru
      const nextSubNum = getSmartNextSubKode(null, newMesin, form.kodePack);
      form.subKodeType = 'numeric';
      form.subKodeNumeric = String(nextSubNum);
      form.subKode = String(nextSubNum).padStart(4, '0');
      form.status = 'PASS';
    }
  }
});

const resetFormToDefaults = () => {
  form.id = null;
  form.uniqId = '';
  form.supplier = 'INHOUSE';
  form.spk = '';
  form.tanggal = '';
  form.tanggalManual = '';
  form.tanggalShift = '';
  form.shift = '';
  form.mesin = 'SLITTING';
  form.jenis = '';
  form.alias = '';
  form.jenisKey = '';
  form.type = 'TRANSPARENT';
  form.thickness = '';
  form.width = '';
  form.length = '';
  form.meter = '';
  form.joint = '0';
  form.netto = '';
  form.diameterCore = 6;
  form.paperCore = '';
  form.kodePack = '';
  form.subKodeType = 'numeric';
  form.subKodeNumeric = '';
  form.subKode = '0000';
  form.status = 'PASS';
  form.treatment = 'INSIDE';
  form.od = '';
  form.lot = '';
  form.turunan = '';
  form.operator = '';
  form.kodeOperator = '';
  form.kode = '';
  form.keterangan = '';
  form.jenisPrint = 'FINISH GOODS';
  form.parentWidth = '';
  form.parentMeter = '';
  form.parentTrim = '';
  form.parentBeratAktual = '';
  delete form.isDataRoll;
  delete form.originalRollId;
  form.isDataRoll = false;
  form.originalRollId = null;
  duplicatedFromHold.value = false;
  showHoldKeteranganAlert.value = false;
};

// ── KONDISI & VALIDASI JOINT (MAKSIMAL 5 JOIN) ──────────────────────────────
const isJointExceeding = computed(() => {
  if (!form.joint) return false;
  const match = String(form.joint).match(/\d+/);
  return match ? parseInt(match[0], 10) > 5 : false;
});

const isJointLikelyMeter = computed(() => {
  if (!form.joint) return false;
  const match = String(form.joint).match(/\d+/);
  if (!match) return false;
  const num = parseInt(match[0], 10);
  return num >= 20; // Angka >= 20 hampir pasti meteran bukan jumlah sambungan
});

const swapJointToMeter = () => {
  const currentJoint = String(form.joint || '').trim();
  form.meter = currentJoint;
  form.joint = '1';
};

const onJointInput = () => {
  if (!form.joint) return;
  const raw = String(form.joint).trim();
  // Tangani angka murni antara 6 s/d 19 langsung batasi ke 5 (misal ketik 6x -> 5x)
  const match = raw.match(/^\s*(\d+)\s*([xX]?)\s*$/);
  if (match) {
    const num = parseInt(match[1], 10);
    const suffix = match[2] || '';
    if (num > 5 && num < 20) {
      form.joint = `5${suffix}`;
    }
  }
};

const onJointBlur = () => {
  if (!form.joint) return;
  const raw = String(form.joint).trim();
  const match = raw.match(/\d+/);
  if (match) {
    const num = parseInt(match[0], 10);
    if (num >= 20 && (!form.meter || form.meter.trim() === '')) {
      form.meter = raw;
      form.joint = '1';
    } else if (num > 5 && num < 20) {
      form.joint = raw.toLowerCase().includes('x') ? '5X' : '5';
    }
  }
};

const openModal = async (item = -1) => {
  clearPreviousInfo();
  resetFormToDefaults();
  selectedWipRoll.value = null;
  showWipModal.value = false;
  userDismissedWipModal.value = false;
  wipSearchQuery.value = '';
  wipFilterJenis.value = '';
  wipFilterLokasi.value = '';

  // Pastikan master data operator dan jadwal telah termuat sebelum mengisi form
  if (!configStore.operatorList || configStore.operatorList.length === 0) {
    await configStore.loadAll().catch(() => {});
  }
  if (!scheduleStore.confirmedRosterDate) {
    await scheduleStore.loadConfirmedRoster().catch(() => {});
  }

  if (item && (item.id || item.uniqId)) {
    // EDIT MODE: Deep copy clean object, pertahankan tanggal dan metadata historis!
    isEditing.value = true;
    const cloned = JSON.parse(JSON.stringify(item));
    Object.assign(form, cloned);
    if (form.mesin === 'REWIND') {
      lotSearchSource.value = 'DATA_ROLL';
    } else {
      lotSearchSource.value = 'WIP';
    }
    form.id = item.id;
    form.tanggal = item.tanggalFormatted || item.tanggal || form.tanggal;
    form.tanggalShift = item.tanggalShift || form.tanggal;
    form.tanggalManual = item.tanggalManual || (item.tanggal && item.tanggalShift && item.tanggal !== item.tanggalShift ? item.tanggal : '');
    if (form.tanggalManual) {
      form.tanggal = form.tanggalManual;
    }
    form.shift = item.shift || scheduleStore.getCurrentShiftInfo(null, item.mesin || form.mesin).shiftCode;
    form.diameterCore = Number(item.diameterCore) || (parseFloat(item.paperCore) < 4.5 && parseFloat(item.paperCore) > 0 ? 3 : 6);
    form.treatment = item.treatment || 'INSIDE';
    form.operator = item.operator || getOperatorFromTurunan(item.turunan, item.mesin) || '';
    form.kodeOperator = item.kodeOperator || (item.turunan ? parseTurunan(item.turunan).prefix : '') || '';
    form.meter = item.meter !== undefined && item.meter !== null && String(item.meter) !== String(item.length) ? String(item.meter) : '';
    form.joint = item.joint !== undefined && item.joint !== null ? String(item.joint) : '0';

    const itemStatus = String(item.status || item.qualityStatus || '').toUpperCase();
    if (itemStatus === 'REJECT' || item.subKode === 'REJECT') {
      form.subKodeType = 'reject';
      form.status = 'REJECT';
      form.subKode = 'REJECT';
      form.subKodeNumeric = '';
    } else if (itemStatus === 'HOLD' || item.subKode === '0000') {
      form.subKodeType = 'hold';
      form.status = 'HOLD';
      form.subKode = '0000';
      form.subKodeNumeric = '';
    } else {
      form.subKodeType = 'numeric';
      form.status = 'PASS';
      form.subKodeNumeric = item.subKode && !['0000', 'REJECT'].includes(item.subKode) ? parseInt(item.subKode, 10).toString() : '';
      const raw = String(form.subKodeNumeric || '').replace(/[^0-9]/g, '');
      form.subKode = raw ? raw.padStart(4, '0') : '0000';
    }
  } else {
    // TAMBAH DATA (NEW RECORD): Clean standard state
    isEditing.value = false;
    // Otomatis pilih mesin sesuai sheet mesin yang sedang aktif (default: SLITTING jika ALL)
    const activeSheetMesin = (labelStore.filterMesin && labelStore.filterMesin !== 'ALL')
      ? labelStore.filterMesin
      : 'SLITTING';
    form.mesin = activeSheetMesin;
    const currentShift = scheduleStore.getCurrentShiftInfo(null, form.mesin);
    form.tanggalShift = currentShift.date;
    form.tanggal = currentShift.date;
    if (isBlownMachine(form.mesin)) {
      // Khusus BLOWN: nonaktifkan auto-shift & auto-operator
      form.shift = '';
      form.operator = '';
      form.kodeOperator = '';
      form.lot = buildBlownLotPrefix(currentShift.date);
      form.turunan = getNextBlownTurunan('', {
        kode: form.kode,
        thickness: form.thickness,
        width: form.width,
        tanggal: currentShift.date
      });
      lotSearchSource.value = 'WIP';
    } else {
      form.shift = currentShift.shiftCode;
      // Ambil default operator aktif shift untuk mesin ini (100% dari database real)
      const activeOp = getActiveShiftOperator(form.mesin);
      if (activeOp) {
        form.operator = activeOp.nama;
        form.kodeOperator = activeOp.kodeOperator || '';
      } else {
        form.operator = '';
        form.kodeOperator = '';
      }
      const opPrefix = form.kodeOperator || (form.mesin === 'REWIND' ? 'J' : 'H');
      if (form.mesin === 'CASTING') {
        form.turunan = 'A01';
        lotSearchSource.value = 'WIP';
      } else if (form.mesin === 'REWIND') {
        const shiftDigit = (String(form.shift).includes('2')) ? '2' : '1';
        form.turunan = `${opPrefix}${shiftDigit}01`;
        lotSearchSource.value = 'DATA_ROLL';
      } else {
        form.turunan = `${opPrefix}A01`;
        lotSearchSource.value = 'WIP';
      }
    }
    updateAutoFields();
    // Otomatis terisi urutan kodePack masing-masing mesin
    const nextSubNum = getSmartNextSubKode(null, form.mesin, form.kodePack);
    form.subKodeType = 'numeric';
    form.subKodeNumeric = String(nextSubNum);
    form.subKode = String(nextSubNum).padStart(4, '0');
    form.status = 'PASS';
    previousInfo.initialSuggestedTurunan = form.turunan;
    previousInfo.initialSuggestedSubKode = form.subKodeNumeric;
  }
  if (!dataRollStore.rolls || dataRollStore.rolls.length === 0) {
    dataRollStore.loadRolls().catch(console.error);
  }
  if (!wipStore.wipRolls || wipStore.wipRolls.length === 0) {
    wipStore.loadWipRolls().catch(console.error);
  }
  showModal.value = true;
};

const clearHoldKeteranganNow = () => {
  form.keterangan = '';
  showHoldKeteranganAlert.value = false;
};

const dismissHoldKeteranganAlert = () => {
  showHoldKeteranganAlert.value = false;
};

const closeModal = () => {
  showModal.value = false;
  showWipModal.value = false;
  userDismissedWipModal.value = false;
  selectedWipRoll.value = null;
  duplicatedFromHold.value = false;
  showHoldKeteranganAlert.value = false;
  clearPreviousInfo();
};

  // State dialog peringatan Nomor Kode Pack Lompat atau Double
  const showKodePackSkipModal = ref(false);
  const skipModalCountdown = ref(10);
  const skipReason = ref('');
  const skipReasonError = ref('');
  let skipModalTimer = null;

  const skipModalData = reactive({
    isDuplicate: false,
    inputKodePack: '',
    expectedKodePack: '',
    inputSubNum: '',
    expectedSubNum: '',
    maxRegular: '',
    lastRecordedKodePack: '',
    skippedCount: 0,
    skippedRange: ''
  });

  const playWarningAudioBeep = () => {
    try {
      if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      }
    } catch (e) {
      // Audio autoplay policy guard
    }
  };

  const startSkipModalCountdown = () => {
    if (skipModalTimer) clearInterval(skipModalTimer);
    skipModalCountdown.value = 10;
    skipReason.value = '';
    skipReasonError.value = '';
    skipModalTimer = setInterval(() => {
      if (skipModalCountdown.value > 0) {
        skipModalCountdown.value--;
      } else {
        clearInterval(skipModalTimer);
        skipModalTimer = null;
      }
    }, 1000);
  };

  const closeSkipModal = () => {
    if (skipModalTimer) {
      clearInterval(skipModalTimer);
      skipModalTimer = null;
    }
    showKodePackSkipModal.value = false;
    skipReasonError.value = '';
  };

  const triggerSubKodeWarning = (validation) => {
    if (!validation) return false;
    if (validation.isDuplicate || validation.isSkipped) {
      skipModalData.isDuplicate = !!validation.isDuplicate;
      skipModalData.inputKodePack = validation.inputKodePack;
      skipModalData.expectedKodePack = validation.expectedKodePack;
      skipModalData.inputSubNum = validation.inputSubNum;
      skipModalData.expectedSubNum = validation.expectedSubNum;
      skipModalData.maxRegular = validation.maxRegular;
      skipModalData.lastRecordedKodePack = validation.lastRecordedKodePack;
      skipModalData.skippedCount = validation.skippedCount || 0;
      skipModalData.skippedRange = validation.skippedRange || '';
      showKodePackSkipModal.value = true;
      startSkipModalCountdown();
      playWarningAudioBeep();
      return true;
    }
    return false;
  };

  const onSubKodeBlur = () => {
    if (form.subKodeType === 'numeric' && form.subKodeNumeric) {
      triggerSubKodeWarning(subKodeValidation.value);
    }
  };

  const confirmUseSkippedKodePack = () => {
    if (skipModalCountdown.value > 0) return;
    if (!skipReason.value || skipReason.value.trim().length < 5) {
      skipReasonError.value = 'Wajib pilih atau tuliskan alasan valid mengapa nomor ini melompat (min. 5 karakter)!';
      return;
    }

    // Rekam alasan lompat ke field keterangan agar tercatat di laporan audit
    const reasonText = `[ALASAN NOMOR ${skipModalData.isDuplicate ? 'DOUBLE' : 'LOMPAT'} ${skipModalData.inputKodePack}]: ${skipReason.value.trim()}`;
    if (form.keterangan) {
      if (!form.keterangan.includes(skipModalData.inputKodePack)) {
        form.keterangan = `${form.keterangan}; ${reasonText}`;
      }
    } else {
      form.keterangan = reasonText;
    }

    closeSkipModal();
    // Jalankan submit langsung dengan izin bypass validasi lompat
    proceedSubmitLabel(true);
  };

  const applyExpectedKodePack = () => {
    if (skipModalData.expectedSubNum) {
      form.subKodeNumeric = parseInt(skipModalData.expectedSubNum, 10).toString();
      handleSubKode();
    }
    closeSkipModal();
  };

  const handleFormSubmit = async () => {
    if (isSubmittingLabel.value) return;

    // 1. Bersihkan spasi dari Lot dan Supplier (aktual tersimpan tanpa spasi)
    form.lot = (form.lot || '').replace(/\s+/g, '').toUpperCase();
    form.spk = (form.spk || '').trim().toUpperCase();
    form.supplier = (form.supplier || '').replace(/\s+/g, '').toUpperCase();
    form.turunan = normalizeTurunan(form.turunan || '');

    // Khusus mesin REWIND: pastikan operator dan kodeOperator diekstrak dari turunan child rewind
    if (form.mesin === 'REWIND') {
      const rewindOpCode = getOperatorCodeFromTurunan(form.turunan, 'REWIND');
      if (rewindOpCode) {
        const matchOp = (configStore.activeOperators || []).find(o => 
          o.kodeOperator === rewindOpCode && isMachineMatch(o.mesin, 'REWIND')
        ) || (configStore.operatorList || []).find(o => 
          o.kodeOperator === rewindOpCode && isMachineMatch(o.mesin, 'REWIND')
        );
        if (matchOp) {
          form.operator = matchOp.nama;
          form.kodeOperator = matchOp.kodeOperator;
        } else {
          form.kodeOperator = rewindOpCode;
        }
      }
    }

    form.kodeOperator = (form.kodeOperator || '').trim().toUpperCase();
    form.operator = (form.operator || '').trim().toUpperCase();

    // 2. Validasi: Jika status PASS (numeric), maka angka subKode wajib diisi
    if (form.subKodeType === 'numeric') {
      const rawNum = String(form.subKodeNumeric || '').trim();
      if (!rawNum) {
        alert('Nomor Sub Kode Pack untuk status PASS wajib diisi!');
        return;
      }

      // Validasi Nomor Kode Pack Lompat atau Double: Tampilkan Popup Modal Besar Penegasan
      if (triggerSubKodeWarning(subKodeValidation.value)) {
        return;
      }
    }

    // 3. Validasi Joint: Maksimal 5 join (mencegah operator terbalik menulis meter di kolom joint)
    if (form.joint) {
      const jointMatch = String(form.joint).match(/\d+/);
      if (jointMatch && parseInt(jointMatch[0], 10) > 5) {
        alert(`⚠️ Peringatan Validasi: Jumlah Joint maksimal adalah 5 (Anda memasukkan "${form.joint}").\n\nJika angka ini adalah posisi meteran sambungan (misalnya ${form.joint} M), silakan masukkan ke kolom Meter Join.`);
        return;
      }
    }

    updateAutoFields();

    if (lotMismatch.value) {
      if (!confirm(`Peringatan: 3 karakter awal No. Lot (${form.lot.substring(0, 3)}) tidak sama dengan Kode Formula (${form.kode.substring(0, 3)}).\n\nApakah Anda yakin ingin tetap menyimpan?`)) {
        return;
      }
    }

    await proceedSubmitLabel();
  };

  const proceedSubmitLabel = async (bypassSkipCheck = false) => {
    isSubmittingLabel.value = true;
    const payload = { ...form };
    if (form.tanggalManual) {
      payload.tanggal = form.tanggalManual;
      payload.kodePack = generateKodePack(form.tanggalManual, payload.mesin);
    }
    if (!payload.shift) {
      payload.shift = scheduleStore.getCurrentShiftInfo().shiftCode;
    }
    if (payload.parentWidth !== undefined && payload.parentWidth !== '') {
      payload.parentWidth = parseFloat(payload.parentWidth) || '';
    }
    if (payload.parentMeter !== undefined && payload.parentMeter !== '') {
      payload.parentMeter = parseFloat(payload.parentMeter) || '';
    }
    if (payload.parentTrim !== undefined && payload.parentTrim !== '') {
      payload.parentTrim = parseFloat(payload.parentTrim) || '';
    }
    if (payload.parentBeratAktual !== undefined && payload.parentBeratAktual !== '') {
    payload.parentBeratAktual = parseFloat(payload.parentBeratAktual) || '';
  }

  // Tutup modal langsung agar user tidak menunggu response async dan mencegah klik berulang
  closeModal();

  try {
    if (isEditing.value && payload.id) {
      await labelStore.updateLabel(payload.id, payload);
    } else {
      delete payload.id;
      delete payload.isDataRoll;
      delete payload.originalRollId;
      payload.isDataRoll = false;
      payload.originalRollId = null;
      await labelStore.addLabel(payload);
      syncTablePositionForSort(300);
    }
  } catch (err) {
    console.error('Gagal menyimpan label:', err);
    alert('Terjadi kesalahan saat menyimpan data label: ' + (err?.message || err));
  } finally {
    isSubmittingLabel.value = false;
  }
};

const duplicateData = (item) => {
  if (!item) return;
  isDuplicating.value = true;
  isEditing.value = false;

  // Clone seluruh data dari item
  Object.assign(form, item);
  form.id = null;
  form.uniqId = '';
  delete form.isDataRoll;
  delete form.originalRollId;
  form.isDataRoll = false;
  form.originalRollId = null;
  form.verified = 0;
  form.verifiedAt = null;
  form.verifiedBy = null;
  form.spk = (item.spk || '').trim().toUpperCase();

  // Bersihkan catatan audit lompat / double dari label sebelumnya agar tidak mencemari duplikat baru
  if (form.keterangan) {
    form.keterangan = form.keterangan
      .replace(/\[ALASAN NOMOR (LOMPAT|DOUBLE)[^\]]*\]:\s*[^;]+;?\s*/gi, '')
      .trim();
  }

  // Hitung tanggal shift & kode pack otomatis terlebih dahulu
  const tglShift = calculateShiftDate();
  form.tanggalShift = tglShift;
  if (item.tanggalManual) {
    form.tanggalManual = item.tanggalManual;
    form.tanggal = item.tanggalManual;
  } else if (item.tanggal && item.tanggalShift && item.tanggal !== item.tanggalShift) {
    form.tanggalManual = item.tanggal;
    form.tanggal = item.tanggal;
  } else {
    form.tanggalManual = '';
    form.tanggal = tglShift;
  }
  form.kodePack = generateKodePack(form.tanggal, form.mesin);

  const isBlown = isBlownMachine(form.mesin || item.mesin);
  const isCasting = String(form.mesin || item.mesin || '').toUpperCase() === 'CASTING';
  let nextTurunanVal = '';

  if (isBlown) {
    // Khusus BLOWN saat duplikat: salin shift & operator dari label asal (tanpa auto-shift)
    form.shift = item.shift || '';
    form.operator = item.operator || '';
    form.kodeOperator = item.kodeOperator || '';
    form.lot = (item.lot && /^BF\d+-\d{6}-[A-Z0-9]+$/i.test(String(item.lot).trim()))
      ? String(item.lot).trim().toUpperCase()
      : buildBlownLotPrefix(form.tanggal);
    nextTurunanVal = getNextBlownTurunan(item.turunan, {
      kode: item.kode || form.kode,
      thickness: item.thickness || form.thickness,
      width: item.width || form.width,
      tanggal: form.tanggalManual || form.tanggal || form.tanggalShift
    });
    form.turunan = nextTurunanVal;
    lotSearchSource.value = 'WIP';
  } else {
    const currentShiftInfo = scheduleStore.getCurrentShiftInfo(null, form.mesin || item.mesin);
    form.shift = currentShiftInfo?.shiftCode || item.shift || '1';

    // Ambil operator shift aktif saat ini untuk mesin terkait (100% Operator Aktif)
    const activeOp = getActiveShiftOperator(form.mesin || item.mesin);
    const targetOpCode = activeOp?.kodeOperator 
      || ((configStore.activeOperators || []).find(o => o.kodeOperator === item.kodeOperator)?.kodeOperator)
      || (configStore.activeOperators?.[0]?.kodeOperator) 
      || 'H';
    const targetOpName = activeOp?.nama 
      || ((configStore.activeOperators || []).find(o => o.kodeOperator === targetOpCode)?.nama)
      || (configStore.activeOperators?.[0]?.nama) 
      || '';

    // Auto-complete Turunan cerdas berlaku untuk SEMUA chart (A, B, C, D, dst)
    // Menjaga chartingan posisi asli (A/B/C/D) dan mengadopsi kode operator shift yang aktif
    nextTurunanVal = getNextTurunan(item.turunan, item.lot, targetOpCode, form.mesin || item.mesin);
    form.turunan = nextTurunanVal;

    // Khusus Mesin Casting: Sinkronkan No Lot HANYA jika form.lot adalah lot gabungan yang membawa turunan di belakangnya (> 11 karakter, misal L01011026A2B01 -> L01011026A2B02)
    if (isCasting && item.lot && String(form.lot).trim().length > 11) {
      const parsedOld = parseTurunan(item.turunan);
      const parsedNew = parseTurunan(nextTurunanVal);
      const oldChart = parsedOld.chartingan || '';
      const oldNum = parsedOld.noUrut;
      const newChart = parsedNew.chartingan || oldChart;
      const newNum = parsedNew.noUrut;

      if (oldChart && oldNum !== undefined) {
        const regexOldTail2 = new RegExp(`${oldChart}${String(oldNum).padStart(2, '0')}$`, 'i');
        if (regexOldTail2.test(form.lot)) {
          form.lot = form.lot.replace(regexOldTail2, `${newChart}${String(newNum).padStart(2, '0')}`);
        }
      }
    }

    const parsedNext = parseTurunan(nextTurunanVal);
    let prefix = targetOpCode;
    if (isCasting) {
      prefix = '';
      form.operator = targetOpName;
      form.kodeOperator = '';
    } else if (parsedNext.isCompoundRewind) {
      prefix = parsedNext.prefix || targetOpCode;
      form.operator = targetOpName;
      form.kodeOperator = prefix;
    } else {
      prefix = parsedNext.prefix || targetOpCode;
      form.operator = targetOpName;
      form.kodeOperator = prefix;
    }
    if (form.mesin === 'REWIND') {
      const rewindCode = getOperatorCodeFromTurunan(nextTurunanVal, 'REWIND') || prefix;
      const rewindOp = (configStore.activeOperators || []).find(o => o.kodeOperator === rewindCode && isMachineMatch(o.mesin, 'REWIND'))
        || (configStore.operatorList || []).find(o => o.kodeOperator === rewindCode && isMachineMatch(o.mesin, 'REWIND'));
      if (rewindOp) {
        form.operator = rewindOp.nama;
        form.kodeOperator = rewindOp.kodeOperator;
      } else {
        form.kodeOperator = rewindCode;
      }
    }
    if (parsedNext.isCasting && parsedNext.shift) {
      form.shift = parsedNext.shift;
    }
    if (form.mesin === 'REWIND') {
      lotSearchSource.value = 'DATA_ROLL';
    } else {
      lotSearchSource.value = 'WIP';
    }
  }

  // Deteksi jika label asal yang diduplikat berstatus HOLD / 0000
  const itemStatus = (item.status || '').toUpperCase();
  const isOrigHold = itemStatus === 'HOLD' || item.subKode === '0000';
  duplicatedFromHold.value = isOrigHold;
  showHoldKeteranganAlert.value = false;

  // Auto-complete subKode / kodePack increment cerdas (KESELURUHAN per Mesin / Kode Pack, BUKAN per lot)
  let nextSubNum = 1;
  if (itemStatus === 'REJECT' || item.subKode === 'REJECT') {
    form.subKodeType = 'reject';
    form.status = 'REJECT';
    form.subKode = 'REJECT';
    form.subKodeNumeric = '';
  } else if (itemStatus === 'HOLD' || item.subKode === '0000') {
    form.subKodeType = 'hold';
    form.status = 'HOLD';
    form.subKode = '0000';
    form.subKodeNumeric = '';
  } else {
    nextSubNum = getSmartNextSubKode(item, form.mesin, form.kodePack);
    form.subKodeType = 'numeric';
    form.subKodeNumeric = String(nextSubNum);
    form.subKode = String(nextSubNum).padStart(4, '0');
    form.status = 'PASS';
    if (isOrigHold && form.keterangan && form.keterangan.trim() !== '') {
      showHoldKeteranganAlert.value = true;
    }
  }

  // Simpan info sebelumnya untuk indikator kecil di form
  previousInfo.turunan = item.turunan || '';
  previousInfo.initialSuggestedTurunan = nextTurunanVal;
  previousInfo.kodePack = item.kodePack || '';
  previousInfo.subKode = item.subKode || '';
  previousInfo.initialSuggestedSubKode = form.subKodeNumeric;

  updateAutoFields();
  if (form.subKodeType === 'numeric') {
    form.subKodeNumeric = String(nextSubNum);
    form.subKode = String(nextSubNum).padStart(4, '0');
    form.status = 'PASS';
  }
  showModal.value = true;
  nextTick(() => {
    isDuplicating.value = false;
  });
};

const deleteData = async (item) => {
  if (confirm(`Hapus label Lot ${item.lot}?`)) {
    await labelStore.deleteLabel(item.id);
  }
};

const deleteSelected = async () => {
  if (selectedIds.value.length === 0) return;
  if (confirm(`Hapus ${selectedIds.value.length} label terpilih?`)) {
    await labelStore.deleteSelectedLabels(selectedIds.value);
    selectedIds.value = [];
  }
};

const previewSingle = (item) => {
  if (!item) return;
  updatePrintTimestamp();
  const cleanId = (typeof item.id === 'string' && /^\d+$/.test(item.id)) ? parseInt(item.id, 10) : item.id;
  const freshItem = labelStore.labels.find(l =>
    l.id === cleanId || l.id === item.id || l.id == item.id ||
    (l.uniqId && item.uniqId && l.uniqId === item.uniqId)
  ) || item;
  previewItems.value = [freshItem];
  showPreviewModal.value = true;
};

const previewSelected = () => {
  if (selectedIds.value.length === 0) return;
  updatePrintTimestamp();
  previewItems.value = labelStore.labels.filter(l => selectedIds.value.includes(l.id));
  showPreviewModal.value = true;
};

const triggerPrint = () => {
  updatePrintTimestamp();
  window.print();
};

let labelsSyncDebounceTimer = null;
const handleLabelsSync = () => {
  clearTimeout(labelsSyncDebounceTimer);
  labelsSyncDebounceTimer = setTimeout(async () => {
    // Hindari interupsi atau reload data jika pengguna sedang aktif mengetik di modal
    if (showModal.value || showShiftModal.value || showParentLotModal.value || showWipModal.value) {
      return;
    }
    await labelStore.loadLabels(true);
    refreshQuickTags();
  }, 1000);
};

onMounted(async () => {
  window.addEventListener('sync:labels-updated', handleLabelsSync);
  await Promise.all([
    labelStore.loadLabels(),
    configStore.loadAll(),
    wipStore.loadWipRolls(),
    dataRollStore.loadRolls(),
    spkStore.loadAll().catch(() => {}),
    refreshQuickTags()
  ]);
  checkAndRunScheduledAutomation().then(() => refreshQuickTags());
  const savedCols = await getSetting('visible_columns', null);
  if (savedCols) {
    Object.assign(visibleColumns, savedCols);
  }
  nextTick(() => {
    updateControlBarOffset();
    updateJenisKey();
    if (viewMode.value === 'table') {
      syncTablePositionForSort(350);
    }
  });
  window.addEventListener('keydown', handleGlobalSearchShortcut);
  window.addEventListener('resize', updateControlBarOffset);
  window.addEventListener('beforeprint', updatePrintTimestamp);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalSearchShortcut);
  window.removeEventListener('resize', updateControlBarOffset);
  window.removeEventListener('sync:labels-updated', handleLabelsSync);
  window.removeEventListener('beforeprint', updatePrintTimestamp);
});

// ── CONFIG-DRIVEN COMPUTED & MACHINE SHEETS ───────────────────────────────────

// Sub-sheets per Mesin
const machineSheets = computed(() => {
  const list = [{ id: 'ALL', label: 'SEMUA MESIN' }];
  const activeMesin = configStore.mesinList.filter(m => m.active !== false).map(m => m.nama);
  const defaultList = activeMesin.length > 0 ? activeMesin : ['CASTING', 'METALIZE', 'SLITTING', 'REWIND'];
  defaultList.forEach(m => {
    list.push({ id: m, label: m });
  });
  return list;
});

const selectMachineSheet = (sheetId) => {
  applyDefaultSortForMachine(sheetId);
  labelStore.filterMesin = sheetId;
  if (viewMode.value === 'table') {
    syncTablePositionForSort(150);
  }
};

const getCountByMesin = (mesinId) => {
  if (mesinId === 'ALL') return labelStore.labels.length;
  return labelStore.labels.filter(l => l.mesin === mesinId).length;
};

// List mesin dari config (fallback statis)
const mesinOptions = computed(() => {
  const list = configStore.mesinList.filter(m => m.active).map(m => m.nama);
  return list.length ? list : ['CASTING', 'METALIZE', 'SLITTING', 'REWIND'];
});

// List jenis film dari config
const jenisOptions = computed(() => {
  const list = configStore.jenisList.filter(j => j.active).map(j => j.nama);
  return list.length ? list : ['VMCPP', 'CPP', 'VMPET', 'PET'];
});

// Pilihan Gunakan Alias untuk Label Film (Default: true)
const useFilmAlias = ref(localStorage.getItem('mlabel_use_film_alias') !== 'false');

watch(useFilmAlias, (val) => {
  localStorage.setItem('mlabel_use_film_alias', val ? 'true' : 'false');
  updateJenisKey();
});

// Dropdown pilihan jenis film (menampilkan Jenis(Alias) jika useFilmAlias aktif)
const jenisDisplayOptions = computed(() => {
  if (!useFilmAlias.value) {
    return jenisOptions.value.map(j => ({
      key: j,
      jenis: j,
      alias: '',
      label: j
    }));
  }

  const items = [];
  const registeredKeys = new Set();

  // 1. Ekstrak kombinasi jenis & alias unik dari filmConfigs
  for (const cfg of configStore.filmConfigs) {
    if (cfg.active === false) continue;
    const j = (cfg.jenis || '').trim().toUpperCase();
    const a = (cfg.alias || '').trim().toUpperCase();
    if (!j) continue;
    const key = a ? `${j}::${a}` : j;
    if (!registeredKeys.has(key)) {
      registeredKeys.add(key);
      items.push({
        key,
        jenis: j,
        alias: a,
        label: a ? `${j}(${a})` : j
      });
    }
  }

  // 2. Tambahkan jenis dari jenisList yang belum ada di list
  for (const j of jenisOptions.value) {
    const hasAny = items.some(it => it.jenis === j);
    if (!hasAny) {
      items.push({
        key: j,
        jenis: j,
        alias: '',
        label: j
      });
    }
  }

  return items;
});

const updateJenisKey = () => {
  if (!form.jenis) {
    form.jenisKey = '';
    return;
  }
  if (!useFilmAlias.value) {
    form.jenisKey = form.jenis;
    return;
  }

  let alias = form.alias;
  if (!alias && form.kode) {
    const matched = configStore.filmConfigs.find(
      r => r.jenis?.toUpperCase() === form.jenis?.toUpperCase() && r.kodeFormula?.toUpperCase() === form.kode?.toUpperCase()
    );
    if (matched && matched.alias) alias = matched.alias;
  }
  if (!alias) {
    const def = getDefaultFilmAlias(form.jenis, form.kode || '');
    if (def) alias = def;
  }
  if (alias) form.alias = alias;

  const targetKey = alias ? `${form.jenis}::${alias}` : form.jenis;
  const exists = jenisDisplayOptions.value.some(o => o.key === targetKey);
  if (exists) {
    form.jenisKey = targetKey;
  } else {
    const fallback = jenisDisplayOptions.value.find(o => o.jenis === form.jenis);
    form.jenisKey = fallback ? fallback.key : form.jenis;
  }
};

const handleJenisKeyChange = () => {
  const selected = jenisDisplayOptions.value.find(o => o.key === form.jenisKey);
  if (selected) {
    form.jenis = selected.jenis;
    form.alias = selected.alias;
  } else {
    form.jenis = form.jenisKey;
    form.alias = '';
  }
  handleJenisChange();
};

const getDisplayJenis = (item) => {
  if (!item) return '';
  if (useFilmAlias.value) {
    if (item.alias) return item.alias;
    const match = configStore.filmConfigs.find(
      r => r.jenis?.toUpperCase() === item.jenis?.toUpperCase() && r.kodeFormula?.toUpperCase() === item.kode?.toUpperCase()
    );
    if (match && match.alias) return match.alias;
    const byJenis = configStore.filmConfigs.find(
      r => r.jenis?.toUpperCase() === item.jenis?.toUpperCase() && r.alias
    );
    if (byJenis && byJenis.alias) return byJenis.alias;
    const def = getDefaultFilmAlias(item.jenis, item.kode);
    if (def) return def;
  }
  return item.jenis || '';
};

// Info Batas Panjang Standard berdasarkan Thickness
const standardLengthInfo = computed(() => {
  if (!form.thickness) return null;
  return configStore.getStandardLength(form.thickness);
});

const isLengthExceedingStandard = computed(() => {
  if (!standardLengthInfo.value || !form.length) return false;
  const len = parseFloat(form.length);
  if (isNaN(len) || len <= 0) return false;
  const isJumbo = ['CASTING', 'METALIZE'].includes(form.mesin);
  const maxLimit = isJumbo
    ? standardLengthInfo.value.maxPanjangJumbo
    : standardLengthInfo.value.maxPanjangFg;
  return maxLimit > 0 && len > maxLimit;
});

// Kode formula yang tersedia untuk jenis yang sedang dipilih
const kodeFormulaOptions = computed(() => {
  if (!form.jenis) return [];
  return configStore.filmConfigs
    .filter(r => r.jenis === form.jenis)
    .map(r => ({ kodeFormula: r.kodeFormula, keterangan: r.keterangan, density: r.density }));
});

// Jenis bahan pilihan dari config
const jenisBahanOptions = computed(() => {
  const list = configStore.jenisBahanList.filter(j => j.active).map(j => j.nama);
  return list.length ? list : ['Transparent', 'Matte', 'White', 'Glossy', 'Metalized'];
});

// Ambil density dari db sesuai jenis + kode formula yang dipilih
const currentDensity = computed(() => {
  if (!form.jenis) return 0.91;
  const matched = configStore.filmConfigs.find(
    r => r.jenis === form.jenis && r.kodeFormula === form.kode
  );
  if (matched) return matched.density;
  // Fallback: cari berdasarkan jenis saja (density default per jenis)
  const byJenis = configStore.filmConfigs.find(r => r.jenis === form.jenis);
  if (byJenis) return byJenis.density;
  // Hard fallback
  return ['VMPET', 'PET'].includes(form.jenis) ? 1.4 : 0.91;
});

// Info keterangan kode yang dipilih (tampilkan di form)
const selectedKodeInfo = computed(() => {
  if (!form.jenis || !form.kode) return null;
  return configStore.filmConfigs.find(
    r => r.jenis === form.jenis && r.kodeFormula === form.kode
  ) || null;
});

// Auto-reset kode formula ketika jenis berubah (kode lama tidak relevan)
watch(() => form.jenis, () => {
  // Hanya reset kalau kode sebelumnya tidak ada di list baru
  const available = kodeFormulaOptions.value.map(k => k.kodeFormula);
  if (form.kode && !available.includes(form.kode)) {
    form.kode = '';
  }
  syncFormulaConfigs();
  updateAutoFields();
});

// Recalculate netto & sync configs setiap kode formula berubah
watch(() => form.kode, () => {
  syncFormulaConfigs();
  updateAutoFields();
});

// ── PERSISTENT CORNER REMINDER WIDGET: DETEKSI KODEPACK LOMPAT / DOUBLE (5 MENIT SEKALI) ──
const showCornerReminder = ref(false);
let cornerReminderIntervalTimer = null;

// Pengecekan otomatis jika ada kode pack lompat atau double pada seluruh label (24 jam terakhir / hari ini)
const detectedRecentIssues = computed(() => {
  const labels = labelStore.labels || [];
  if (labels.length === 0) return [];

  const nowMs = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const today = new Date().toISOString().slice(0, 10);

  // Filter label 24 jam terakhir atau tanggal kerja hari ini
  const recentLabels = labels.filter(l => {
    if (l.status === 'HOLD' || l.status === 'REJECT' || l.subKode === '0000' || l.subKode === 'REJECT') return false;
    if (l.createdAt) {
      const t = new Date(l.createdAt).getTime();
      if (!isNaN(t) && (nowMs - t) <= ONE_DAY_MS) return true;
    }
    const lDate = l.tanggalShift || l.tanggal;
    if (lDate === today) return true;
    return false;
  });

  // Kelompokkan per grup unik: mesin + kodePack (contoh: SLITTING + 3B1026)
  const groups = new Map();
  for (const l of recentLabels) {
    const rawNum = parseInt(l.subKodeNumeric || l.subKode, 10);
    // Hanya evaluasi nomor urut standar (< 5000)
    if (isNaN(rawNum) || rawNum <= 0 || rawNum >= 5000) continue;

    const mName = (l.mesin || 'PRODUKSI').toUpperCase();
    const kPack = (l.kodePack || '').toUpperCase();
    const groupKey = `${mName}::${kPack}`;

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        mesin: mName,
        kodePack: kPack,
        items: []
      });
    }
    groups.get(groupKey).items.push({
      id: l.id,
      subNum: rawNum,
      subKode: l.subKode,
      fullCode: `${l.kodePack || ''}${l.subKode || String(rawNum).padStart(4, '0')}`,
      keterangan: l.keterangan || '',
      createdAt: l.createdAt
    });
  }

  const issues = [];

  for (const [, grp] of groups.entries()) {
    // 1. Deteksi SEMUA data double pada grup ini
    const countMap = new Map();
    for (const item of grp.items) {
      const list = countMap.get(item.subNum) || [];
      list.push(item);
      countMap.set(item.subNum, list);
    }

    for (const [subNum, list] of countMap.entries()) {
      if (list.length > 1) {
        const reasonItem = list.find(it => it.keterangan && it.keterangan.includes('[ALASAN NOMOR DOUBLE'));
        let reason = '';
        if (reasonItem) {
          const match = reasonItem.keterangan.match(/\[ALASAN NOMOR DOUBLE[^\]]*\]:\s*([^;]+)/);
          reason = match ? match[1].trim() : '';
        }
        issues.push({
          type: 'DUPLICATE',
          mesin: grp.mesin,
          kodePack: list[0].fullCode,
          subNum,
          count: list.length,
          reason
        });
      }
    }

    // 2. Deteksi SEMUA lompatan nomor (gaps) pada grup ini berdasarkan urutan aktual
    // Kumpulkan seluruh nomor numerik aktual di database untuk grup ini guna verifikasi celah
    const allExistingNumsForGroup = new Set(
      (labelStore.labels || [])
        .filter(l => l.status !== 'HOLD' && l.status !== 'REJECT' && l.subKode !== '0000' && l.subKode !== 'REJECT')
        .filter(l => isMachineMatch(l.mesin, grp.mesin) && (l.kodePack || '').toUpperCase() === grp.kodePack)
        .map(l => parseInt(l.subKodeNumeric || l.subKode, 10))
        .filter(n => !isNaN(n) && n > 0 && n < 5000)
    );

    // Dapatkan daftar nomor unik dan urutkan menaik (ascending)
    const uniqueNums = Array.from(countMap.keys()).sort((a, b) => a - b);
    for (let i = 0; i < uniqueNums.length - 1; i++) {
      const prevNum = uniqueNums[i];
      const nextNum = uniqueNums[i + 1];
      const gap = nextNum - prevNum;

      if (gap > 1) {
        // Verifikasi apakah nomor di antara prevNum dan nextNum benar-benar hilang di database
        const actuallyMissing = [];
        for (let m = prevNum + 1; m < nextNum; m++) {
          if (!allExistingNumsForGroup.has(m)) {
            actuallyMissing.push(m);
          }
        }
        // Jika seluruh nomor di antara celah sudah terisi di database (misal nomor susulan sudah dibuat), lewati!
        if (actuallyMissing.length === 0) continue;

        const skippedCount = actuallyMissing.length;
        const fromPack = `${grp.kodePack}${String(prevNum).padStart(4, '0')}`;
        const toPack = `${grp.kodePack}${String(nextNum).padStart(4, '0')}`;
        const startMissing = String(actuallyMissing[0]).padStart(4, '0');
        const endMissing = String(actuallyMissing[actuallyMissing.length - 1]).padStart(4, '0');
        const skippedRange = skippedCount === 1 ? startMissing : `${startMissing} s/d ${endMissing}`;

        // Cari apakah pada item nextNum ada alasan lompat yang tercatat
        const nextItems = countMap.get(nextNum) || [];
        let reason = '';
        for (const it of nextItems) {
          if (it.keterangan && it.keterangan.includes('[ALASAN NOMOR LOMPAT')) {
            const match = it.keterangan.match(/\[ALASAN NOMOR LOMPAT[^\]]*\]:\s*([^;]+)/);
            if (match) {
              reason = match[1].trim();
              break;
            }
          }
        }

        issues.push({
          type: 'SKIPPED',
          mesin: grp.mesin,
          kodePack: toPack,
          fromPack,
          toPack,
          skippedCount,
          skippedRange,
          prevNum,
          nextNum,
          reason
        });
      }
    }
  }

  return issues;
});

const detectedRecentIssue = computed(() => {
  return detectedRecentIssues.value[0] || null;
});

const dismissCornerReminder = () => {
  showCornerReminder.value = false;
};

// Pasang interval muncul otomatis setiap 5 menit (300.000 ms) jika terdeteksi ada issue
onMounted(() => {
  // Munculkan pertama kali setelah 3 detik jika terdeteksi isu
  setTimeout(() => {
    if (detectedRecentIssues.value.length > 0) {
      showCornerReminder.value = true;
    }
  }, 3000);

  cornerReminderIntervalTimer = setInterval(() => {
    if (detectedRecentIssues.value.length > 0) {
      showCornerReminder.value = true;
    }
  }, 5 * 60 * 1000);
});

onUnmounted(() => {
  if (cornerReminderIntervalTimer) {
    clearInterval(cornerReminderIntervalTimer);
    cornerReminderIntervalTimer = null;
  }
  if (skipModalTimer) {
    clearInterval(skipModalTimer);
    skipModalTimer = null;
  }
});
</script>

<style>
/* ON-SCREEN PREVIEW STYLES */
#printOnlyArea {
  display: none;
}

.label-item-wrapper {
  display: flex;
  flex-direction: column;
}

.label-preview-content {
  border: 1.5px solid black;
  padding: 2.5px 4px 1px 4px;
  background-color: white;
  color: black;
  font-family: Arial, Helvetica, sans-serif;
  box-sizing: border-box;
  width: 100%;
  min-height: 68.5mm;
  height: 68.5mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.label-table {
  width: 100%;
  height: calc(100% - 8.5px);
  flex: 1;
  border-collapse: collapse;
  font-size: 11px;
}

.label-table td, .label-table th {
  border: 1px solid black;
  padding: 2.5px 2px;
  vertical-align: middle;
  text-align: center;
}

.label-pass {
  background-color: #16a34a !important;
  color: #ffffff !important;
  font-weight: bold;
  padding: 0 5px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.label-fail {
  background-color: #facc15 !important;
  color: #dc2626 !important;
  font-weight: bold;
  padding: 0 5px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.label-reject {
  background-color: #dc2626 !important;
  color: #fef08a !important;
  font-weight: bold;
  padding: 0 5px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.dynamic-corner-sign {
  font-weight: bold;
  font-size: 8.5px;
  padding: 1px 4px;
  border-radius: 2px;
  text-align: center;
  white-space: nowrap;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.B-grade {
  background-color: #4c1d95 !important;
  color: #ffffff !important;
  font-weight: bold;
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 2px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.machine-slitting {
  background-color: #059669 !important;
  color: #ffffff !important;
  font-weight: bold;
  font-size: 8.5px;
  padding: 1px 4px;
  border-radius: 2px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* Garis Bantu Putus-Putus dengan Ikon Gunting Minimalis & Estetik */
.cut-line {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0;
  color: #4b5563;
}

.cut-scissor-svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  color: #4b5563;
}

.cut-dash {
  flex: 1;
  border-bottom: 1.5px dashed #4b5563;
}

/* DEDICATED PRINT STYLES: GUARANTEED ZERO DUPLICATION & PRECISE 4 LABELS PER SHEET */
@media print {
  @page {
    size: A4 portrait;
    margin: 3.5mm 5mm;
  }

  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    width: 100% !important;
    height: auto !important;
  }

  /* HIDE ENTIRE SPA UI AND ALL BODY POPUPS / OVERLAYS */
  #app,
  body > *:not(#printOnlyArea):not(#fpbPrintOnlyArea):not(#slittingPrintOnlyArea):not(#labelExportPrintArea) {
    display: none !important;
  }

  /* SHOW ONLY TELEPORTED PRINT CONTAINER */
  #printOnlyArea {
    display: block !important;
    position: static !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .print-page {
    display: block !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    padding: 0 !important;
    page-break-after: always !important;
    break-after: page !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  .print-page:last-child {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  .label-item-wrapper {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .label-preview-content {
    border: 1.2px solid black !important;
    padding: 2px 3.5px 1px 3.5px !important;
    margin: 0 !important;
    height: 68.5mm !important;
    max-height: 68.8mm !important;
    box-sizing: border-box !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    overflow: hidden !important;
  }

  .label-table {
    width: 100% !important;
    height: calc(100% - 8.5px) !important;
    flex: 1 !important;
    display: table !important;
    border-collapse: collapse !important;
    font-size: 10.5px !important;
    line-height: 1.25 !important;
  }

  .label-table td, .label-table th {
    border: 1px solid black !important;
    padding: 2px 2px !important;
    vertical-align: middle !important;
    text-align: center !important;
    line-height: 1.25 !important;
  }

  .cut-line {
    display: flex !important;
    align-items: center !important;
    gap: 4px !important;
    height: 2.2mm !important;
    margin: 0.5mm 0 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color: #374151 !important;
  }

  .cut-scissor-svg {
    width: 9px !important;
    height: 9px !important;
    flex-shrink: 0 !important;
    color: #1f2937 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .cut-dash {
    border-bottom: 1.2px dashed #4b5563 !important;
  }
}
</style>
