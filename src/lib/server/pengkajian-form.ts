// =============================================================================
// Parser & validator FormData -> PengkajianInput
// Dipakai oleh Form Action "save" (input baru) dan "update" (edit).
// Seluruh nilai di-whitelist terhadap opsi resmi sebelum disimpan.
// =============================================================================
import type { BodyMarker, PengkajianInput, TujuanTerukur } from '#lib/types/pengkajian';
import {
	AKTIFITAS_SEHARI_HARI,
	AIRWAY,
	BREATHING,
	BREATHING_RR_LABEL,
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
	TUJUAN_TERUKUR
} from '#lib/pengkajian-data';

export interface ParseResult {
	data: PengkajianInput;
	errors: Record<string, string>;
}

/** Kolom teks tunggal (string | null) */
const TEXT_FIELDS = [
	'nama_pasien',
	'jenis_kelamin',
	'tgl_lahir',
	'no_rm',
	'nik',
	'circulation_nadi_kekuatan',
	'circulation_td',
	'circulation_crt',
	'circulation_warna_kulit',
	'circulation_perdarahan',
	'circulation_akral',
	'disability_respon',
	'disability_pupil',
	'disability_reflek_cahaya_kanan',
	'disability_reflek_cahaya_kiri',
	'nyeri_ada',
	'nyeri_penyebab',
	'nyeri_kualitas',
	'nyeri_lokasi',
	'nyeri_menjalar',
	'nyeri_lama',
	'nyeri_frekuensi',
	'nyeri_pemicu',
	'nyeri_pengurang',
	'secondary_temuan_lainnya',
	'keluhan_saat_ini',
	'riwayat_penyakit_dahulu',
	'riwayat_alergi',
	'status_psikologi_lainnya',
	'status_mental_masalah_detail',
	'status_mental_kekerasan_detail',
	'hubungan_keluarga',
	'tempat_tinggal',
	'tempat_tinggal_lainnya',
	'kerabat_nama',
	'kerabat_hubungan',
	'kerabat_telepon',
	'status_ekonomi',
	'status_ekonomi_lainnya',
	'kegiatan_keagamaan',
	'kegiatan_spiritual_perawatan',
	'nilai_budaya_kepercayaan',
	'aktifitas_sehari_hari',
	'jatuh_3_bulan_terakhir',
	'jatuh_alat_bantu',
	'jatuh_kesulitan_berjalan',
	'nutrisi_status_gizi',
	'diagnosa_medis',
	'tanggal_pengkajian',
	'jam_pengkajian',
	'nama_perawat',
	'ttd_digital'
] as const;

/** Kolom angka (number | null) */
const NUMBER_FIELDS = [
	'breathing_rr',
	'circulation_nadi',
	'disability_gcs_e',
	'disability_gcs_v',
	'disability_gcs_m',
	'disability_suhu',
	'nyeri_skala',
	'nutrisi_tb',
	'nutrisi_bb',
	'nutrisi_imt',
	'nutrisi_lila'
] as const;

/** Kolom multi-pilih -> array string */
const ARRAY_FIELDS = [
	'airway',
	'breathing',
	'secondary_temuan',
	'status_psikologi',
	'status_mental',
	'jatuh_intervensi',
	'masalah_keperawatan',
	'rencana_keperawatan'
] as const;

/** Opsi resmi untuk kolom multi-pilih (whitelist) */
const ARRAY_OPTIONS: Record<(typeof ARRAY_FIELDS)[number], readonly string[]> = {
	airway: AIRWAY,
	breathing: [...BREATHING, BREATHING_RR_LABEL],
	secondary_temuan: SECONDARY_TEMUAN,
	status_psikologi: STATUS_PSIKOLOGI,
	status_mental: STATUS_MENTAL,
	jatuh_intervensi: JATUH_INTERVENSI,
	masalah_keperawatan: MASALAH_KEPERAWATAN,
	rencana_keperawatan: RENCANA_KEPERAWATAN
};

