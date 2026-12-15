<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import AppHeader from '#lib/components/AppHeader.svelte';
	import type { BodyMarker, Pengkajian } from '#lib/types/pengkajian';
	import {
		AKTIFITAS_SEHARI_HARI,
		AIRWAY,
		BREATHING,
		CIRCULATION_AKRAL,
		CIRCULATION_CRT,
		CIRCULATION_NADI_KEKUATAN,
		CIRCULATION_PERDARAHAN,
		CIRCULATION_WARNA_KULIT,
		DISABILITY_PUPIL,
		DISABILITY_RESPON,
		HUBUNGAN_KELUARGA,
		JATUH_INTERVENSI,
		MASALAH_KEPERAWATAN,
		NUTRISI_STATUS_GIZI,
		NYERI_FREKUENSI,
		NYERI_KUALITAS,
		NYERI_MENJALAR,
		RENCANA_KEPERAWATAN,
		SECONDARY_TEMUAN,
		STATUS_EKONOMI,
		STATUS_MENTAL,
		STATUS_PSIKOLOGI,
		TEMPAT_TINGGAL,
		TUJUAN_TERUKUR,
		painDescription
	} from '#lib/pengkajian-data';

	let {
		initial = null,
		mode = 'create',
		action = '?/save',
		errors = {}
	}: {
		initial?: Pengkajian | null;
		mode?: 'create' | 'edit';
		action?: string;
		errors?: Record<string, string>;
	} = $props();

	const isEdit = mode === 'edit';
	let serverErrors = $state<Record<string, string>>({});
	$effect(() => {
		serverErrors = errors ?? {};
	});

	// --- Wizard ---
	const steps = [
		{ n: 1, title: 'Primer & Nyeri', sub: 'ABCD & Skala Nyeri' },
		{ n: 2, title: 'Sekunder & Riwayat', sub: 'Anatomi & Psikososial' },
		{ n: 3, title: 'Fungsi, Jatuh & Gizi', sub: 'Risiko, IMT & Diagnosa' },
		{ n: 4, title: 'Masalah & Tujuan', sub: 'Diagnosa & Target' },
		{ n: 5, title: 'Rencana & TTD', sub: 'Intervensi & Pengesahan' }
	];
	let currentStep = $state(1);
	let isViewAll = $state(false);
	const padTime = (value: number) => String(value).padStart(2, '0');
	const defaultAssessmentDate = new Date();
	const defaultAssessmentDateValue = `${defaultAssessmentDate.getFullYear()}-${padTime(defaultAssessmentDate.getMonth() + 1)}-${padTime(defaultAssessmentDate.getDate())}`;
	const defaultAssessmentTimeValue = `${padTime(defaultAssessmentDate.getHours())}:${padTime(defaultAssessmentDate.getMinutes())}`;
	const assessmentDate = initial?.tanggal_pengkajian ?? (isEdit ? '' : defaultAssessmentDateValue);
	const assessmentTime = initial?.jam_pengkajian ?? (isEdit ? '' : defaultAssessmentTimeValue);

	function goToStep(step: number) {
		isViewAll = false;
		currentStep = step;
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
	}
	function changeStep(delta: number) {
		const next = currentStep + delta;
		if (next >= 1 && next <= 5) goToStep(next);
	}

	// --- Kalkulator GCS ---
	let gcsE = $state<number | null>(initial?.disability_gcs_e ?? null);
	let gcsV = $state<number | null>(initial?.disability_gcs_v ?? null);
	let gcsM = $state<number | null>(initial?.disability_gcs_m ?? null);
	const gcsTotal = $derived((Number(gcsE) || 0) + (Number(gcsV) || 0) + (Number(gcsM) || 0));

	// --- Skala Nyeri ---
	let nyeriAda = $state<'ya' | 'tidak'>(initial?.nyeri_ada ?? 'ya');
	let nyeriSkala = $state<number>(initial?.nyeri_skala ?? 0);

	// --- Nutrisi / IMT ---
	let nutTb = $state<number | null>(initial?.nutrisi_tb ?? null);
	let nutBb = $state<number | null>(initial?.nutrisi_bb ?? null);
	let nutImt = $state<string>(initial?.nutrisi_imt != null ? String(initial.nutrisi_imt) : '');
	function calcImt() {
		const t = Number(nutTb);
		const b = Number(nutBb);
		if (t > 0 && b > 0) nutImt = (b / ((t / 100) * (t / 100))).toFixed(1);
	}

	// --- Risiko Jatuh ---
	let jatuhQ1 = $state<string>(initial?.jatuh_3_bulan_terakhir ?? '');
	let jatuhQ2 = $state<string>(initial?.jatuh_alat_bantu ?? '');
	let jatuhQ3 = $state<string>(initial?.jatuh_kesulitan_berjalan ?? '');
	const fallRisk = $derived(
		[jatuhQ1, jatuhQ2, jatuhQ3].some((v) => v === 'Ya')
			? 'ya'
			: [jatuhQ1, jatuhQ2, jatuhQ3].some((v) => v === 'Tidak')
				? 'tidak'
				: 'belum'
	);

	// --- Riwayat alergi highlight ---
	let alergi = $state(initial?.riwayat_alergi ?? '');
	const hasAllergy = $derived(
		(() => {
			const c = alergi.trim().toLowerCase();
			return c !== '' && c !== 'tidak ada' && c !== 'tidak' && c !== '-';
		})()
	);

	// --- Anatomi markers ---
	let markers = $state<BodyMarker[]>(initial?.secondary_body_markers ?? []);
	let svgEl: SVGSVGElement | undefined = $state();
	function addMarker(e: MouseEvent) {
		if (!svgEl) return;
		const rect = svgEl.getBoundingClientRect();
		const x = (((e.clientX - rect.left) * 240) / rect.width).toFixed(1);
		const y = (((e.clientY - rect.top) * 120) / rect.height).toFixed(1);
		markers = [...markers, { id: Date.now(), x, y, side: Number(x) < 120 ? 'Muka' : 'Belakang' }];
	}
	function removeMarker(id: number, e?: Event) {
		e?.stopPropagation();
		markers = markers.filter((p) => p.id !== id);
	}

	// --- Tanda tangan digital ---
	let ttdDigital = $state(initial?.ttd_digital ?? '');
	let sigCanvas: HTMLCanvasElement | undefined = $state();
	let sigCtx: CanvasRenderingContext2D | null = null;
	let drawing = false;
	function sigPos(e: MouseEvent | Touch) {
		if (!sigCanvas) return { x: 0, y: 0 };
		const rect = sigCanvas.getBoundingClientRect();
		return {
			x: (e.clientX - rect.left) * (sigCanvas.width / rect.width),
			y: (e.clientY - rect.top) * (sigCanvas.height / rect.height)
		};
	}
	function startDraw(e: MouseEvent | TouchEvent) {
		if (!sigCtx) return;
		const t = 'touches' in e ? e.touches[0] : (e as MouseEvent);
		drawing = true;
		const p = sigPos(t);
		sigCtx.beginPath();
		sigCtx.moveTo(p.x, p.y);
	}
	function moveDraw(e: MouseEvent | TouchEvent) {
		if (!drawing || !sigCtx) return;
		if ('touches' in e) e.preventDefault();
		const t = 'touches' in e ? e.touches[0] : (e as MouseEvent);
		const p = sigPos(t);
		sigCtx.lineTo(p.x, p.y);
		sigCtx.stroke();
	}
	function stopDraw() {
		if (!drawing) return;
		drawing = false;
		if (sigCanvas) ttdDigital = sigCanvas.toDataURL();
	}
	function clearSignature() {
		if (sigCtx && sigCanvas) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
		ttdDigital = '';
	}
	onMount(() => {
		if (!sigCanvas) return;
		sigCtx = sigCanvas.getContext('2d');
		if (sigCtx) {
			sigCtx.strokeStyle = '#0f172a';
			sigCtx.lineWidth = 2;
			sigCtx.lineCap = 'round';
			sigCtx.lineJoin = 'round';
		}
		if (initial?.ttd_digital) {
			const img = new Image();
			img.onload = () => sigCtx?.drawImage(img, 0, 0, sigCanvas!.width, sigCanvas!.height);
			img.src = initial.ttd_digital;
		}
		window.addEventListener('mouseup', stopDraw);
		return () => window.removeEventListener('mouseup', stopDraw);
	});

	// --- Filter pencarian langkah 4 & 5 ---
	let q4 = $state('');
	let q5 = $state('');
	let rencanaSelected = $state<string[]>(initial?.rencana_keperawatan ?? []);
	const rkCounter = $derived(rencanaSelected.length);
	let masalahSelected = $state<string[]>(initial?.masalah_keperawatan ?? []);
	const filterS4 = (haystack: string) => haystack.toLowerCase().includes(q4.toLowerCase().trim());

	// --- Submit dengan pengawetan input saat validasi gagal ---
	const enhanceSubmit = () => async ({ result }: { result: { type: string; location?: string; data?: Record<string, unknown> } }) => {
		if (result.type === 'failure') {
			serverErrors = (result.data?.errors as Record<string, string>) ?? {};
			if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
			return;
		}
		if (result.type === 'error') {
			serverErrors = { _form: 'Terjadi kesalahan pada server. Silakan coba lagi.' };
			return;
		}
		if (result.type === 'redirect' && result.location) {
			await goto(result.location);
			return;
		}
		if (result.type === 'success') {
			await goto(window.location.pathname + (location.search.includes('edit=1') ? '' : '?saved=1'));
		}
	};

	// --- Interactive helpers (mode tablet) ---
	function toggleViewAll() {
		isViewAll = !isViewAll;
	}
	function resetForm(e: Event) {
		const form = e.currentTarget as HTMLButtonElement;
		const f = form.closest('form') as HTMLFormElement | null;
		if (!f) return;
		f.reset();
		nyeriAda = 'ya';
		nyeriSkala = 0;
		gcsE = gcsV = gcsM = null;
		nutTb = nutBb = null;
		nutImt = '';
		jatuhQ1 = jatuhQ2 = jatuhQ3 = '';
		alergi = '';
		markers = [];
		rencanaSelected = [];
		masalahSelected.length = 0;
		clearSignature();
	}


	function fillSample() {
		const f = document.getElementById('igdForm') as HTMLFormElement | null;
		if (!f) return;

		// Isi input biasa (text/number/date/time/textarea) — tidak terikat $state Svelte.
		const setV = (name: string, v: string) => {
			const el = f.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`);
			if (el) el.value = v;
		};
		// Radio biasa: pastikan hanya satu yang tercentang.
		const setRadio = (name: string, value: string) => {
			f.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((el) => {
				el.checked = el.value === value;
			});
		};
		// Checkbox biasa: centang tepat sesuai daftar, sisanya dilepas.
		const setCheck = (name: string, values: string[]) => {
			f.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((el) => {
				el.checked = values.includes(el.value);
			});
		};

		// --- Step 1: Identitas Pasien ---
		setV('nama_pasien', 'Tn. Budi Santoso');
		setRadio('jenis_kelamin', 'L');
		setV('tgl_lahir', '1982-08-14');
		setV('no_rm', '01-24-88-92');
		setV('nik', '3175041408820003');

		// --- Step 1: Primary Survey (Airway / Breathing / Circulation / Disability) ---
		setCheck('airway', ['Bebas']);
		setCheck('breathing', ['Spontan', 'Tachipneu', 'RR']);
		setV('breathing_rr', '26');
		setV('circulation_nadi', '104');
		setRadio('circulation_nadi_kekuatan', 'Kuat');
		setV('circulation_td', '135/85');
		setRadio('circulation_crt', '<2"');
		setRadio('circulation_warna_kulit', 'Normal');
		setRadio('circulation_perdarahan', 'Terkontrol');
		setRadio('circulation_akral', 'Hangat');
		setRadio('disability_respon', 'Alert');
		setRadio('disability_pupil', 'Isokor');
		setV('disability_reflek_cahaya_kanan', '+');
		setV('disability_reflek_cahaya_kiri', '+');
		gcsE = 4;
		gcsV = 5;
		gcsM = 6;
		setV('disability_suhu', '36.8');

		// --- Step 1: Pengkajian Nyeri ---
		nyeriAda = 'ya';
		nyeriSkala = 6;
		setV('nyeri_penyebab', 'Benturan akibat kecelakaan sepeda motor');
		setRadio('nyeri_kualitas', 'Nyeri tajam');
		setV('nyeri_lokasi', 'Lengan kanan bawah');
		setRadio('nyeri_menjalar', 'Tidak');
		setV('nyeri_lama', '± 30 menit SMRS');
		setRadio('nyeri_frekuensi', 'Terus menerus');
		setV('nyeri_pemicu', 'Saat lengan kanan digerakkan');
		setV('nyeri_pengurang', 'Imobilisasi / diistirahatkan');

		// --- Step 2: Secondary Survey, Keluhan & Riwayat ---
		setCheck('secondary_temuan', ['Nyeri', 'Keterbatasan gerak', 'Abrasi', 'Laserasi']);
		setV('secondary_temuan_lainnya', '');
		markers = [
			{ id: 1, x: '31.0', y: '52.0', side: 'Muka' },
			{ id: 2, x: '47.0', y: '94.0', side: 'Muka' }
		];
		setV(
			'keluhan_saat_ini',
			'Pasien datang diantar ambulans dengan keluhan nyeri pada lengan kanan bawah dan luka lecet pada tungkai kanan setelah terjatuh dari sepeda motor ± 30 menit SMRS. Pasien sadar penuh, tidak ada muntah.'
		);
		setV('riwayat_penyakit_dahulu', 'Hipertensi terkontrol');
		alergi = 'Alergi Obat Golongan Penisilin';

		// --- Step 2: Riwayat Psikososial & Spiritual ---
		setCheck('status_psikologi', ['Cemas']);
		setV('status_psikologi_lainnya', '');
		setCheck('status_mental', ['Sadar dan orientasi baik']);
		setV('status_mental_masalah_detail', '');
		setV('status_mental_kekerasan_detail', '');
		setRadio('hubungan_keluarga', 'Baik');
		setRadio('tempat_tinggal', 'Rumah');
		setV('tempat_tinggal_lainnya', '');
		setV('kerabat_nama', 'Ny. Siti Aminah');
		setV('kerabat_hubungan', 'Istri');
		setV('kerabat_telepon', '0812-8899-4411');
		setRadio('status_ekonomi', 'Jaminan');
		setV('status_ekonomi_lainnya', '');
		setV('kegiatan_keagamaan', 'Sholat 5 waktu');
		setV('kegiatan_spiritual_perawatan', 'Bimbingan doa selama perawatan');
		setV('nilai_budaya_kepercayaan', 'Tidak ada pantangan medis khusus');

		// --- Step 3: Fungsi, Risiko Jatuh, Nutrisi & Diagnosa ---
		setRadio('aktifitas_sehari_hari', 'Dengan bantuan');
		jatuhQ1 = 'Tidak';
		jatuhQ2 = 'Tidak';
		jatuhQ3 = 'Ya';
		setCheck('jatuh_intervensi', [...JATUH_INTERVENSI]);
		nutTb = 170;
		nutBb = 68;
		calcImt();
		setV('nutrisi_lila', '28');
		setRadio('nutrisi_status_gizi', 'Baik');
		setV('diagnosa_medis', 'Suspek Fraktur Radius Dextra Tertutup + Vulnus Excoriatum');

		// --- Step 4: Masalah Keperawatan & Tujuan Terukur ---
		masalahSelected = ['Gangguan rasa nyaman nyeri', 'Risiko/ aktual infeksi'];
		setCheck('tt_main', ['tt_7', 'tt_11']);
		setCheck('tt_sub', ['tt_7a', 'tt_7b', 'tt_7c', 'tt_11a', 'tt_11c']);
		setV('tt_input_tt_5a_td', '135/85');
		setV('tt_input_tt_5b_nadi', '104');
		setV('tt_input_tt_6d_td', '135/85');
		setV('tt_input_tt_8b_nadi', '104');

		// --- Step 5: Rencana Keperawatan & Pengesahan ---
		rencanaSelected = [10, 15, 23, 24, 28, 30, 35, 36, 37, 43].map(
			(n) => RENCANA_KEPERAWATAN[n - 1]
		);
		const now = new Date();
		const pad = (n: number) => String(n).padStart(2, '0');
		setV(
			'tanggal_pengkajian',
			`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
		);
		setV('jam_pengkajian', `${pad(now.getHours())}:${pad(now.getMinutes())}`);
		setV('nama_perawat', 'Ns. Rina Marlina, S.Kep');
	}
