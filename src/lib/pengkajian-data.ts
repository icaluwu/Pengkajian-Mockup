// =============================================================================
// Data master opsi formulir (100% sesuai dokumen asli Rev.VI/I/2020/RM-004a.2)
// Dibagi antara server (validasi) dan klien (render chip).
// =============================================================================

export const AIRWAY = ['Bebas', 'Gargling', 'Stridor', 'Wheezing', 'Ronchi', 'Terintubasi'] as const;

export const BREATHING = [
	'Spontan',
	'Retraksi dada',
	'Tachipneu',
	'Dispneu',
	'Apneu',
	'Ventilasi mekanik',
	'Memakai Ventilator'
] as const;

/** Nilai tambahan untuk breathing: checkbox RR + kolom breathing_rr */
export const BREATHING_RR_LABEL = 'RR';

export const CIRCULATION_NADI_KEKUATAN = ['Kuat', 'Lemah'] as const;
export const CIRCULATION_CRT = ['<2"', '>2"'] as const;
export const CIRCULATION_WARNA_KULIT = ['Normal', 'Pucat', 'Kuning'] as const;
export const CIRCULATION_PERDARAHAN = ['Tidak ada', 'Terkontrol', 'Tidak terkontrol'] as const;
export const CIRCULATION_AKRAL = ['Hangat', 'Dingin'] as const;

export const DISABILITY_RESPON = ['Alert', 'Pain', 'Verbal', 'Unrespons'] as const;
export const DISABILITY_PUPIL = ['Isokor', 'Anisokor', 'Pin Point', 'Midriasis'] as const;

export const NYERI_KUALITAS = ['Nyeri tumpul', 'Nyeri tajam', 'Panas / terbakar'] as const;
export const NYERI_FREKUENSI = ['Jarang', 'Hilang timbul', 'Terus menerus'] as const;
export const NYERI_MENJALAR = ['Tidak', 'Ya'] as const;

export const SECONDARY_TEMUAN = [
	'Nyeri',
	'Keterbatasan gerak',
	'Deformitas',
	'Abrasi',
	'Laserasi',
	'Kontusio',
	'Luka bakar',
	'Gigitan',
	'Tusuk',
	'V. Appertum',
	'Ptichiae',
	'Lainnya'
] as const;

export const STATUS_PSIKOLOGI = [
	'Cemas',
	'Takut',
	'Marah',
	'Sedih',
	'Kecenderungan Bunuh Diri',
	'Lainnya'
] as const;

export const STATUS_MENTAL = [
	'Sadar dan orientasi baik',
	'Ada masalah perilaku',
	'Perilaku kekerasan yang dialami pasien sebelumnya'
] as const;

export const HUBUNGAN_KELUARGA = ['Baik', 'Tidak Baik'] as const;
export const TEMPAT_TINGGAL = ['Rumah', 'Apartemen', 'Panti', 'Lainnya'] as const;

export const STATUS_EKONOMI = [
	'Dinas',
	'Asuransi',
	'Biaya Sendiri',
	'Perusahaan',
	'Jaminan',
	'Lainnya'
] as const;

export const AKTIFITAS_SEHARI_HARI = ['Mandiri', 'Dengan bantuan'] as const;

/** Intervensi wajib bila salah satu skrining risiko jatuh = "Ya" */
export const JATUH_INTERVENSI = [
	'Pasang pagar pengaman dan kunci roda tempat tidur',
	'Edukasi Pencegahan Risiko Jatuh',
	'Pasang Sign Clip Fall Risk Pada Gelang Identitas Pasien'
] as const;

export const NUTRISI_STATUS_GIZI = ['Baik', 'Cukup', 'Buruk'] as const;

export const MASALAH_KEPERAWATAN = [
	'Gangguan jalan nafas',
	'Tidak efektifnya bersihan jalan nafas',
	'Pola nafas tidak efektif',
	'Gangguan pertukaran gas',
	'Penurunan curah jantung',
	'Ketidakefektifan perfusi jaringan serebral',
	'Gangguan rasa nyaman nyeri',
	'Gangguan risiko volume cairan tubuh',
	'Risiko gangguan termoregulasi',
	'Retensi urin',
	'Risiko/ aktual infeksi',
	'Konstipasi',
	'Risiko/ aktual perilaku kekerasan'
] as const;

