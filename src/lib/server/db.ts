// =============================================================================
// Inisialisasi & akses database SQLite lokal (better-sqlite3)
// Lokasi: data/erm_igd.sqlite  •  Mode: WAL
// Semua query memakai parameter terikat (parameterized) untuk mencegah SQL Injection.
// =============================================================================
import Database from 'better-sqlite3';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type {
	BodyMarker,
	Pengkajian,
	PengkajianInput,
	PengkajianRecord,
	PengkajianRingkas,
	TujuanTerukur
} from '#lib/types/pengkajian';

// --- Direktori & koneksi -----------------------------------------------------
// Di Vercel filesystem bersifat read-only kecuali /tmp, jadi arahkan berkas DB ke sana.
// Catatan: /tmp bersifat sementara — data akan hilang bila instance didaur ulang.
const DATA_DIR = process.env.VERCEL ? '/tmp/erm-igd-data' : resolve(process.cwd(), 'data');
if (!existsSync(DATA_DIR)) {
	mkdirSync(DATA_DIR, { recursive: true });
}
const DB_PATH = resolve(DATA_DIR, 'erm_igd.sqlite');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// --- Skema -------------------------------------------------------------------
db.exec(`
	CREATE TABLE IF NOT EXISTS pengkajian_igd (
		id INTEGER PRIMARY KEY AUTOINCREMENT,

		-- Identitas Pasien
		nama_pasien TEXT NOT NULL,
		jenis_kelamin TEXT CHECK (jenis_kelamin IN ('L','P')),
		tgl_lahir TEXT,
		no_rm TEXT NOT NULL,
		nik TEXT,

		-- A. Pengkajian - 1. Primary Survey
		airway TEXT,
		breathing TEXT,
		breathing_rr INTEGER,
		circulation_nadi INTEGER,
		circulation_nadi_kekuatan TEXT,
		circulation_td TEXT,
		circulation_crt TEXT,
		circulation_warna_kulit TEXT,
		circulation_perdarahan TEXT,
		circulation_akral TEXT,
		disability_respon TEXT,
		disability_pupil TEXT,
		disability_reflek_cahaya_kanan TEXT,
		disability_reflek_cahaya_kiri TEXT,
		disability_gcs_e INTEGER,
		disability_gcs_v INTEGER,
		disability_gcs_m INTEGER,
		disability_suhu REAL,

		-- Pengkajian Nyeri
		nyeri_ada TEXT,
		nyeri_penyebab TEXT,
		nyeri_kualitas TEXT,
		nyeri_lokasi TEXT,
		nyeri_menjalar TEXT,
		nyeri_skala INTEGER,
		nyeri_lama TEXT,
		nyeri_frekuensi TEXT,
		nyeri_pemicu TEXT,
		nyeri_pengurang TEXT,

		-- A. Pengkajian - 2. Secondary Survey & Riwayat
		secondary_temuan TEXT,
		secondary_temuan_lainnya TEXT,
		secondary_body_markers TEXT,
		keluhan_saat_ini TEXT,
		riwayat_penyakit_dahulu TEXT,
		riwayat_alergi TEXT,

		-- b. Riwayat Psikososial dan Spiritual
		status_psikologi TEXT,
		status_psikologi_lainnya TEXT,
		status_mental TEXT,
		status_mental_masalah_detail TEXT,
		status_mental_kekerasan_detail TEXT,
		hubungan_keluarga TEXT,
		tempat_tinggal TEXT,
		tempat_tinggal_lainnya TEXT,
		kerabat_nama TEXT,
		kerabat_hubungan TEXT,
		kerabat_telepon TEXT,
		status_ekonomi TEXT,
		status_ekonomi_lainnya TEXT,
		kegiatan_keagamaan TEXT,
		kegiatan_spiritual_perawatan TEXT,
		nilai_budaya_kepercayaan TEXT,

		-- c. Pengkajian Fungsi
		aktifitas_sehari_hari TEXT,

		-- d. Pengkajian Risiko Pasien Jatuh
		jatuh_3_bulan_terakhir TEXT,
		jatuh_alat_bantu TEXT,
		jatuh_kesulitan_berjalan TEXT,
		jatuh_intervensi TEXT,

		-- e. Nutrisi & Diagnosa Medis
		nutrisi_tb REAL,
		nutrisi_bb REAL,
		nutrisi_imt REAL,
		nutrisi_lila REAL,
		nutrisi_status_gizi TEXT,
		diagnosa_medis TEXT,

		-- B. Masalah Keperawatan & Tujuan Terukur
		masalah_keperawatan TEXT,
		tujuan_terukur TEXT,

		-- C. Rencana Keperawatan & Pengesahan
		rencana_keperawatan TEXT,
		tanggal_pengkajian TEXT,
		jam_pengkajian TEXT,
		nama_perawat TEXT,
		ttd_digital TEXT,

		created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
		updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
	);

	CREATE INDEX IF NOT EXISTS idx_pengkajian_no_rm ON pengkajian_igd (no_rm);
	CREATE INDEX IF NOT EXISTS idx_pengkajian_nama ON pengkajian_igd (nama_pasien);
`);