</script>

<AppHeader current="input" progress={isViewAll ? 100 : currentStep * 20}>
	{#snippet actions()}
		<button
			type="button"
			onclick={toggleViewAll}
			class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium border border-white/20 transition cursor-pointer"
		>
			{isViewAll ? 'Mode Bertahap (Wizard)' : 'Lihat Semua Bagian'}
		</button>
		<button
			type="button"
			onclick={fillSample}
			class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-semibold shadow-sm transition cursor-pointer"
		>
			Isi Contoh Data
		</button>
		<button
			type="button"
			onclick={resetForm}
			class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-medium transition cursor-pointer"
		>
			Reset
		</button>
	{/snippet}
</AppHeader>

<main class="max-w-6xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-5 flex-1">
	{#if serverErrors._form}
		<div class="mb-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-sm px-4 py-3">
			{serverErrors._form}
		</div>
	{/if}
	{#if Object.keys(serverErrors).some((k) => k !== '_form')}
		<div class="mb-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-sm px-4 py-3">
			<strong>Periksa kembali isian berikut:</strong>
			<ul class="list-disc pl-5 mt-1">
				{#each Object.entries(serverErrors) as [k, v]}
					{#if k !== '_form'}<li>{v}</li>{/if}
				{/each}
			</ul>
		</div>
	{/if}

	<form id="igdForm" method="POST" {action} autocomplete="off" use:enhance={enhanceSubmit} class:view-all-mode={isViewAll}>
		<!-- IDENTITAS PASIEN -->
		<section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 mb-5">
			<div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
				<div class="flex items-center gap-2">
					<span class="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
					<h2 class="font-bold text-slate-800 text-sm sm:text-base">Identitas Pasien</h2>
				</div>
				<span class="text-xs text-slate-500">Wajib diisi untuk rekam medis</span>
			</div>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
				<div class="lg:col-span-4">
					<label for="nama_pasien" class="block text-xs font-semibold text-slate-600 mb-1"
						>Nama Lengkap Pasien <span class="text-rose-600">*</span></label
					>
					<input
						type="text"
						id="nama_pasien"
						name="nama_pasien"
						required
						value={initial?.nama_pasien ?? ''}
						placeholder="Contoh: Tn. Budi Santoso"
						class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition"
					/>
				</div>
				<div class="lg:col-span-2">
					<span class="block text-xs font-semibold text-slate-600 mb-1">Jenis Kelamin</span>
					<div class="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
						<label class="chip-option cursor-pointer">
							<input type="radio" name="jenis_kelamin" value="L" checked={initial?.jenis_kelamin === 'L'} class="hidden" />
							<div class="chip-box text-center py-1.5 rounded-lg text-xs font-semibold text-slate-600 transition">
								Laki-laki (L)
							</div>
						</label>
						<label class="chip-option cursor-pointer">
							<input type="radio" name="jenis_kelamin" value="P" checked={initial?.jenis_kelamin === 'P'} class="hidden" />
							<div class="chip-box text-center py-1.5 rounded-lg text-xs font-semibold text-slate-600 transition">
								Perempuan (P)
							</div>
						</label>
					</div>
				</div>
				<div class="lg:col-span-2">
					<label for="tgl_lahir" class="block text-xs font-semibold text-slate-600 mb-1">Tanggal Lahir</label>
					<input
						type="date"
						id="tgl_lahir"
						name="tgl_lahir"
						value={initial?.tgl_lahir ?? ''}
						class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition"
					/>
				</div>
				<div class="lg:col-span-2">
					<label for="no_rm" class="block text-xs font-semibold text-slate-600 mb-1"
						>No. Rekam Medis (RM) <span class="text-rose-600">*</span></label
					>
					<input
						type="text"
						id="no_rm"
						name="no_rm"
						required
						value={initial?.no_rm ?? ''}
						placeholder="00-00-00-00"
						class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition"
					/>
				</div>
				<div class="lg:col-span-2">
					<label for="nik" class="block text-xs font-semibold text-slate-600 mb-1">NIK</label>
					<input
						type="text"
						id="nik"
						name="nik"
						maxlength="16"
						inputmode="numeric"
						value={initial?.nik ?? ''}
						placeholder="16 digit NIK"
						class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition"
					/>
					{#if serverErrors.nik}<p class="text-[11px] text-rose-600 mt-1">{serverErrors.nik}</p>{/if}
				</div>
			</div>
		</section>

		<!-- NAVIGASI LANGKAH -->
		<nav
			class="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 mb-4 {isViewAll
				? 'opacity-50 pointer-events-none'
				: ''}"
		>
			<!-- Mobile: indikator titik + judul langkah aktif (ringkas) -->
			<div class="flex sm:hidden items-center gap-2 px-1">
				<div class="flex items-center gap-1 shrink-0">
					{#each steps as s (s.n)}
						<button
							type="button"
							onclick={() => goToStep(s.n)}
							aria-label="Langkah {s.n}: {s.title}"
							class="w-7 h-7 rounded-full text-[11px] font-bold transition cursor-pointer {currentStep === s.n
								? 'bg-teal-600 text-white shadow-sm'
								: currentStep > s.n
									? 'bg-teal-100 text-teal-700'
									: 'bg-slate-200 text-slate-500'}"
						>
							{s.n}
						</button>
					{/each}
				</div>
				<div class="min-w-0 flex-1 text-right">
					<div class="text-[11px] font-bold text-slate-800 leading-tight truncate">
						{steps[currentStep - 1].title}
					</div>
					<div class="text-[10px] text-slate-500 leading-tight truncate">
						{steps[currentStep - 1].sub}
					</div>
				</div>
			</div>

			<!-- Tablet & desktop: tab lengkap -->
			<div class="hidden sm:flex items-center gap-1.5">
				{#each steps as s (s.n)}
					<button
						type="button"
						onclick={() => goToStep(s.n)}
						class="flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition cursor-pointer border {currentStep === s.n
							? 'bg-teal-50 border-teal-600 text-teal-900 shadow-2xs'
							: 'hover:bg-slate-50 border-transparent text-slate-600'}"
					>
						<span
							class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 {currentStep === s.n
								? 'bg-teal-600 text-white'
								: 'bg-slate-200 text-slate-700'}">{s.n}</span
						>
						<div>
							<div class="text-xs font-bold leading-tight">{s.title}</div>
							<div class="text-[10px] {currentStep === s.n ? 'text-teal-700' : 'text-slate-500'}">{s.sub}</div>
						</div>
					</button>
				{/each}
			</div>
		</nav>

		<!-- ======================= LANGKAH 1 ======================= -->
		<div id="step-1" class="step-panel {currentStep === 1 ? 'active' : ''} space-y-5">
			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
					<div>
						<span class="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">A. Pengkajian</span>
						<h3 class="text-lg font-bold text-slate-800 mt-1">1. Primary Survey (ABCD)</h3>
					</div>
					<span class="text-xs text-slate-500">Pilih kondisi yang sesuai pada setiap parameter</span>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<!-- AIRWAY -->
					<div class="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
						<div class="flex items-center gap-2 mb-3">
							<span class="w-7 h-7 rounded-lg bg-sky-600 text-white font-bold text-xs flex items-center justify-center">A</span>
							<div>
								<h4 class="font-bold text-slate-800 text-sm">Airway (Jalan Napas)</h4>
								<p class="text-[11px] text-slate-500">Kepatenan jalan napas pasien</p>
							</div>
						</div>
						<div class="grid grid-cols-2 gap-2">
							{#each AIRWAY as label}
								<label class="chip-option cursor-pointer">
									<input type="checkbox" name="airway" value={label} checked={(initial?.airway ?? []).includes(label)} class="hidden" />
									<div class="chip-box flex items-center gap-2 text-xs py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:border-teal-400 transition">
										<span class="chip-check w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] shrink-0">●</span>
										<span class="leading-snug">{label}</span>
									</div>
								</label>
							{/each}
						</div>
					</div>

					<!-- BREATHING -->
					<div class="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
						<div class="flex items-center gap-2 mb-3">
							<span class="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold text-xs flex items-center justify-center">B</span>
							<div>
								<h4 class="font-bold text-slate-800 text-sm">Breathing (Pernapasan)</h4>
								<p class="text-[11px] text-slate-500">Pola dan frekuensi napas</p>
							</div>
						</div>
						<div class="grid grid-cols-2 gap-2">
							{#each BREATHING as label}
								<label class="chip-option cursor-pointer">
									<input type="checkbox" name="breathing" value={label} checked={(initial?.breathing ?? []).includes(label)} class="hidden" />
									<div class="chip-box flex items-center gap-2 text-xs py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:border-teal-400 transition">
										<span class="chip-check w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] shrink-0">●</span>
										<span class="leading-snug">{label}</span>
									</div>
								</label>
							{/each}
						</div>
						<div class="mt-2.5 pt-2.5 border-t border-slate-200 flex items-center gap-2">
							<label class="chip-option inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
								<input type="checkbox" name="breathing" value="RR" checked={(initial?.breathing ?? []).includes('RR')} class="w-4 h-4 accent-teal-600 rounded" />
								<span>Frekuensi Napas (RR):</span>
							</label>
							<div class="flex items-center bg-white border border-slate-300 rounded-lg px-2.5 py-1">
								<input
									type="number"
									name="breathing_rr"
									value={initial?.breathing_rr ?? ''}
									placeholder="20"
									class="w-14 text-sm font-semibold text-center outline-none"
								/>
								<span class="text-xs text-slate-500 ml-1">x/menit</span>
							</div>
						</div>
					</div>

					<!-- CIRCULATION -->
					<div class="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
						<div class="flex items-center gap-2">
							<span class="w-7 h-7 rounded-lg bg-rose-600 text-white font-bold text-xs flex items-center justify-center">C</span>
							<div>
								<h4 class="font-bold text-slate-800 text-sm">Circulation (Sirkulasi)</h4>
								<p class="text-[11px] text-slate-500">Hemodinamik, perfusi & perdarahan</p>
							</div>
						</div>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
							<div class="bg-white p-2.5 rounded-xl border border-slate-200">
								<label for="circulation_nadi" class="block text-[11px] font-semibold text-slate-500 mb-1">Nadi (x/menit)</label>
								<div class="flex items-center gap-1.5">
									<input
										type="number"
										id="circulation_nadi"
										name="circulation_nadi"
										value={initial?.circulation_nadi ?? ''}
										placeholder="80"
										class="w-full border border-slate-300 rounded-lg px-2 py-1 text-sm font-semibold outline-none focus:border-teal-600"
									/>
									<span class="text-xs text-slate-500 shrink-0">x/mnt</span>
								</div>
								<div class="flex gap-1.5 mt-2">
									{#each CIRCULATION_NADI_KEKUATAN as label}
										<label class="chip-option flex-1 cursor-pointer">
											<input type="radio" name="circulation_nadi_kekuatan" value={label} checked={initial?.circulation_nadi_kekuatan === label} class="hidden" />
											<div class="chip-box text-center text-xs py-1 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
										</label>
									{/each}
								</div>
							</div>
							<div class="bg-white p-2.5 rounded-xl border border-slate-200 space-y-2">
								<div>
									<label for="circulation_td" class="block text-[11px] font-semibold text-slate-500 mb-1">Tekanan Darah (TD)</label>
									<div class="flex items-center gap-1.5">
										<input
											type="text"
											id="circulation_td"
											name="circulation_td"
											value={initial?.circulation_td ?? ''}
											placeholder="120/80"
											class="w-full border border-slate-300 rounded-lg px-2 py-1 text-sm font-semibold outline-none focus:border-teal-600"
										/>
										<span class="text-xs text-slate-500 shrink-0">mmHG</span>
									</div>
								</div>
								<div>
									<span class="block text-[11px] font-semibold text-slate-500 mb-1">CRT (Capillary Refill)</span>
									<div class="flex gap-1.5">
										{#each CIRCULATION_CRT as label}
											<label class="chip-option flex-1 cursor-pointer">
												<input type="radio" name="circulation_crt" value={label} checked={initial?.circulation_crt === label} class="hidden" />
												<div class="chip-box text-center text-xs py-1 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
											</label>
										{/each}
									</div>
								</div>
							</div>
						</div>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
							<div class="bg-white p-2.5 rounded-xl border border-slate-200">
								<span class="block text-[11px] font-semibold text-slate-500 mb-1.5">Warna Kulit</span>
								<div class="flex flex-wrap gap-1.5">
									{#each CIRCULATION_WARNA_KULIT as label}
										<label class="chip-option flex-1 cursor-pointer">
											<input type="radio" name="circulation_warna_kulit" value={label} checked={initial?.circulation_warna_kulit === label} class="hidden" />
											<div class="chip-box text-center text-xs py-1 px-2 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
										</label>
									{/each}
								</div>
							</div>
							<div class="bg-white p-2.5 rounded-xl border border-slate-200">
								<span class="block text-[11px] font-semibold text-slate-500 mb-1.5">Akral</span>
								<div class="flex gap-1.5">
									{#each CIRCULATION_AKRAL as label}
										<label class="chip-option flex-1 cursor-pointer">
											<input type="radio" name="circulation_akral" value={label} checked={initial?.circulation_akral === label} class="hidden" />
											<div class="chip-box text-center text-xs py-1 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
										</label>
									{/each}
								</div>
							</div>
						</div>
						<div class="bg-white p-2.5 rounded-xl border border-slate-200">
							<span class="block text-[11px] font-semibold text-slate-500 mb-1.5">Perdarahan</span>
							<div class="grid grid-cols-3 gap-1.5">
								{#each CIRCULATION_PERDARAHAN as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="circulation_perdarahan" value={label} checked={initial?.circulation_perdarahan === label} class="hidden" />
										<div class="chip-box text-center text-xs py-1.5 px-1 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
						</div>
					</div>

					<!-- DISABILITY -->
					<div class="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
						<div class="flex items-center gap-2">
							<span class="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">D</span>
							<div>
								<h4 class="font-bold text-slate-800 text-sm">Disability (Neurologis)</h4>
								<p class="text-[11px] text-slate-500">Kesadaran, pupil, GCS & suhu tubuh</p>
							</div>
						</div>
						<div class="bg-white p-2.5 rounded-xl border border-slate-200">
							<span class="block text-[11px] font-semibold text-slate-500 mb-1.5">Respon</span>
							<div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
								{#each DISABILITY_RESPON as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="disability_respon" value={label} checked={initial?.disability_respon === label} class="hidden" />
										<div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
						</div>
						<div class="bg-white p-2.5 rounded-xl border border-slate-200">
							<span class="block text-[11px] font-semibold text-slate-500 mb-1.5">Pupil</span>
							<div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
								{#each DISABILITY_PUPIL as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="disability_pupil" value={label} checked={initial?.disability_pupil === label} class="hidden" />
										<div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
						</div>
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
							<div class="bg-white p-2.5 rounded-xl border border-slate-200">
								<span class="block text-[11px] font-semibold text-slate-500 mb-1">Reflek Cahaya (K / Ka)</span>
								<div class="flex items-center gap-1">
									<input
										type="text"
										name="disability_reflek_cahaya_kiri"
										value={initial?.disability_reflek_cahaya_kiri ?? ''}
										placeholder="+"
										class="w-full border border-slate-300 rounded-lg py-1 text-center text-sm font-semibold outline-none focus:border-teal-600"
									/>
									<span class="text-slate-400 font-bold">/</span>
									<input
										type="text"
										name="disability_reflek_cahaya_kanan"
										value={initial?.disability_reflek_cahaya_kanan ?? ''}
										placeholder="+"
										class="w-full border border-slate-300 rounded-lg py-1 text-center text-sm font-semibold outline-none focus:border-teal-600"
									/>
								</div>
							</div>
							<div class="bg-white p-2.5 rounded-xl border border-slate-200">
								<div class="flex items-center justify-between mb-1">
									<span class="text-[11px] font-semibold text-slate-500">GCS (E-V-M)</span>
									<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700"
										>Total: {gcsTotal > 0 ? gcsTotal : '-'}</span
									>
								</div>
								<div class="grid grid-cols-3 gap-1">
									<input type="number" min="1" max="4" bind:value={gcsE} name="disability_gcs_e" placeholder="E" class="w-full border border-slate-300 rounded-lg py-1 text-center text-xs font-bold outline-none focus:border-teal-600" />
									<input type="number" min="1" max="5" bind:value={gcsV} name="disability_gcs_v" placeholder="V" class="w-full border border-slate-300 rounded-lg py-1 text-center text-xs font-bold outline-none focus:border-teal-600" />
									<input type="number" min="1" max="6" bind:value={gcsM} name="disability_gcs_m" placeholder="M" class="w-full border border-slate-300 rounded-lg py-1 text-center text-xs font-bold outline-none focus:border-teal-600" />
								</div>
							</div>
							<div class="bg-white p-2.5 rounded-xl border border-slate-200">
								<label for="disability_suhu" class="block text-[11px] font-semibold text-slate-500 mb-1">Suhu Tubuh</label>
								<div class="flex items-center gap-1">
									<input
										type="number"
										step="0.1"
										id="disability_suhu"
										name="disability_suhu"
										value={initial?.disability_suhu ?? ''}
										placeholder="36.5"
										class="w-full border border-slate-300 rounded-lg px-2 py-1 text-sm font-semibold text-center outline-none focus:border-teal-600"
									/>
									<span class="text-xs font-semibold text-slate-500">°C</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- PENGKAJIAN NYERI -->
			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
					<div>
						<h3 class="text-lg font-bold text-slate-800">Pengkajian Nyeri</h3>
						<p class="text-xs text-slate-500">Bantu pasien menggambarkan keluhan nyeri yang dirasakan</p>
					</div>
					<div class="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
						<span class="text-xs font-semibold text-slate-700 px-2">1. Apakah ada nyeri?</span>
						<label class="chip-option cursor-pointer">
							<input type="radio" name="nyeri_ada" value="ya" bind:group={nyeriAda} class="hidden" />
							<div class="chip-box px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 bg-white transition">Ya</div>
						</label>
						<label class="chip-option cursor-pointer">
							<input type="radio" name="nyeri_ada" value="tidak" bind:group={nyeriAda} class="hidden" />
							<div class="chip-box px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 transition">Tidak</div>
						</label>
					</div>
				</div>

				<div class="space-y-4 transition-opacity duration-200 {nyeriAda === 'tidak' ? 'opacity-45' : ''}">
					<div class="rounded-xl bg-gradient-to-r from-emerald-50/70 via-amber-50/70 to-rose-50/70 border border-slate-200 p-4">
						<div class="flex flex-wrap items-center justify-between gap-2 mb-2">
							<span class="text-xs font-bold text-slate-700">5. Skala Nyeri (0 - 10)</span>
							<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-emerald-700">
								<span>{nyeriSkala === 0 ? '😊' : nyeriSkala <= 3 ? '🙂' : nyeriSkala <= 6 ? '😣' : nyeriSkala <= 9 ? '😫' : '😭'}</span>
								<span>Skor: {nyeriSkala} — {painDescription(nyeriSkala)}</span>
							</div>
						</div>
						<input type="range" name="nyeri_skala" min="0" max="10" bind:value={nyeriSkala} class="w-full pain-slider my-2" />
						<div class="flex justify-between text-[10px] font-semibold text-slate-500 px-1">
							<span>0 (Tidak Nyeri)</span><span>2</span><span>4 (Sedang)</span><span>6</span><span>8 (Berat)</span><span>10 (Sangat Berat)</span>
						</div>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<label for="nyeri_penyebab" class="block text-xs font-semibold text-slate-700 mb-1">2. Penyebab timbul nyeri</label>
							<input type="text" id="nyeri_penyebab" name="nyeri_penyebab" value={initial?.nyeri_penyebab ?? ''} placeholder="Contoh: Benturan, luka sayat, nyeri dada..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
						</div>
						<div>
							<label for="nyeri_lama" class="block text-xs font-semibold text-slate-700 mb-1">6. Lama nyeri</label>
							<input type="text" id="nyeri_lama" name="nyeri_lama" value={initial?.nyeri_lama ?? ''} placeholder="Contoh: ± 30 menit sebelum masuk RS" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
						</div>
						<div>
							<span class="block text-xs font-semibold text-slate-700 mb-1.5">3. Kualitas Nyeri</span>
							<div class="grid grid-cols-3 gap-2">
								{#each NYERI_KUALITAS as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="nyeri_kualitas" value={label} checked={initial?.nyeri_kualitas === label} class="hidden" />
										<div class="chip-box text-center text-xs py-2 px-1 rounded-xl border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
						</div>
						<div>
							<span class="block text-xs font-semibold text-slate-700 mb-1.5">7. Frekuensi nyeri</span>
							<div class="grid grid-cols-3 gap-2">
								{#each NYERI_FREKUENSI as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="nyeri_frekuensi" value={label} checked={initial?.nyeri_frekuensi === label} class="hidden" />
										<div class="chip-box text-center text-xs py-2 px-1 rounded-xl border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
						</div>
						<div class="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
							<div class="sm:col-span-2">
								<label for="nyeri_lokasi" class="block text-xs font-semibold text-slate-700 mb-1">4. Lokasi nyeri</label>
								<input type="text" id="nyeri_lokasi" name="nyeri_lokasi" value={initial?.nyeri_lokasi ?? ''} placeholder="Bagian tubuh yang terasa nyeri" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
							</div>
							<div>
								<span class="block text-xs font-semibold text-slate-700 mb-1">Menjalar?</span>
								<div class="grid grid-cols-2 gap-2">
									{#each NYERI_MENJALAR as label}
										<label class="chip-option cursor-pointer">
											<input type="radio" name="nyeri_menjalar" value={label} checked={initial?.nyeri_menjalar === label} class="hidden" />
											<div class="chip-box text-center text-xs py-2 rounded-xl border border-slate-200 bg-slate-50">{label}</div>
										</label>
									{/each}
								</div>
							</div>
						</div>
						<div>
							<label for="nyeri_pemicu" class="block text-xs font-semibold text-slate-700 mb-1">8. Faktor-faktor pemicu / yang memperberat</label>
							<input type="text" id="nyeri_pemicu" name="nyeri_pemicu" value={initial?.nyeri_pemicu ?? ''} placeholder="Contoh: Saat bergerak, menarik napas dalam" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
						</div>
						<div>
							<label for="nyeri_pengurang" class="block text-xs font-semibold text-slate-700 mb-1">9. Faktor-faktor yang mengurangi / menghilangkan nyeri</label>
							<input type="text" id="nyeri_pengurang" name="nyeri_pengurang" value={initial?.nyeri_pengurang ?? ''} placeholder="Contoh: Istirahat, kompres, posisi setengah duduk" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- ======================= LANGKAH 2 ======================= -->
		<div id="step-2" class="step-panel {currentStep === 2 ? 'active' : ''} space-y-5">
			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<div class="mb-4 pb-3 border-b border-slate-100">
					<h3 class="text-lg font-bold text-slate-800">2. Secondary Survey</h3>
					<p class="text-xs text-slate-500">Klik pada gambar anatomi untuk menandai lokasi luka/cedera, lalu pilih kondisi klinis</p>
				</div>
				<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
					<div class="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200 p-4 flex flex-col items-center">
						<div class="w-full flex justify-around text-xs font-bold text-slate-700 mb-2">
							<span>MUKA (Depan)</span><span>BELAKANG</span>
						</div>
						<div class="bg-white rounded-xl border border-slate-200 p-2 shadow-xs cursor-crosshair select-none">
							<svg
								bind:this={svgEl}
								class="w-full max-w-[270px] h-auto"
								viewBox="0 0 240 120"
								xmlns="http://www.w3.org/2000/svg"
								onclick={addMarker}
								role="img"
								aria-label="Diagram anatomi penanda cedera"
							>
								<g stroke="#334155" stroke-width="1" fill="#f8fafc">
									<ellipse cx="60" cy="14" rx="8" ry="10" />
									<path d="M56,23 L56,29 L64,29 L64,23" />
									<path d="M56,29 C46,30 40,33 38,39 L24,62 L20,66 L23,68 L28,63 L41,44 L43,62 L41,85 L43,113 L51,113 L55,83 L59,66 L61,66 L65,83 L69,113 L77,113 L79,85 L77,62 L79,44 L92,63 L97,68 L100,66 L96,62 L82,39 C80,33 74,30 64,29 Z" />
									<path d="M47,42 Q53,46 59,43 M61,43 Q67,46 73,42" fill="none" stroke-width="0.6" />
									<circle cx="51" cy="40" r="0.8" fill="#334155" />
									<circle cx="69" cy="40" r="0.8" fill="#334155" />
									<circle cx="60" cy="55" r="0.8" fill="#334155" />
									<path d="M44,62 Q60,68 76,62" fill="none" stroke-width="0.6" />
								</g>
								<g stroke="#334155" stroke-width="1" fill="#f8fafc">
									<ellipse cx="180" cy="14" rx="8" ry="10" />
									<path d="M172,13 C172,6 188,6 188,13" fill="#e2e8f0" stroke-width="0.6" />
									<path d="M176,23 L176,29 L184,29 L184,23" />
									<path d="M176,29 C166,30 160,33 158,39 L144,62 L140,66 L143,68 L148,63 L161,44 L163,62 L161,85 L163,113 L171,113 L175,83 L179,66 L181,66 L185,83 L189,113 L197,113 L199,85 L197,62 L199,44 L212,63 L217,68 L220,66 L216,62 L202,39 C200,33 194,30 184,29 Z" />
									<line x1="180" y1="29" x2="180" y2="63" stroke-width="0.6" stroke-dasharray="2,1" />
									<path d="M167,38 Q173,44 176,37 M184,37 Q187,44 193,38" fill="none" stroke-width="0.6" />
									<path d="M163,62 Q171,69 180,64 Q189,69 197,62" fill="none" stroke-width="0.6" />
								</g>
								<g>
									{#each markers as pt, idx (pt.id)}
										<g style="cursor:pointer" onclick={(e) => removeMarker(pt.id, e)}>
											<circle cx={pt.x} cy={pt.y} r="6" fill="#dc2626" stroke="#ffffff" stroke-width="1.2" />
											<text x={pt.x} y={Number(pt.y) + 2.5} text-anchor="middle" fill="#ffffff" font-size="7" font-weight="bold">{idx + 1}</text>
										</g>
									{/each}
								</g>
							</svg>
						</div>
						<div class="w-full mt-2.5 flex items-center justify-between text-xs">
							<span class="text-slate-500">Titik ditandai: <strong class="text-rose-600">{markers.length}</strong></span>
							<button type="button" onclick={() => (markers = [])} class="text-rose-600 hover:underline font-medium cursor-pointer">Hapus Semua Titik</button>
						</div>
						<div class="w-full flex flex-wrap gap-1.5 mt-2">
							{#each markers as pt, idx (pt.id)}
								<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-medium">
									#{idx + 1} ({pt.side})
									<button type="button" onclick={(e) => removeMarker(pt.id, e)} class="font-bold hover:text-rose-950 cursor-pointer">×</button>
								</span>
							{/each}
						</div>
					</div>

					<div class="lg:col-span-7 space-y-3">
						<span class="block text-xs font-bold text-slate-700">Temuan Pemeriksaan Fisik / Cedera:</span>
						<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
							{#each SECONDARY_TEMUAN as label}
								<label class="chip-option cursor-pointer">
									<input type="checkbox" name="secondary_temuan" value={label} checked={(initial?.secondary_temuan ?? []).includes(label)} class="hidden" />
									<div class="chip-box flex items-center gap-2 text-xs py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:border-teal-400 transition">
										<span class="chip-check w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] shrink-0">●</span>
										<span class="leading-snug">{label}</span>
									</div>
								</label>
							{/each}
						</div>
						<div class="pt-1">
							<label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1.5 cursor-pointer">
								<span>Lainnya (Sebutkan):</span>
							</label>
							<input type="text" name="secondary_temuan_lainnya" value={initial?.secondary_temuan_lainnya ?? ''} placeholder="Tuliskan temuan lain bila ada..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
						</div>
					</div>
				</div>
			</div>

			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
				<h3 class="text-base font-bold text-slate-800 pb-2 border-b border-slate-100">a. Keluhan Saat Ini & Riwayat Medis</h3>
				<div>
					<label for="keluhan_saat_ini" class="block text-xs font-semibold text-slate-700 mb-1">Keluhan saat ini / mekanisme kejadian</label>
					<textarea id="keluhan_saat_ini" name="keluhan_saat_ini" rows="3" placeholder="Jelaskan keluhan utama pasien atau kronologi/mekanisme kejadian..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none">{initial?.keluhan_saat_ini ?? ''}</textarea>
				</div>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label for="riwayat_penyakit_dahulu" class="block text-xs font-semibold text-slate-700 mb-1">Riwayat Penyakit Dahulu</label>
						<textarea id="riwayat_penyakit_dahulu" name="riwayat_penyakit_dahulu" rows="2" placeholder="Contoh: Hipertensi, Diabetes Melitus, Asma, atau Tidak ada" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none">{initial?.riwayat_penyakit_dahulu ?? ''}</textarea>
					</div>
					<div>
						<label for="riwayat_alergi" class="text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
							<span>Riwayat Alergi</span>
							{#if hasAllergy}
								<span class="text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">⚠️ Perhatian Alergi</span>
							{/if}
						</label>
						<textarea
							id="riwayat_alergi"
							name="riwayat_alergi"
							rows="2"
							bind:value={alergi}
							placeholder="Sebutkan alergi obat/makanan, atau ketik 'Tidak ada'"
							class="w-full rounded-xl border px-3 py-2 text-sm focus:border-teal-600 outline-none transition {hasAllergy ? 'border-rose-400 bg-rose-50/50' : 'border-slate-300'}"
						></textarea>
					</div>
				</div>
			</div>

			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-5">
				<h3 class="text-base font-bold text-slate-800 pb-2 border-b border-slate-100">b. Riwayat Psikososial dan Spiritual</h3>
				<div class="space-y-2">
					<span class="block text-xs font-bold text-slate-700">1) Status Psikologi</span>
					<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
						{#each STATUS_PSIKOLOGI as label}
							<label class="chip-option cursor-pointer">
								<input type="checkbox" name="status_psikologi" value={label} checked={(initial?.status_psikologi ?? []).includes(label)} class="hidden" />
								<div class="chip-box flex items-center gap-2 text-xs py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:border-teal-400 transition">
									<span class="chip-check w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] shrink-0">●</span>
									<span class="leading-snug">{label}</span>
								</div>
							</label>
						{/each}
					</div>
					<div class="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
						<span class="text-xs font-medium text-slate-700 shrink-0">Lainnya, Sebutkan:</span>
						<input type="text" name="status_psikologi_lainnya" value={initial?.status_psikologi_lainnya ?? ''} placeholder="Keterangan status psikologi lainnya..." class="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 outline-none" />
					</div>
				</div>

				<div class="space-y-2 pt-3 border-t border-slate-100">
					<span class="block text-xs font-bold text-slate-700">2) Status Mental</span>
					<div class="flex flex-wrap gap-2">
						{#each STATUS_MENTAL as label}
							<label class="chip-option block cursor-pointer">
								<input type="checkbox" name="status_mental" value={label} checked={(initial?.status_mental ?? []).includes(label)} class="hidden" />
								<div class="chip-box inline-flex items-center gap-2 text-xs py-2 px-3 rounded-xl border border-slate-200 bg-slate-50">
									<span class="chip-check w-4 h-4 rounded border border-slate-400 flex items-center justify-center text-[10px]">✓</span>
									<span>{label}</span>
								</div>
							</label>
						{/each}
					</div>
					<div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
						<div>
							<label for="status_mental_masalah_detail" class="block text-xs font-medium text-slate-700 mb-1">Ada masalah perilaku, Sebutkan:</label>
							<input type="text" id="status_mental_masalah_detail" name="status_mental_masalah_detail" value={initial?.status_mental_masalah_detail ?? ''} placeholder="Jelaskan masalah perilaku..." class="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 outline-none" />
						</div>
						<div>
							<label for="status_mental_kekerasan_detail" class="block text-xs font-medium text-slate-700 mb-1">Perilaku kekerasan yang dialami pasien sebelumnya:</label>
							<input type="text" id="status_mental_kekerasan_detail" name="status_mental_kekerasan_detail" value={initial?.status_mental_kekerasan_detail ?? ''} placeholder="Jelaskan bila ada..." class="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 outline-none" />
						</div>
					</div>
				</div>

				<div class="space-y-3 pt-3 border-t border-slate-100">
					<span class="block text-xs font-bold text-slate-700">3) Status Sosial</span>
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<span class="block text-xs text-slate-600 mb-1.5">Hubungan pasien dengan anggota keluarga:</span>
							<div class="grid grid-cols-2 gap-2">
								{#each HUBUNGAN_KELUARGA as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="hubungan_keluarga" value={label} checked={initial?.hubungan_keluarga === label} class="hidden" />
										<div class="chip-box text-center text-xs py-2 rounded-xl border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
						</div>
						<div>
							<span class="block text-xs text-slate-600 mb-1.5">Tempat tinggal:</span>
							<div class="grid grid-cols-3 gap-1.5 mb-1.5">
								{#each TEMPAT_TINGGAL as label}
									<label class="chip-option cursor-pointer">
										<input type="radio" name="tempat_tinggal" value={label} checked={initial?.tempat_tinggal === label} class="hidden" />
										<div class="chip-box text-center text-xs py-1.5 rounded-xl border border-slate-200 bg-slate-50">{label}</div>
									</label>
								{/each}
							</div>
							<div class="flex items-center gap-2">
								<span class="text-xs text-slate-700 shrink-0">Lainnya:</span>
								<input type="text" name="tempat_tinggal_lainnya" value={initial?.tempat_tinggal_lainnya ?? ''} placeholder="Sebutkan tempat tinggal" class="flex-1 rounded-xl border border-slate-300 px-2.5 py-1 text-xs focus:border-teal-600 outline-none" />
							</div>
						</div>
					</div>

					<div class="bg-slate-50 rounded-xl p-3 border border-slate-200">
						<div class="text-xs font-semibold text-slate-700 mb-2">Kerabat terdekat yang dapat dihubungi:</div>
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
							<div>
								<label for="kerabat_nama" class="block text-[11px] text-slate-500 mb-0.5">Nama</label>
								<input type="text" id="kerabat_nama" name="kerabat_nama" value={initial?.kerabat_nama ?? ''} placeholder="Nama kerabat" class="w-full bg-white rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-teal-600" />
							</div>
							<div>
								<label for="kerabat_hubungan" class="block text-[11px] text-slate-500 mb-0.5">Hubungan</label>
								<input type="text" id="kerabat_hubungan" name="kerabat_hubungan" value={initial?.kerabat_hubungan ?? ''} placeholder="Istri / Suami / Anak" class="w-full bg-white rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-teal-600" />
							</div>
							<div>
								<label for="kerabat_telepon" class="block text-[11px] text-slate-500 mb-0.5">Telepon</label>
								<input type="tel" id="kerabat_telepon" name="kerabat_telepon" value={initial?.kerabat_telepon ?? ''} placeholder="08xx-xxxx-xxxx" class="w-full bg-white rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-teal-600" />
							</div>
						</div>
					</div>
				</div>

				<div class="space-y-2 pt-3 border-t border-slate-100">
					<span class="block text-xs font-bold text-slate-700">4) Status Ekonomi</span>
					<div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
						{#each STATUS_EKONOMI as label}
							<label class="chip-option cursor-pointer">
								<input type="radio" name="status_ekonomi" value={label} checked={initial?.status_ekonomi === label} class="hidden" />
								<div class="chip-box flex items-center gap-2 text-xs py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:border-teal-400 transition">
									<span class="chip-check w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] shrink-0">●</span>
									<span class="leading-snug">{label}</span>
								</div>
							</label>
						{/each}
					</div>
					<div class="flex items-center gap-2 pt-1">
						<span class="text-xs font-medium text-slate-700 shrink-0">Lainnya:</span>
						<input type="text" name="status_ekonomi_lainnya" value={initial?.status_ekonomi_lainnya ?? ''} placeholder="Sebutkan penjamin / biaya lainnya..." class="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 outline-none" />
					</div>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
					<div class="space-y-2.5">
						<span class="block text-xs font-bold text-slate-700">5) Status Spiritual</span>
						<div>
							<label for="kegiatan_keagamaan" class="block text-[11px] text-slate-600 mb-1">Kegiatan keagamaan yang biasa dilakukan</label>
							<input type="text" id="kegiatan_keagamaan" name="kegiatan_keagamaan" value={initial?.kegiatan_keagamaan ?? ''} placeholder="Contoh: Sholat 5 waktu, berdoa, ibadah minggu" class="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-teal-600" />
						</div>
						<div>
							<label for="kegiatan_spiritual_perawatan" class="block text-[11px] text-slate-600 mb-1">Kegiatan spiritual yang dibutuhkan selama perawatan</label>
							<input type="text" id="kegiatan_spiritual_perawatan" name="kegiatan_spiritual_perawatan" value={initial?.kegiatan_spiritual_perawatan ?? ''} placeholder="Contoh: Bimbingan rohani / doa" class="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-teal-600" />
						</div>
					</div>
					<div class="space-y-2.5">
						<span class="block text-xs font-bold text-slate-700">6) Nilai-nilai</span>
						<div>
							<label for="nilai_budaya_kepercayaan" class="block text-[11px] text-slate-600 mb-1">Nilai-nilai budaya dan kepercayaan yang diyakini pasien</label>
							<textarea id="nilai_budaya_kepercayaan" name="nilai_budaya_kepercayaan" rows="3" placeholder="Tuliskan nilai budaya/kepercayaan khusus bila ada..." class="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-teal-600">{initial?.nilai_budaya_kepercayaan ?? ''}</textarea>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- ======================= LANGKAH 3 ======================= -->
		<div id="step-3" class="step-panel {currentStep === 3 ? 'active' : ''} space-y-5">
			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<h3 class="text-base font-bold text-slate-800 mb-3">c. Pengkajian Fungsi</h3>
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
					<span class="text-sm font-medium text-slate-700">Aktifitas sehari-hari:</span>
					<div class="grid grid-cols-2 gap-2.5 sm:w-80">
						{#each AKTIFITAS_SEHARI_HARI as label}
							<label class="chip-option cursor-pointer">
								<input type="radio" name="aktifitas_sehari_hari" value={label} checked={initial?.aktifitas_sehari_hari === label} class="hidden" />
								<div class="chip-box text-center text-xs py-2 rounded-xl border border-slate-200 bg-white">{label}</div>
							</label>
						{/each}
					</div>
				</div>
			</div>

			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
				<div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
					<div>
						<h3 class="text-base font-bold text-slate-800">d. Pengkajian Risiko Pasien Jatuh</h3>
						<p class="text-xs text-slate-500">Jawab 3 pertanyaan skrining risiko jatuh berikut</p>
					</div>
					<span
						class="text-xs font-semibold px-2.5 py-1 rounded-full {fallRisk === 'ya'
							? 'bg-amber-100 text-amber-800 border border-amber-300 font-bold'
							: fallRisk === 'tidak'
								? 'bg-emerald-100 text-emerald-800 font-bold'
								: 'bg-slate-100 text-slate-600'}"
					>
						{fallRisk === 'ya' ? '⚠️ Berisiko Jatuh (Wajib Intervensi)' : fallRisk === 'tidak' ? '✓ Tidak Berisiko Jatuh' : 'Belum dinilai'}
					</span>
				</div>

				<div class="space-y-2.5">
					{#each [{ label: '• Apakah pernah jatuh dalam 3 bulan terakhir ?', g: 'q1' }, { label: '• Apakah menggunakan alat bantu ? (Alat bantu jalan, tongkat , dll)', g: 'q2' }, { label: '• Apakah ada kesulitan berjalan ?', g: 'q3' }] as q}
						<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
							<span class="text-sm text-slate-800">{q.label}</span>
							<div class="grid grid-cols-2 gap-2 sm:w-44 shrink-0">
								{#if q.g === 'q1'}
									<label class="chip-option cursor-pointer"><input type="radio" name="jatuh_3_bulan_terakhir" value="Ya" bind:group={jatuhQ1} class="hidden" /><div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-white">Ya</div></label>
									<label class="chip-option cursor-pointer"><input type="radio" name="jatuh_3_bulan_terakhir" value="Tidak" bind:group={jatuhQ1} class="hidden" /><div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-white">Tidak</div></label>
								{:else if q.g === 'q2'}
									<label class="chip-option cursor-pointer"><input type="radio" name="jatuh_alat_bantu" value="Ya" bind:group={jatuhQ2} class="hidden" /><div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-white">Ya</div></label>
									<label class="chip-option cursor-pointer"><input type="radio" name="jatuh_alat_bantu" value="Tidak" bind:group={jatuhQ2} class="hidden" /><div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-white">Tidak</div></label>
								{:else}
									<label class="chip-option cursor-pointer"><input type="radio" name="jatuh_kesulitan_berjalan" value="Ya" bind:group={jatuhQ3} class="hidden" /><div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-white">Ya</div></label>
									<label class="chip-option cursor-pointer"><input type="radio" name="jatuh_kesulitan_berjalan" value="Tidak" bind:group={jatuhQ3} class="hidden" /><div class="chip-box text-center text-xs py-1.5 rounded-lg border border-slate-200 bg-white">Tidak</div></label>
								{/if}
							</div>
						</div>
					{/each}
				</div>

				<div class="rounded-xl p-4 transition-all duration-200 {fallRisk === 'ya' ? 'border-2 border-amber-400 bg-amber-50/80' : 'border border-slate-200 bg-slate-50'}">
					<div class="flex items-start gap-2.5 mb-3">
						<span class="text-lg">🛡️</span>
						<div>
							<div class="text-xs font-bold {fallRisk === 'ya' ? 'text-amber-900' : 'text-slate-800'}">Apabila salah satu jawabannya adalah "Ya" maka lakukan Intervensi Pasien Risiko Jatuh dibawah ini :</div>
							<p class="text-[11px] text-slate-500 mt-0.5">Centang tindakan pencegahan risiko jatuh yang telah dilakukan</p>
						</div>
					</div>
					<div class="space-y-2">
						{#each JATUH_INTERVENSI as label, i}
							<label class="chip-option block cursor-pointer">
								<input type="checkbox" name="jatuh_intervensi" value={label} checked={(initial?.jatuh_intervensi ?? []).includes(label)} class="hidden" />
								<div class="chip-box flex items-center gap-2.5 text-xs py-2.5 px-3 rounded-xl border border-slate-200 bg-white">
									<span class="chip-check w-4 h-4 rounded border border-slate-400 flex items-center justify-center text-[10px]">✓</span>
									<span>{i + 1}. {label}</span>
								</div>
							</label>
						{/each}
					</div>
				</div>
			</div>

			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-5">
				<div>
					<h3 class="text-base font-bold text-slate-800 mb-3">e. Nutrisi</h3>
					<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
						<div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
							<label for="nutrisi_tb" class="block text-xs font-semibold text-slate-600 mb-1">Tinggi Badan (TB)</label>
							<div class="flex items-center bg-white border border-slate-300 rounded-lg px-2.5 py-1.5">
								<input type="number" step="0.1" id="nutrisi_tb" name="nutrisi_tb" bind:value={nutTb} oninput={calcImt} placeholder="170" class="w-full text-sm font-bold outline-none" />
								<span class="text-xs text-slate-500">cm</span>
							</div>
						</div>
						<div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
							<label for="nutrisi_bb" class="block text-xs font-semibold text-slate-600 mb-1">Berat Badan (BB)</label>
							<div class="flex items-center bg-white border border-slate-300 rounded-lg px-2.5 py-1.5">
								<input type="number" step="0.1" id="nutrisi_bb" name="nutrisi_bb" bind:value={nutBb} oninput={calcImt} placeholder="65" class="w-full text-sm font-bold outline-none" />
								<span class="text-xs text-slate-500">kg</span>
							</div>
						</div>
						<div class="bg-teal-50/70 p-3 rounded-xl border border-teal-200">
							<div class="flex items-center justify-between mb-1">
								<label for="nutrisi_imt" class="text-xs font-semibold text-teal-900">IMT (Otomatis)</label>
								{#if nutImt && Number(nutImt) > 0}
									<span class="text-[10px] font-bold px-1.5 py-0.5 rounded {Number(nutImt) < 18.5
										? 'bg-amber-100 text-amber-800'
										: Number(nutImt) <= 25
											? 'bg-emerald-100 text-emerald-800'
											: 'bg-rose-100 text-rose-800'}">{Number(nutImt) < 18.5
										? 'Kurus'
										: Number(nutImt) <= 25
											? 'Normal'
											: 'Berlebih'}</span
									>
								{/if}
							</div>
							<div class="flex items-center bg-white border border-teal-300 rounded-lg px-2.5 py-1.5">
								<input type="text" id="nutrisi_imt" name="nutrisi_imt" bind:value={nutImt} placeholder="0.0" class="w-full text-sm font-bold text-teal-800 outline-none" />
								<span class="text-xs text-slate-500">kg/m²</span>
							</div>
						</div>
						<div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
							<label for="nutrisi_lila" class="block text-xs font-semibold text-slate-600 mb-1">LILA</label>
							<div class="flex items-center bg-white border border-slate-300 rounded-lg px-2.5 py-1.5">
								<input type="number" step="0.1" id="nutrisi_lila" name="nutrisi_lila" value={initial?.nutrisi_lila ?? ''} placeholder="28" class="w-full text-sm font-bold outline-none" />
								<span class="text-xs text-slate-500">cm</span>
							</div>
						</div>
					</div>
					<div>
						<span class="block text-xs font-semibold text-slate-700 mb-1.5">Status Gizi:</span>
						<div class="grid grid-cols-3 gap-2.5 max-w-md">
							{#each NUTRISI_STATUS_GIZI as label}
								<label class="chip-option cursor-pointer">
									<input type="radio" name="nutrisi_status_gizi" value={label} checked={initial?.nutrisi_status_gizi === label} class="hidden" />
									<div class="chip-box text-center text-xs py-2 rounded-xl border border-slate-200 bg-slate-50">{label}</div>
								</label>
							{/each}
						</div>
					</div>
				</div>
				<div class="pt-4 border-t border-slate-100">
					<label for="diagnosa_medis" class="block text-sm font-bold text-slate-800 mb-1.5">Diagnosa Medis</label>
					<textarea id="diagnosa_medis" name="diagnosa_medis" rows="2" placeholder="Tuliskan diagnosa medis sementara atau kerja..." class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:border-teal-600 outline-none">{initial?.diagnosa_medis ?? ''}</textarea>
				</div>
			</div>
		</div>

		<!-- ======================= LANGKAH 4 ======================= -->
		<div id="step-4" class="step-panel {currentStep === 4 ? 'active' : ''} space-y-5">
			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
					<div>
						<span class="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Bagian B</span>
						<h3 class="text-lg font-bold text-slate-800 mt-1">B. Masalah Keperawatan & Tujuan Terukur</h3>
					</div>
					<div class="relative w-full sm:w-64">
						<input type="text" bind:value={q4} placeholder="Cari masalah / tujuan..." class="w-full rounded-xl border border-slate-300 pl-8 pr-3 py-1.5 text-xs focus:border-teal-600 outline-none" />
					</div>
				</div>

				<div class="mb-6">
					<h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">1. Pilih Masalah Keperawatan</h4>
					<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
						{#each MASALAH_KEPERAWATAN.filter((m) => filterS4(m)) as label}
							<label class="chip-option cursor-pointer">
								<input type="checkbox" name="masalah_keperawatan" value={label} bind:group={masalahSelected} class="hidden" />
								<div class="chip-box flex items-center gap-2.5 text-xs py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-teal-400 transition">
									<span class="chip-check w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] shrink-0">●</span>
									<span class="leading-snug">{label}</span>
								</div>
							</label>
						{/each}
					</div>
				</div>

				<div class="pt-4 border-t border-slate-200">
					<h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">2. Tujuan Terukur & Kriteria Hasil</h4>
					<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
						{#each TUJUAN_TERUKUR.filter((tt) => filterS4(tt.title + ' ' + tt.subs.map((s) => s.label).join(' '))) as tt}
							{@const ttInit = initial?.tujuan_terukur?.[tt.id]}
							<div class="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-1.5">
								<label class="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-800">
									<input type="checkbox" name="tt_main" value={tt.id} checked={ttInit?.selected ?? false} class="w-4 h-4 accent-teal-600 rounded" />
									<span>{tt.title}</span>
								</label>
								<div class="space-y-1 pt-1 border-t border-slate-200/70">
									{#each tt.subs as sub}
										{#if sub.inputId}
											<div class="flex items-center gap-2 pl-6 py-0.5">
												<input type="checkbox" name="tt_sub" value={sub.id} checked={ttInit?.subs?.includes(sub.id) ?? false} class="w-3.5 h-3.5 accent-teal-600 rounded cursor-pointer" />
												<span class="text-xs text-slate-700">{sub.label}</span>
												<input type="text" name="tt_input_{sub.inputId}" value={ttInit?.inputs?.[sub.inputId] ?? ''} placeholder="..." class="w-20 border-b border-slate-400 bg-transparent text-xs text-center font-semibold focus:border-teal-600 outline-none" />
												<span class="text-xs text-slate-500">{sub.unit}</span>
											</div>
										{:else}
											<label class="flex items-start gap-2 pl-6 py-0.5 cursor-pointer text-xs text-slate-700 hover:text-teal-800">
												<input type="checkbox" name="tt_sub" value={sub.id} checked={ttInit?.subs?.includes(sub.id) ?? false} class="w-3.5 h-3.5 mt-0.5 accent-teal-600 rounded shrink-0" />
												<span>{sub.label}</span>
											</label>
										{/if}
									{/each}
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<!-- ======================= LANGKAH 5 ======================= -->
		<div id="step-5" class="step-panel {currentStep === 5 ? 'active' : ''} space-y-5">
			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
					<div>
						<span class="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">Bagian C</span>
						<h3 class="text-lg font-bold text-slate-800 mt-1">C. Rencana Keperawatan</h3>
						<p class="text-xs text-slate-500">Pilih tindakan keperawatan gawat darurat yang direncanakan (<strong class="text-teal-700">{rkCounter}</strong> tindakan dipilih)</p>
					</div>
					<div class="relative w-full sm:w-64">
						<input type="text" bind:value={q5} placeholder="Filter tindakan keperawatan..." class="w-full rounded-xl border border-slate-300 pl-8 pr-3 py-1.5 text-xs focus:border-teal-600 outline-none" />
					</div>
				</div>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-2">
					{#each RENCANA_KEPERAWATAN.filter((r) => r.toLowerCase().includes(q5.toLowerCase().trim())) as text}
						<label class="chip-option cursor-pointer">
							<input type="checkbox" name="rencana_keperawatan" value={text} bind:group={rencanaSelected} class="hidden" />
							<div class="chip-box flex items-start gap-2.5 text-xs py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-teal-400 transition">
								<span class="chip-check w-4 h-4 mt-0.5 rounded border border-slate-300 flex items-center justify-center text-[10px] shrink-0">✓</span>
								<span class="leading-snug">{text}</span>
							</div>
						</label>
					{/each}
				</div>
			</div>

			<div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
				<h3 class="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Pengesahan Perawat Yang Melakukan Pengkajian</h3>
				<div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
					<div class="md:col-span-6 space-y-3">
						<div class="grid grid-cols-2 gap-3">
							<div>
								<label for="tanggal_pengkajian" class="block text-xs font-semibold text-slate-600 mb-1">Tanggal</label>
								<input type="date" id="tanggal_pengkajian" name="tanggal_pengkajian" value={assessmentDate} class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
							</div>
							<div>
								<label for="jam_pengkajian" class="block text-xs font-semibold text-slate-600 mb-1">Jam</label>
								<input type="time" id="jam_pengkajian" name="jam_pengkajian" value={assessmentTime} class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 outline-none" />
							</div>
						</div>
						<div>
							<label for="nama_perawat" class="block text-xs font-semibold text-slate-600 mb-1">Nama Perawat Yang Melakukan Pengkajian</label>
							<input type="text" id="nama_perawat" name="nama_perawat" value={initial?.nama_perawat ?? ''} placeholder="Contoh: Ns. Rina Marlina, S.Kep" class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-teal-600 outline-none" />
						</div>
					</div>
					<div class="md:col-span-6">
						<div class="flex items-center justify-between mb-1">
							<span class="text-xs font-semibold text-slate-600">Tanda Tangan Digital Perawat</span>
							<button type="button" onclick={clearSignature} class="text-xs text-rose-600 hover:underline font-medium cursor-pointer">Hapus Tanda Tangan</button>
						</div>
						<div class="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-1.5 flex justify-center">
							<canvas
								bind:this={sigCanvas}
								width="360"
								height="115"
								class="w-full max-w-[360px] h-[115px] bg-white rounded-lg cursor-crosshair touch-none"
								onmousedown={startDraw}
								onmousemove={moveDraw}
								ontouchstart={startDraw}
								ontouchmove={moveDraw}
								ontouchend={stopDraw}
							></canvas>
						</div>
						<p class="text-[11px] text-slate-400 mt-1 text-center">Goreskan tanda tangan menggunakan jari atau mouse pada kotak putih di atas</p>
					</div>
				</div>
			</div>
		</div>

		<input type="hidden" name="secondary_body_markers" value={JSON.stringify(markers)} />
		<input type="hidden" name="ttd_digital" value={ttdDigital} />

		<!-- NAVIGASI BAWAH (menempel di bawah layar agar mudah dijangkau di mobile) -->
		<div class="mt-5 sticky bottom-0 z-30">
			<div class="bg-white/95 backdrop-blur rounded-2xl shadow-lg border border-slate-200 p-3 pb-safe">
				<!-- Mobile: dua baris tombol besar -->
				<div class="sm:hidden space-y-2">
					<div class="flex items-center gap-2">
						<button
							type="button"
							onclick={() => changeStep(-1)}
							disabled={currentStep === 1 || isViewAll}
							class="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-slate-700 active:bg-slate-50 text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
						>
							← Kembali
						</button>
						<button
							type="button"
							onclick={() => changeStep(1)}
							disabled={currentStep === 5 || isViewAll}
							class="flex-1 px-3 py-2.5 rounded-xl bg-teal-600 active:bg-teal-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
						>
							Lanjut →
						</button>
					</div>
					<button
						type="submit"
						class="w-full px-4 py-2.5 rounded-xl bg-slate-800 active:bg-slate-900 text-white text-xs font-semibold transition cursor-pointer"
					>
						{isEdit ? 'Simpan Perubahan' : 'Simpan Rekam Medis'}
					</button>
				</div>

				<!-- Tablet & desktop -->
				<div class="hidden sm:flex items-center justify-between gap-3">
					<button
						type="button"
						onclick={() => changeStep(-1)}
						disabled={currentStep === 1 || isViewAll}
						class="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
					>
						← Sebelumnya
					</button>
					<div class="text-xs font-medium text-slate-500">
						Langkah <span class="font-bold text-teal-700">{currentStep}</span> dari 5
					</div>
					<div class="flex items-center gap-2">
						<button
							type="submit"
							class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold transition cursor-pointer"
						>
							{isEdit ? 'Simpan Perubahan' : 'Simpan Rekam Medis'}
						</button>
						<button
							type="button"
							onclick={() => changeStep(1)}
							disabled={currentStep === 5 || isViewAll}
							class="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
						>
							Selanjutnya →
						</button>
					</div>
				</div>
			</div>
		</div>
	</form>
</main>
