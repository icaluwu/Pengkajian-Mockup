<script lang="ts">
	import AppHeader from '#lib/components/AppHeader.svelte';
	import type { PengkajianRingkas } from '#lib/types/pengkajian';

	let { data }: { data: { items: PengkajianRingkas[] } } = $props();

	let q = $state('');

	const items = $derived(
		data.items.filter((it) => {
			const key = q.trim().toLowerCase();
			if (key === '') return true;
			return (
				it.nama_pasien.toLowerCase().includes(key) ||
				it.no_rm.toLowerCase().includes(key) ||
				(it.diagnosa_medis ?? '').toLowerCase().includes(key)
			);
		})
	);

	function jkLabel(jk: 'L' | 'P' | null): string {
		if (jk === 'L') return 'Laki-laki';
		if (jk === 'P') return 'Perempuan';
		return '-';
	}
</script>

<AppHeader current="riwayat" />

<main class="max-w-6xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-5 flex-1">
	<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
		<div>
			<h2 class="text-lg font-bold text-slate-800">Riwayat Data Tersimpan</h2>
			<p class="text-xs text-slate-500">
				Total <strong class="text-teal-700">{items.length}</strong> rekam pengkajian gawat darurat
			</p>
		</div>
		<div class="flex items-center gap-2">
			<input
				type="text"
				bind:value={q}
				placeholder="Cari nama / No. RM / diagnosa..."
				class="w-full sm:w-72 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
			/>
			<a
				href="/"
				class="shrink-0 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition"
				>+ Input Baru</a
			>
		</div>
	</div>

	<div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
		{#if items.length === 0}
			<div class="px-5 py-14 text-center">
				<p class="text-slate-500 text-sm">Belum ada data pengkajian yang tersimpan.</p>
				<a href="/" class="inline-block mt-3 text-teal-700 font-semibold text-sm hover:underline"
					>Mulai input pengkajian baru</a
				>
			</div>
		{:else}
			<!-- Mobile: daftar kartu (lebih ramah layar kecil daripada tabel) -->
			<div class="sm:hidden divide-y divide-slate-100">
				{#each items as it (it.id)}
					<div class="p-4">
						<div class="flex items-start justify-between gap-3">
							<div class="min-w-0">
								<div class="font-semibold text-slate-800 truncate">{it.nama_pasien}</div>
								<div class="text-[11px] text-slate-500 font-mono mt-0.5">
									{it.no_rm} • {jkLabel(it.jenis_kelamin)}
								</div>
							</div>
							<span class="shrink-0 text-[10px] text-slate-400">
								{it.tanggal_pengkajian ?? it.created_at}
							</span>
						</div>
						<div class="mt-2 text-xs text-slate-600 line-clamp-2">{it.diagnosa_medis ?? '-'}</div>
						<div class="mt-1 text-[11px] text-slate-500">Perawat: {it.nama_perawat ?? '-'}</div>
						<div class="mt-3 flex gap-2">
							<a
								href="/pengkajian/{it.id}"
								class="flex-1 text-center px-3 py-2 rounded-lg border border-teal-600 text-teal-700 text-xs font-semibold active:bg-teal-50 transition"
								>Lihat</a
							>
							<a
								href="/pengkajian/{it.id}?edit=1"
								class="flex-1 text-center px-3 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold active:bg-slate-900 transition"
								>Edit</a
							>
						</div>
					</div>
				{/each}
			</div>

			<!-- Tablet & desktop: tabel -->
			<div class="hidden sm:block overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
							<th class="text-left px-4 py-3 font-semibold">No. RM</th>
							<th class="text-left px-4 py-3 font-semibold">Nama Pasien</th>
							<th class="text-left px-4 py-3 font-semibold">JK</th>
							<th class="text-left px-4 py-3 font-semibold">Diagnosa Medis</th>
							<th class="text-left px-4 py-3 font-semibold">Perawat</th>
							<th class="text-left px-4 py-3 font-semibold">Tanggal</th>
							<th class="text-right px-4 py-3 font-semibold">Aksi</th>
						</tr>
					</thead>
					<tbody>
						{#each items as it (it.id)}
							<tr class="border-t border-slate-100 hover:bg-slate-50/70">
								<td class="px-4 py-3 font-mono text-xs text-slate-700">{it.no_rm}</td>
								<td class="px-4 py-3 font-medium text-slate-800">{it.nama_pasien}</td>
								<td class="px-4 py-3 text-slate-600">{jkLabel(it.jenis_kelamin)}</td>
								<td class="px-4 py-3 text-slate-600 max-w-xs truncate" title={it.diagnosa_medis ?? ''}>
									{it.diagnosa_medis ?? '-'}
								</td>
								<td class="px-4 py-3 text-slate-600">{it.nama_perawat ?? '-'}</td>
								<td class="px-4 py-3 text-slate-600">{it.tanggal_pengkajian ?? it.created_at}</td>
								<td class="px-4 py-3 text-right whitespace-nowrap">
									<a
										href="/pengkajian/{it.id}"
										class="inline-block px-3 py-1.5 rounded-lg border border-teal-600 text-teal-700 text-xs font-semibold hover:bg-teal-50 transition"
										>Lihat</a
									>
									<a
										href="/pengkajian/{it.id}?edit=1"
										class="inline-block ml-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 transition"
										>Edit</a
									>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</main>