// --- Definisi kolom ----------------------------------------------------------
/** Semua kolom yang diisi dari form (di luar id & timestamp) */
const COLUMNS: (keyof PengkajianInput)[] = [
	'nama_pasien',
	'jenis_kelamin',
	'tgl_lahir',
	'no_rm',
	'nik',
	'airway',
	'breathing',
	'breathing_rr',
	'circulation_nadi',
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
	'disability_gcs_e',
	'disability_gcs_v',
	'disability_gcs_m',
	'disability_suhu',
	'nyeri_ada',
	'nyeri_penyebab',
	'nyeri_kualitas',
	'nyeri_lokasi',
	'nyeri_menjalar',
	'nyeri_skala',
	'nyeri_lama',
	'nyeri_frekuensi',
	'nyeri_pemicu',
	'nyeri_pengurang',
	'secondary_temuan',
	'secondary_temuan_lainnya',
	'secondary_body_markers',
	'keluhan_saat_ini',
	'riwayat_penyakit_dahulu',
	'riwayat_alergi',
	'status_psikologi',
	'status_psikologi_lainnya',
	'status_mental',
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
	'jatuh_intervensi',
	'nutrisi_tb',
	'nutrisi_bb',
	'nutrisi_imt',
	'nutrisi_lila',
	'nutrisi_status_gizi',
	'diagnosa_medis',
	'masalah_keperawatan',
	'tujuan_terukur',
	'rencana_keperawatan',
	'tanggal_pengkajian',
	'jam_pengkajian',
	'nama_perawat',
	'ttd_digital'
];

/** Kolom yang disimpan sebagai JSON string */
const JSON_COLUMNS = new Set<keyof PengkajianInput>([
	'airway',
	'breathing',
	'secondary_temuan',
	'secondary_body_markers',
	'status_psikologi',
	'status_mental',
	'jatuh_intervensi',
	'masalah_keperawatan',
	'rencana_keperawatan',
	'tujuan_terukur'
]);

/** Serialisasi nilai input menjadi bentuk yang aman untuk disimpan */
function serialize(col: keyof PengkajianInput, value: unknown): string | number | null {
	if (JSON_COLUMNS.has(col)) {
		return JSON.stringify(value ?? (col === 'tujuan_terukur' ? {} : []));
	}
	if (value === undefined || value === null || value === '') return null;
	if (typeof value === 'number') return Number.isFinite(value) ? value : null;
	return String(value);
}

// --- Pemetaan baris -> objek terurai -----------------------------------------
function parseJson<T>(raw: string | null, fallback: T): T {
	if (!raw) return fallback;
	try {
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
}

function parseRow(row: PengkajianRecord): Pengkajian {
	return {
		...row,
		airway: parseJson<string[]>(row.airway, []),
		breathing: parseJson<string[]>(row.breathing, []),
		secondary_temuan: parseJson<string[]>(row.secondary_temuan, []),
		secondary_body_markers: parseJson<BodyMarker[]>(row.secondary_body_markers, []),
		status_psikologi: parseJson<string[]>(row.status_psikologi, []),
		status_mental: parseJson<string[]>(row.status_mental, []),
		jatuh_intervensi: parseJson<string[]>(row.jatuh_intervensi, []),
		masalah_keperawatan: parseJson<string[]>(row.masalah_keperawatan, []),
		rencana_keperawatan: parseJson<string[]>(row.rencana_keperawatan, []),
		tujuan_terukur: parseJson<TujuanTerukur>(row.tujuan_terukur, {})
	};
}

// --- Query -------------------------------------------------------------------
const insertStmt = db.prepare(`
	INSERT INTO pengkajian_igd (${COLUMNS.join(', ')})
	VALUES (${COLUMNS.map((c) => '@' + c).join(', ')})
`);

const updateStmt = db.prepare(`
	UPDATE pengkajian_igd
	SET ${COLUMNS.map((c) => `${c} = @${c}`).join(', ')},
		updated_at = datetime('now','localtime')
	WHERE id = @id
`);

const getStmt = db.prepare('SELECT * FROM pengkajian_igd WHERE id = ?');
const listStmt = db.prepare(`
	SELECT id, nama_pasien, no_rm, jenis_kelamin, diagnosa_medis, nama_perawat,
	       tanggal_pengkajian, created_at
	FROM pengkajian_igd
	ORDER BY id DESC
`);
const deleteStmt = db.prepare('DELETE FROM pengkajian_igd WHERE id = ?');

function toBindings(input: PengkajianInput): Record<string, string | number | null> {
	const bindings: Record<string, string | number | null> = {};
	for (const col of COLUMNS) {
		bindings[col] = serialize(col, (input as Record<string, unknown>)[col]);
	}
	return bindings;
}

export function insertPengkajian(input: PengkajianInput): number {
	const info = insertStmt.run(toBindings(input));
	return Number(info.lastInsertRowid);
}

export function updatePengkajian(id: number, input: PengkajianInput): void {
	updateStmt.run({ ...toBindings(input), id });
}

export function getPengkajian(id: number): Pengkajian | null {
	const row = getStmt.get(id) as PengkajianRecord | undefined;
	return row ? parseRow(row) : null;
}

export function listPengkajian(): PengkajianRingkas[] {
	return listStmt.all() as PengkajianRingkas[];
}

export function deletePengkajian(id: number): void {
	deleteStmt.run(id);
}
