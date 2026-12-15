<script lang="ts">
	import type { Pengkajian, TujuanItem } from '#lib/types/pengkajian';
	import {
		AIRWAY,
		BREATHING,
		JATUH_INTERVENSI,
		MASALAH_KEPERAWATAN,
		RENCANA_KEPERAWATAN,
		SECONDARY_TEMUAN,
		STATUS_MENTAL,
		STATUS_PSIKOLOGI,
		TUJUAN_TERUKUR,
		painDescription
	} from '#lib/pengkajian-data';

	let { pengkajian }: { pengkajian: Pengkajian } = $props();

	function dash(v: unknown): string {
		return v === null || v === undefined || v === '' ? '—' : String(v);
	}
	function joined(arr: string[]): string {
		return arr.length > 0 ? arr.join(', ') : '—';
	}
	function jk(k: 'L' | 'P' | null): string {
		if (k === 'L') return 'Laki-laki';
		if (k === 'P') return 'Perempuan';
		return '—';
	}
	const gcsTotal = $derived(
		(pengkajian.disability_gcs_e ?? 0) +
			(pengkajian.disability_gcs_v ?? 0) +
			(pengkajian.disability_gcs_m ?? 0)
	);
	const ttItem = (id: string): TujuanItem =>
		pengkajian.tujuan_terukur[id] ?? { selected: false, subs: [], inputs: {} };

	const kolomKiri = RENCANA_KEPERAWATAN.slice(0, 24);
	const kolomKanan = RENCANA_KEPERAWATAN.slice(24);

	// Logo dokumen: /logo.png (aset resmi) → /logo.svg → emblem teks.
	let logoSrc = $state('/logo.png');
	let logoOk = $state(true);
	function onLogoError() {
		if (logoSrc === '/logo.png') logoSrc = '/logo.svg';
		else logoOk = false;
	}
</script>