export interface TujuanSubDef {
	id: string;
	label: string;
	inputId?: string;
	unit?: string;
}
export interface TujuanDef {
	id: string;
	title: string;
	subs: TujuanSubDef[];
}

/** 13 kelompok tujuan terukur beserta sub-kriteria hasil */
export const TUJUAN_TERUKUR: TujuanDef[] = [
	{
		id: 'tt_1',
		title: 'Jalan nafas bebas',
		subs: [
			{ id: 'tt_1a', label: 'Tidak ada sumbatan' },
			{ id: 'tt_1b', label: 'Pergerakan dada seimbang' },
			{ id: 'tt_1c', label: 'Tidak ada sionasis' }
		]
	},
	{
		id: 'tt_2',
		title: 'Bersihan jalan nafas efektif',
		subs: [
			{ id: 'tt_2a', label: 'Suara nafas vesikuler' },
			{ id: 'tt_2b', label: 'RR 16-24 X/ Menit' },
			{ id: 'tt_2c', label: 'Sat O2 95- 100%' }
		]
	},
	{
		id: 'tt_3',
		title: 'Pola nafas efektif',
		subs: [
			{ id: 'tt_3a', label: 'RR 16-24 X/ Menit' },
			{ id: 'tt_3b', label: 'Tidak menggunakan alat bantu nafas' }
		]
	},
	{
		id: 'tt_4',
		title: 'Pertukaran gas adekuat',
		subs: [
			{ id: 'tt_4a', label: 'Suara nafas vesikuler' },
			{ id: 'tt_4b', label: 'RR 16-24 X/ Menit' }
		]
	},
	{
		id: 'tt_5',
		title: 'Curah jantung adekuat',
		subs: [
			{ id: 'tt_5a', label: 'TD', inputId: 'tt_5a_td', unit: 'mmHg' },
			{ id: 'tt_5b', label: 'Nadi', inputId: 'tt_5b_nadi', unit: 'x/mnt' },
			{ id: 'tt_5c', label: 'Akral hangat' },
			{ id: 'tt_5d', label: 'Urine output 0,5 ml/kgBB/jam' }
		]
	},
	{
		id: 'tt_6',
		title: 'Perfusi jaringan cerebral adekuat',
		subs: [
			{ id: 'tt_6a', label: 'Kesadaran Compos Mentis' },
			{ id: 'tt_6b', label: 'GCS 12-15' },
			{ id: 'tt_6c', label: 'Pupil isokor dan reflek cahaya positif' },
			{ id: 'tt_6d', label: 'TD', inputId: 'tt_6d_td', unit: 'mmHg' },
			{ id: 'tt_6e', label: 'Suhu badan 36-37 °C' },
			{ id: 'tt_6f', label: 'Saturasi O2 95- 100%' }
		]
	},
	{
		id: 'tt_7',
		title: 'Nyeri hilang',
		subs: [
			{ id: 'tt_7a', label: 'Ekspresi wajah rileks' },
			{ id: 'tt_7b', label: 'Sikap tubuh rikes' },
			{ id: 'tt_7c', label: 'Skala nyeri 0' }
		]
	},
	{
		id: 'tt_8',
		title: 'Volume cairan tubuh seimbang',
		subs: [
			{ id: 'tt_8a', label: 'Suhu badan 36-37 °C' },
			{ id: 'tt_8b', label: 'Nadi', inputId: 'tt_8b_nadi', unit: 'x/mnt' }
		]
	},
	{
		id: 'tt_9',
		title: 'Mempertahankan Normatermi',
		subs: [
			{ id: 'tt_9a', label: 'Akral hangat' },
			{ id: 'tt_9b', label: 'Bayi menangis kuat dan aktif' },
			{ id: 'tt_9c', label: 'Refleks hisap baik' },
			{ id: 'tt_9d', label: 'Tidak ada sklerema' },
			{ id: 'tt_9e', label: 'Tidak ada Curtis mamomarta' },
			{ id: 'tt_9f', label: 'Bayi suhu 36.5-37.5°C, Pernafasan 40-60 kali/ menit' }
		]
	},
	{
		id: 'tt_10',
		title: 'Menegakkan kembali pola berkemih',
		subs: [{ id: 'tt_10a', label: 'Mengosongkan kandung kemih dengan baik' }]
	},
	{
		id: 'tt_11',
		title: 'Tidak terjadi infeksi',
		subs: [
			{ id: 'tt_11a', label: 'Suhu tubuh 36-37 °C' },
			{ id: 'tt_11b', label: 'Leukosit 5.000-10.000' },
			{ id: 'tt_11c', label: 'Melakukan tindakan invasive dengan sterilisasi' }
		]
	},
	{
		id: 'tt_12',
		title: 'Menetapkan pola regular dari pergerakan usus',
		subs: [
			{ id: 'tt_12a', label: 'Ada pergerakan usus' },
			{ id: 'tt_12b', label: 'Feses dapat lewat dengan mudah' }
		]
	},
	{
		id: 'tt_13',
		title: 'Mampu membina hubungan saling percaya',
		subs: [
			{ id: 'tt_13a', label: 'Wajah cerah' },
			{ id: 'tt_13b', label: 'Ada kontak mata' }
		]
	}
];

