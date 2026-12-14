// =============================================================================
// Tipe data Pengkajian Keperawatan Gawat Darurat - RSPAD Gatot Soebroto
// Kode formulir: Rev.VI/I/2020/RM-004a.2 (Halaman 1/3 s.d. 3/3)
// =============================================================================

/** Kolom yang disimpan sebagai JSON string di SQLite */
export type JsonColumn =
	| 'airway'
	| 'breathing'
	| 'secondary_temuan'
	| 'secondary_body_markers'
	| 'status_psikologi'
	| 'status_mental'
	| 'jatuh_intervensi'
	| 'masalah_keperawatan'
	| 'rencana_keperawatan'
	| 'tujuan_terukur';

/** Penanda lokasi luka/nyeri pada diagram anatomi */
export interface BodyMarker {
	id: number;
	x: string | number;
	y: string | number;
	side: 'Muka' | 'Belakang';
}

/** Satu kelompok tujuan terukur (menyimpan centang utama, sub-kriteria & input nilainya) */
export interface TujuanItem {
	selected: boolean;
	subs: string[];
	inputs: Record<string, string>;
}

/** Peta seluruh 13 kelompok tujuan terukur: { tt_1: {...}, ... } */
export type TujuanTerukur = Record<string, TujuanItem>;

/**
 * Baris tabel `pengkajian_igd` apa adanya (kolom JSON bertipe string mentah).
 * Dipakai pada lapisan database.
 */
export interface PengkajianRecord {
	id: number;
	// --- Identitas Pasien ---
	nama_pasien: string;
	jenis_kelamin: 'L' | 'P' | null;
	tgl_lahir: string | null;
	no_rm: string;
	nik: string | null;

	// --- A. Pengkajian: 1. Primary Survey ---
	airway: string | null;
	breathing: string | null;
	breathing_rr: number | null;
	circulation_nadi: number | null;
	circulation_nadi_kekuatan: string | null;
	circulation_td: string | null;
	circulation_crt: string | null;
	circulation_warna_kulit: string | null;
	circulation_perdarahan: string | null;
	circulation_akral: string | null;
	disability_respon: string | null;
	disability_pupil: string | null;
	disability_reflek_cahaya_kanan: string | null;
	disability_reflek_cahaya_kiri: string | null;
	disability_gcs_e: number | null;
	disability_gcs_v: number | null;
	disability_gcs_m: number | null;
	disability_suhu: number | null;

	// --- Pengkajian Nyeri ---
	nyeri_ada: 'ya' | 'tidak' | null;
	nyeri_penyebab: string | null;
	nyeri_kualitas: string | null;
	nyeri_lokasi: string | null;
	nyeri_menjalar: string | null;
	nyeri_skala: number | null;
	nyeri_lama: string | null;
	nyeri_frekuensi: string | null;
	nyeri_pemicu: string | null;
	nyeri_pengurang: string | null;

	// --- A. Pengkajian: 2. Secondary Survey & Riwayat ---
	secondary_temuan: string | null;
	secondary_temuan_lainnya: string | null;
	secondary_body_markers: string | null;
	keluhan_saat_ini: string | null;
	riwayat_penyakit_dahulu: string | null;
	riwayat_alergi: string | null;

	// --- b. Riwayat Psikososial dan Spiritual ---
	status_psikologi: string | null;
	status_psikologi_lainnya: string | null;
	status_mental: string | null;
	status_mental_masalah_detail: string | null;
	status_mental_kekerasan_detail: string | null;
	hubungan_keluarga: string | null;
	tempat_tinggal: string | null;
	tempat_tinggal_lainnya: string | null;
	kerabat_nama: string | null;
	kerabat_hubungan: string | null;
	kerabat_telepon: string | null;
	status_ekonomi: string | null;
	status_ekonomi_lainnya: string | null;
	kegiatan_keagamaan: string | null;
	kegiatan_spiritual_perawatan: string | null;
	nilai_budaya_kepercayaan: string | null;

	// --- c. Pengkajian Fungsi ---
	aktifitas_sehari_hari: string | null;

	// --- d. Pengkajian Risiko Pasien Jatuh ---
	jatuh_3_bulan_terakhir: 'Ya' | 'Tidak' | null;
	jatuh_alat_bantu: 'Ya' | 'Tidak' | null;
	jatuh_kesulitan_berjalan: 'Ya' | 'Tidak' | null;
	jatuh_intervensi: string | null;

	// --- e. Nutrisi & Diagnosa Medis ---
	nutrisi_tb: number | null;
	nutrisi_bb: number | null;
	nutrisi_imt: number | null;
	nutrisi_lila: number | null;
	nutrisi_status_gizi: string | null;
	diagnosa_medis: string | null;

	// --- B. Masalah Keperawatan & Tujuan Terukur ---
	masalah_keperawatan: string | null;
	tujuan_terukur: string | null;

	// --- C. Rencana Keperawatan & Pengesahan ---
	rencana_keperawatan: string | null;
	tanggal_pengkajian: string | null;
	jam_pengkajian: string | null;
	nama_perawat: string | null;
	ttd_digital: string | null;

	created_at: string;
	updated_at: string;
}

/**
 * Representasi terurai (parsed) dari `PengkajianRecord`.
 * Kolom JSON sudah diubah menjadi array/objek siap render.
 */
export interface Pengkajian extends Omit<PengkajianRecord, JsonColumn> {
	airway: string[];
	breathing: string[];
	secondary_temuan: string[];
	secondary_body_markers: BodyMarker[];
	status_psikologi: string[];
	status_mental: string[];
	jatuh_intervensi: string[];
	masalah_keperawatan: string[];
	rencana_keperawatan: string[];
	tujuan_terukur: TujuanTerukur;
}

/** Tipe untuk data yang dikirim dari form (belum punya id/timestamp) */
export type PengkajianInput = Omit<Pengkajian, 'id' | 'created_at' | 'updated_at'>;

/** Entri ringkas untuk halaman riwayat */
export interface PengkajianRingkas {
	id: number;
	nama_pasien: string;
	no_rm: string;
	jenis_kelamin: 'L' | 'P' | null;
	diagnosa_medis: string | null;
	nama_perawat: string | null;
	tanggal_pengkajian: string | null;
	created_at: string;
}