/** Opsi resmi untuk kolom pilihan tunggal (whitelist) */
const SINGLE_OPTIONS: Record<string, readonly string[]> = {
	jenis_kelamin: ['L', 'P'],
	circulation_nadi_kekuatan: CIRCULATION_NADI_KEKUATAN,
	circulation_crt: CIRCULATION_CRT,
	circulation_warna_kulit: CIRCULATION_WARNA_KULIT,
	circulation_perdarahan: CIRCULATION_PERDARAHAN,
	circulation_akral: CIRCULATION_AKRAL,
	disability_respon: DISABILITY_RESPON,
	disability_pupil: DISABILITY_PUPIL,
	nyeri_ada: ['ya', 'tidak'],
	nyeri_kualitas: NYERI_KUALITAS,
	nyeri_frekuensi: NYERI_FREKUENSI,
	nyeri_menjalar: NYERI_MENJALAR,
	hubungan_keluarga: HUBUNGAN_KELUARGA,
	tempat_tinggal: TEMPAT_TINGGAL,
	status_ekonomi: STATUS_EKONOMI,
	aktifitas_sehari_hari: AKTIFITAS_SEHARI_HARI,
	jatuh_3_bulan_terakhir: ['Ya', 'Tidak'],
	jatuh_alat_bantu: ['Ya', 'Tidak'],
	jatuh_kesulitan_berjalan: ['Ya', 'Tidak'],
	nutrisi_status_gizi: NUTRISI_STATUS_GIZI
};

export function parsePengkajianForm(form: FormData): ParseResult {
	const errors: Record<string, string> = {};
	const data: Record<string, unknown> = {};

	const str = (name: string): string => (form.get(name)?.toString() ?? '').trim();

	// --- Teks tunggal ---
	for (const field of TEXT_FIELDS) {
		let value = str(field);
		const allowed = SINGLE_OPTIONS[field];
		if (allowed && value !== '' && !allowed.includes(value)) value = '';
		data[field] = value === '' ? null : value;
	}

	// --- Angka ---
	for (const field of NUMBER_FIELDS) {
		const raw = str(field).replace(',', '.');
		if (raw === '') {
			data[field] = null;
			continue;
		}
		const num = Number(raw);
		data[field] = Number.isFinite(num) ? num : null;
	}

	// --- Multi-pilih (array) ---
	for (const field of ARRAY_FIELDS) {
		const allowed = ARRAY_OPTIONS[field];
		const values = form
			.getAll(field)
			.map((v) => v.toString())
			.filter((v) => allowed.includes(v));
		data[field] = Array.from(new Set(values));
	}

	// --- Penanda anatomi (JSON dari hidden input) ---
	const markers: BodyMarker[] = [];
	const rawMarkers = str('secondary_body_markers');
	if (rawMarkers !== '') {
		try {
			const parsed: unknown = JSON.parse(rawMarkers);
			if (Array.isArray(parsed)) {
				for (const m of parsed) {
					if (m && typeof m === 'object') {
						const item = m as Record<string, unknown>;
						markers.push({
							id: Number(item.id) || 0,
							x: String(item.x ?? ''),
							y: String(item.y ?? ''),
							side: item.side === 'Belakang' ? 'Belakang' : 'Muka'
						});
					}
				}
			}
		} catch {
			// Abaikan payload penanda yang rusak.
		}
	}
	data.secondary_body_markers = markers;

	// --- Tujuan terukur (tt_main, tt_sub, tt_input_*) ---
	const ttMain = new Set(form.getAll('tt_main').map((v) => v.toString()));
	const ttSub = new Set(form.getAll('tt_sub').map((v) => v.toString()));
	const tujuan: TujuanTerukur = {};
	for (const def of TUJUAN_TERUKUR) {
		const inputs: Record<string, string> = {};
		for (const sub of def.subs) {
			if (!sub.inputId) continue;
			const value = str(`tt_input_${sub.inputId}`);
			if (value !== '') inputs[sub.inputId] = value;
		}
		const subs = def.subs.map((s) => s.id).filter((id) => ttSub.has(id));
		tujuan[def.id] = {
			selected: ttMain.has(def.id) || subs.length > 0 || Object.keys(inputs).length > 0,
			subs,
			inputs
		};
	}
	data.tujuan_terukur = tujuan;

	// --- Validasi ---
	const nama = (data.nama_pasien as string | null) ?? '';
	const noRm = (data.no_rm as string | null) ?? '';
	const nik = (data.nik as string | null) ?? '';

	if (nama === '') errors.nama_pasien = 'Nama lengkap pasien wajib diisi.';
	if (noRm === '') errors.no_rm = 'Nomor rekam medis wajib diisi.';
	if (nik !== '' && !/^\d{16}$/.test(nik)) errors.nik = 'NIK harus berupa 16 digit angka.';

	return { data: data as unknown as PengkajianInput, errors };
}