/** 46 item rencana keperawatan (kolom kiri & kanan pada halaman 3/3) */
export const RENCANA_KEPERAWATAN: string[] = [
	'Lakukan manuver jaw trust, head thilt dan chin lift.',
	'Keluarkan benda asing, lakukan suction, needle cricothyroidectomy',
	'Pasang OPA, NPA, ETT, stabilisasi cervical (collar brace).',
	'Suction bronchial washing',
	'Melakukan nebulizer',
	'Melakukan intubasi',
	'Melakukan pemasangan ventilator',
	'Berikan O2 sesuai kebutuhan melalui nasal canula / masker.',
	'Monitor Sa O2',
	'Pasang infus, sampel darah, cek AGD.',
	'Hentikan perdarahan, KIE banyak minum.',
	'Berikan cairan intravena, cairan koloid, darah atau produk darah,',
	'Awasi tetesan cairan',
	'Memberikan infuse/ obat dengan infuse pump atau syringe pump',
	'Memberikan injeksi IV /IM / SC /IC',
	'Memasang darah untuk transfusi',
	'Pasang dower kateter untuk monitor cairan keluar',
	'Monitor intake dan output cairan.',
	'Monitor EKG',
	'Kaji turgor kulit dan membran mukosa mulut.',
	'Monitor tingkat kesadaran secara periodik.',
	'Monitor pupil dan reflek cahaya',
	'Pasang pengaman, spalk, lakukan imobilisasi.',
	'Kaji tanda-tanda kompartemen pada daerah distal dari fraktur',
	'Lakukan pengikatan pasien, kolaborasi obat penenang.',
	'Pasang NGT.',
	'Berikan posisi semifowler bila tidak ada kontraindikasi',
	'Monitor tanda-tanda vital secara periodik.',
	'Merekam EKG',
	'Lakukan perawatan luka dengan teknik septik aseptik',
	'Gunakan selimut hangat untuk menaikkan suhu tubuh',
	'Gunakan ice pack untuk menurunkan suhu tubuh',
	'Tempatkan bayi baru lahir di Infant Warmer',
	'Atur suhu inkubator sesuai kebutuhan',
	'Atasi nyeri, delegatif pemberian analgetika, teknik distraksi, relaksasi.',
	'Pastikan pengaman terpasang dan rem tempat tidur terkunci dengan baik.',
	'Pasang gelang kuning pada pasien sebagai penanda pasien perlu pengawasan dari resiko jatuh',
	'Asisten memasang WSD',
	'Memberikan obat secara oral',
	'Cukur daerah yang akan dioperasi dengan privasi',
	'Melakukan resusitasi jantung paru',
	'Melakukan defibrilasi/ cardiversi',
	'Memberikan KIE (Komunikasi Informasi Edukasi)',
	'Menyiapkan pasien pindah',
	'Mengantar pasien ke Rawat Inap/ Kamar Operasi/ Ruang Tindakan',
	'Merawat jenazah dengan privasi'
];

/** Label deskriptif untuk skala nyeri 0-10 */
export function painDescription(v: number): string {
	if (v >= 1 && v <= 3) return 'Nyeri Ringan';
	if (v >= 4 && v <= 6) return 'Nyeri Sedang';
	if (v >= 7 && v <= 9) return 'Nyeri Berat';
	if (v === 10) return 'Nyeri Sangat Berat';
	return 'Tidak Nyeri';
}

/** Kategori IMT sesuai ambang UI */
export function imtCategory(imt: number): string {
	if (imt < 18.5) return 'Kurus';
	if (imt <= 25.0) return 'Normal';
	return 'Berlebih';
}