{#snippet docHeader(page: number)}
	<div class="flex items-start justify-between gap-3 border-b-2 border-slate-800 pb-2 mb-4">
		<div class="flex items-center gap-3">
			{#if logoOk}
				<img
					src={logoSrc}
					alt="Logo RSPAD Gatot Soebroto"
					class="w-12 h-12 object-contain shrink-0"
					onerror={onLogoError}
				/>
			{:else}
				<div
					class="w-12 h-12 rounded-full border-2 border-slate-800 flex items-center justify-center text-[9px] font-bold text-center leading-tight shrink-0"
				>
					TNI<br />AD
				</div>
			{/if}
			<div>
				<div class="text-[10px] font-semibold uppercase tracking-wide text-slate-600">
					Markas Besar TNI Angkatan Darat
				</div>
				<div class="text-[13px] font-bold text-slate-900 leading-tight">
					Rumah Sakit Pusat Angkatan Darat Gatot Soebroto
				</div>
			</div>
		</div>
		<div class="text-right shrink-0">
			<div class="text-[12px] font-bold text-slate-900 uppercase leading-tight">
				Pengkajian Keperawatan Gawat Darurat
			</div>
			<div class="text-[10px] text-slate-600">Rev.VI/I/2020/RM-004a.2 • Halaman {page}/3</div>
		</div>
	</div>
{/snippet}

{#snippet sectionTitle(text: string)}
	<h3
		class="text-[12px] font-bold uppercase tracking-wide bg-slate-100 border border-slate-300 px-2.5 py-1.5 rounded-md text-slate-800 mt-3"
	>
		{text}
	</h3>
{/snippet}

{#snippet field(label: string, value: string)}
	<div class="flex gap-1 text-[12px] leading-snug">
		<span class="text-slate-500 shrink-0">{label}:</span>
		<span class="font-semibold text-slate-900">{value}</span>
	</div>
{/snippet}

{#snippet optionList(options: readonly string[], selected: string[])}
	<div class="flex flex-wrap gap-x-4 gap-y-1 mt-1">
		{#each options as opt}
			<span
				class="text-[12px] {selected.includes(opt)
					? 'font-bold text-slate-900'
					: 'text-slate-400'}"
			>
				{selected.includes(opt) ? '☑' : '☐'}
				{opt}
			</span>
		{/each}
	</div>
{/snippet}

{#snippet anatomyDiagram()}
	<div class="mt-2 border border-slate-300 rounded-md p-2">
		<div class="flex justify-around text-[11px] font-bold text-slate-700 mb-1">
			<span>MUKA (Depan)</span><span>BELAKANG</span>
		</div>
		<svg class="w-full max-w-[360px] mx-auto h-auto" viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram anatomi dengan titik nyeri atau cedera">
			<g stroke="#334155" stroke-width="1" fill="#f8fafc">
				<ellipse cx="60" cy="14" rx="8" ry="10" /><path d="M56,23 L56,29 L64,29 L64,23" />
				<path d="M56,29 C46,30 40,33 38,39 L24,62 L20,66 L23,68 L28,63 L41,44 L43,62 L41,85 L43,113 L51,113 L55,83 L59,66 L61,66 L65,83 L69,113 L77,113 L79,85 L77,62 L79,44 L92,63 L97,68 L100,66 L96,62 L82,39 C80,33 74,30 64,29 Z" />
				<path d="M47,42 Q53,46 59,43 M61,43 Q67,46 73,42" fill="none" stroke-width="0.6" /><circle cx="51" cy="40" r="0.8" fill="#334155" /><circle cx="69" cy="40" r="0.8" fill="#334155" /><circle cx="60" cy="55" r="0.8" fill="#334155" /><path d="M44,62 Q60,68 76,62" fill="none" stroke-width="0.6" />
			</g>
			<g stroke="#334155" stroke-width="1" fill="#f8fafc">
				<ellipse cx="180" cy="14" rx="8" ry="10" /><path d="M172,13 C172,6 188,6 188,13" fill="#e2e8f0" stroke-width="0.6" /><path d="M176,23 L176,29 L184,29 L184,23" />
				<path d="M176,29 C166,30 160,33 158,39 L144,62 L140,66 L143,68 L148,63 L161,44 L163,62 L161,85 L163,113 L171,113 L175,83 L179,66 L181,66 L185,83 L189,113 L197,113 L199,85 L197,62 L199,44 L212,63 L217,68 L220,66 L216,62 L202,39 C200,33 194,30 184,29 Z" />
				<line x1="180" y1="29" x2="180" y2="63" stroke-width="0.6" stroke-dasharray="2,1" /><path d="M167,38 Q173,44 176,37 M184,37 Q187,44 193,38" fill="none" stroke-width="0.6" /><path d="M163,62 Q171,69 180,64 Q189,69 197,62" fill="none" stroke-width="0.6" />
			</g>
			{#each pengkajian.secondary_body_markers as pt, idx (pt.id)}
				<g>
					<circle cx={pt.x} cy={pt.y} r="6" fill="#dc2626" stroke="#fff" stroke-width="1.2" />
					<text x={pt.x} y={Number(pt.y) + 2.5} text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">{idx + 1}</text>
				</g>
			{/each}
		</svg>
		<div class="text-[10px] text-slate-600 mt-1">Titik nyeri/cedera: {pengkajian.secondary_body_markers.length || '—'}</div>
		{#if pengkajian.secondary_body_markers.length > 0}
			<div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-700 mt-1">
				{#each pengkajian.secondary_body_markers as pt, idx (pt.id)}
					<span class="font-medium">#{idx + 1} ({pt.side})</span>
				{/each}
			</div>
		{/if}
	</div>
{/snippet}

<!-- Di mobile dokumen bisa digeser mendatar agar tata letak kertas tetap utuh -->
<div class="overflow-x-auto">
<div class="print-doc bg-white shadow-sm border border-slate-200 rounded-2xl p-4 sm:p-7 min-w-[660px] sm:min-w-0">
	<!-- ======================= HALAMAN 1/3 ======================= -->
	<section class="print-page">
		{@render docHeader(1)}

		<table class="w-full text-[12px] border border-slate-300 border-collapse mb-1">
			<tbody>
				<tr>
					<td class="border border-slate-300 px-2 py-1.5 w-32 bg-slate-50 font-medium">Nama Pasien</td>
					<td class="border border-slate-300 px-2 py-1.5 font-semibold">{pengkajian.nama_pasien}</td>
					<td class="border border-slate-300 px-2 py-1.5 w-32 bg-slate-50 font-medium">No. Rekam Medis</td>
					<td class="border border-slate-300 px-2 py-1.5 font-semibold">{pengkajian.no_rm}</td>
				</tr>
				<tr>
					<td class="border border-slate-300 px-2 py-1.5 bg-slate-50 font-medium">Jenis Kelamin</td>
					<td class="border border-slate-300 px-2 py-1.5">{jk(pengkajian.jenis_kelamin)}</td>
					<td class="border border-slate-300 px-2 py-1.5 bg-slate-50 font-medium">Tanggal Lahir</td>
					<td class="border border-slate-300 px-2 py-1.5">{dash(pengkajian.tgl_lahir)}</td>
				</tr>
				<tr>
					<td class="border border-slate-300 px-2 py-1.5 bg-slate-50 font-medium">NIK</td>
					<td class="border border-slate-300 px-2 py-1.5" colspan="3">{dash(pengkajian.nik)}</td>
				</tr>
			</tbody>
		</table>

		{@render sectionTitle('A. PENGKAJIAN — 1. Primary Survey')}

		<div class="space-y-2 mt-2">
			<div>
				<div class="text-[12px] font-bold text-slate-800">Airway</div>
				{@render optionList(AIRWAY, pengkajian.airway)}
			</div>
			<div>
				<div class="text-[12px] font-bold text-slate-800">
					Breathing <span class="font-normal text-slate-500">(RR: {dash(pengkajian.breathing_rr)} x/menit)</span>
				</div>
				{@render optionList([...BREATHING, 'RR'], pengkajian.breathing)}
			</div>
			<div>
				<div class="text-[12px] font-bold text-slate-800">Circulation</div>
				<div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 mt-1">
					{@render field('Nadi', dash(pengkajian.circulation_nadi) + ' x/menit')}
					{@render field('Kekuatan', dash(pengkajian.circulation_nadi_kekuatan))}
					{@render field('TD', dash(pengkajian.circulation_td) + ' mmHg')}
					{@render field('CRT', dash(pengkajian.circulation_crt))}
					{@render field('Warna kulit', dash(pengkajian.circulation_warna_kulit))}
					{@render field('Perdarahan', dash(pengkajian.circulation_perdarahan))}
					{@render field('Akral', dash(pengkajian.circulation_akral))}
				</div>
			</div>
			<div>
				<div class="text-[12px] font-bold text-slate-800">Disability</div>
				<div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 mt-1">
					{@render field('Respon', dash(pengkajian.disability_respon))}
					{@render field('Pupil', dash(pengkajian.disability_pupil))}
					{@render field('Reflek cahaya Kanan', dash(pengkajian.disability_reflek_cahaya_kanan))}
					{@render field('Reflek cahaya Kiri', dash(pengkajian.disability_reflek_cahaya_kiri))}
					{@render field('GCS (E/V/M)', `${dash(pengkajian.disability_gcs_e)}/${dash(pengkajian.disability_gcs_v)}/${dash(pengkajian.disability_gcs_m)} = ${gcsTotal}`)}
					{@render field('Suhu', dash(pengkajian.disability_suhu) + ' °C')}
				</div>
			</div>
		</div>

		{@render sectionTitle('Pengkajian Nyeri')}
		<div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 mt-2">
			{@render field('Nyeri', pengkajian.nyeri_ada === 'ya' ? 'Ada' : pengkajian.nyeri_ada === 'tidak' ? 'Tidak ada' : '—')}
			{@render field('Skala', pengkajian.nyeri_skala === null ? '—' : `${pengkajian.nyeri_skala} / 10 (${painDescription(pengkajian.nyeri_skala)})`)}
			{@render field('Penyebab', dash(pengkajian.nyeri_penyebab))}
			{@render field('Kualitas', dash(pengkajian.nyeri_kualitas))}
			{@render field('Lokasi', dash(pengkajian.nyeri_lokasi))}
			{@render field('Menjalar', dash(pengkajian.nyeri_menjalar))}
			{@render field('Lama', dash(pengkajian.nyeri_lama))}
			{@render field('Frekuensi', dash(pengkajian.nyeri_frekuensi))}
			{@render field('Pemicu', dash(pengkajian.nyeri_pemicu))}
			{@render field('Pengurang', dash(pengkajian.nyeri_pengurang))}
		</div>

		{@render sectionTitle('2. Secondary Survey')}
		<div class="mt-2">
			<div class="text-[12px] font-bold text-slate-800">Temuan</div>
			{@render anatomyDiagram()}
			{@render optionList(SECONDARY_TEMUAN, pengkajian.secondary_temuan)}
			{#if pengkajian.secondary_temuan_lainnya}
				{@render field('Lainnya', pengkajian.secondary_temuan_lainnya)}
			{/if}
			{#if pengkajian.secondary_body_markers.length > 0}
				<div class="text-[11px] text-slate-500 mt-1">
					Penanda lokasi: {pengkajian.secondary_body_markers.length} titik (Muka/Belakang)
				</div>
			{/if}
			<div class="grid grid-cols-1 gap-1 mt-2">
				{@render field('a. Keluhan saat ini / mekanisme kejadian', dash(pengkajian.keluhan_saat_ini))}
				{@render field('Riwayat penyakit dahulu', dash(pengkajian.riwayat_penyakit_dahulu))}
				{@render field('Riwayat alergi', dash(pengkajian.riwayat_alergi))}
			</div>
		</div>

		{@render sectionTitle('b. Riwayat Psikososial dan Spiritual')}
		<div class="mt-2 space-y-1.5">
			<div>
				<div class="text-[12px] font-bold text-slate-800">Status Psikologi</div>
				{@render optionList(STATUS_PSIKOLOGI, pengkajian.status_psikologi)}
			</div>
			<div>
				<div class="text-[12px] font-bold text-slate-800">Status Mental</div>
				{@render optionList(STATUS_MENTAL, pengkajian.status_mental)}
			</div>
		</div>
	</section>

	<!-- ======================= HALAMAN 2/3 ======================= -->
	<section class="print-page pt-6">
		{@render docHeader(2)}

		<div class="space-y-1.5">
			{#if pengkajian.status_psikologi_lainnya}
				{@render field('Keterangan status psikologi lainnya', pengkajian.status_psikologi_lainnya)}
			{/if}
			{#if pengkajian.status_mental_masalah_detail}
				{@render field('Masalah perilaku', pengkajian.status_mental_masalah_detail)}
			{/if}
			{#if pengkajian.status_mental_kekerasan_detail}
				{@render field('Perilaku kekerasan sebelumnya', pengkajian.status_mental_kekerasan_detail)}
			{/if}
			<div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
				{@render field('Hubungan keluarga', dash(pengkajian.hubungan_keluarga))}
				{@render field('Tempat tinggal', dash(pengkajian.tempat_tinggal))}
				{@render field('Tempat tinggal lainnya', dash(pengkajian.tempat_tinggal_lainnya))}
				{@render field('Kerabat', dash(pengkajian.kerabat_nama))}
				{@render field('Hubungan kerabat', dash(pengkajian.kerabat_hubungan))}
				{@render field('Telepon', dash(pengkajian.kerabat_telepon))}
				{@render field('Status ekonomi', dash(pengkajian.status_ekonomi))}
				{@render field('Ekonomi lainnya', dash(pengkajian.status_ekonomi_lainnya))}
			</div>
			{@render field('Kegiatan keagamaan', dash(pengkajian.kegiatan_keagamaan))}
			{@render field('Kegiatan spiritual selama perawatan', dash(pengkajian.kegiatan_spiritual_perawatan))}
			{@render field('Nilai budaya & kepercayaan', dash(pengkajian.nilai_budaya_kepercayaan))}
		</div>

		{@render sectionTitle('c. Pengkajian Fungsi')}
		<div class="mt-2">
			{@render field('Aktivitas sehari-hari', dash(pengkajian.aktifitas_sehari_hari))}
		</div>

		{@render sectionTitle('d. Pengkajian Risiko Pasien Jatuh')}
		<div class="mt-2 space-y-1">
			{@render field('Pasien jatuh dalam 3 bulan terakhir', dash(pengkajian.jatuh_3_bulan_terakhir))}
			{@render field('Menggunakan alat bantu', dash(pengkajian.jatuh_alat_bantu))}
			{@render field('Kesulitan berjalan', dash(pengkajian.jatuh_kesulitan_berjalan))}
			<div class="mt-1">
				<div class="text-[12px] font-bold text-slate-800">Intervensi Risiko Jatuh</div>
				{@render optionList(JATUH_INTERVENSI, pengkajian.jatuh_intervensi)}
			</div>
		</div>

		{@render sectionTitle('e. Nutrisi & Diagnosa Medis')}
		<div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 mt-2">
			{@render field('TB', dash(pengkajian.nutrisi_tb) + ' cm')}
			{@render field('BB', dash(pengkajian.nutrisi_bb) + ' kg')}
			{@render field('IMT', dash(pengkajian.nutrisi_imt) + ' kg/m²')}
			{@render field('LILA', dash(pengkajian.nutrisi_lila) + ' cm')}
			{@render field('Status gizi', dash(pengkajian.nutrisi_status_gizi))}
		</div>
		<div class="mt-2">
			{@render field('Diagnosa medis', dash(pengkajian.diagnosa_medis))}
		</div>

		{@render sectionTitle('B. MASALAH KEPERAWATAN & TUJUAN TERUKUR')}
		<div class="mt-2">
			<div class="text-[12px] font-bold text-slate-800">Masalah Keperawatan</div>
			{@render optionList(MASALAH_KEPERAWATAN, pengkajian.masalah_keperawatan)}
		</div>

		<div class="mt-3">
			<div class="text-[12px] font-bold text-slate-800 mb-1">Tujuan Terukur</div>
			<table class="w-full text-[11px] border border-slate-300 border-collapse">
				<thead>
					<tr class="bg-slate-50">
						<th class="border border-slate-300 px-2 py-1 text-left w-10">#</th>
						<th class="border border-slate-300 px-2 py-1 text-left">Tujuan / Kriteria Hasil</th>
					</tr>
				</thead>
				<tbody>
					{#each TUJUAN_TERUKUR as def, i (def.id)}
						{@const item = ttItem(def.id)}
						<tr class={item.selected ? 'bg-emerald-50/60' : ''}>
							<td class="border border-slate-300 px-2 py-1 align-top text-center font-semibold">
								{item.selected ? '☑' : '☐'}{i + 1}
							</td>
							<td class="border border-slate-300 px-2 py-1.5">
								<div class="font-semibold text-slate-900">{def.title}</div>
								<div class="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
									{#each def.subs as sub (sub.id)}
										<span
											class="text-[11px] {item.subs.includes(sub.id)
												? 'font-semibold text-slate-900'
												: 'text-slate-500'}"
										>
											{item.subs.includes(sub.id) ? '☑' : '☐'}
											{sub.label}{sub.inputId && item.inputs[sub.inputId]
												? `: ${item.inputs[sub.inputId]} ${sub.unit ?? ''}`
												: ''}
										</span>
									{/each}
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<!-- ======================= HALAMAN 3/3 ======================= -->
	<section class="print-page pt-6">
		{@render docHeader(3)}

		{@render sectionTitle('C. RENCANA KEPERAWATAN')}
		<div class="grid grid-cols-2 gap-x-5 mt-2">
			<div class="space-y-1">
				{#each kolomKiri as text (text)}
					<div class="text-[11px] flex gap-1.5 leading-snug">
						<span class={pengkajian.rencana_keperawatan.includes(text) ? 'text-slate-900 font-semibold' : 'text-slate-400'}
							>{pengkajian.rencana_keperawatan.includes(text) ? '☑' : '☐'}</span
						>
						<span class={pengkajian.rencana_keperawatan.includes(text) ? 'text-slate-900' : 'text-slate-400'}
							>{text}</span
						>
					</div>
				{/each}
			</div>
			<div class="space-y-1">
				{#each kolomKanan as text (text)}
					<div class="text-[11px] flex gap-1.5 leading-snug">
						<span class={pengkajian.rencana_keperawatan.includes(text) ? 'text-slate-900 font-semibold' : 'text-slate-400'}
							>{pengkajian.rencana_keperawatan.includes(text) ? '☑' : '☐'}</span
						>
						<span class={pengkajian.rencana_keperawatan.includes(text) ? 'text-slate-900' : 'text-slate-400'}
							>{text}</span
						>
					</div>
				{/each}
			</div>
		</div>

		{@render sectionTitle('PENGESAHAN')}
		<div class="flex flex-col sm:flex-row justify-between gap-4 mt-3">
			<div class="space-y-2 text-[12px]">
				{@render field('Tanggal pengkajian', dash(pengkajian.tanggal_pengkajian))}
				{@render field('Jam pengkajian', dash(pengkajian.jam_pengkajian))}
				{@render field('Nama perawat', dash(pengkajian.nama_perawat))}
			</div>
			<div class="text-center">
				<div class="text-[12px] text-slate-600 mb-1">Tanda Tangan Perawat</div>
				<div class="w-[200px] h-[90px] border border-slate-300 rounded-md flex items-center justify-center bg-white">
					{#if pengkajian.ttd_digital}
						<img src={pengkajian.ttd_digital} alt="Tanda tangan" class="max-h-[86px] max-w-[196px]" />
					{:else}
						<span class="text-[11px] text-slate-300">—</span>
					{/if}
				</div>
			</div>
		</div>

		<div class="mt-4 text-[10px] text-slate-400 border-t border-slate-200 pt-2">
			Dokumen dibuat: {pengkajian.created_at} • Terakhir diperbarui: {pengkajian.updated_at}
		</div>
	</section>
</div>
</div>
