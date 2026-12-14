<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		current = 'input',
		progress = undefined,
		actions = undefined
	}: {
		current?: 'input' | 'riwayat';
		progress?: number;
		actions?: Snippet;
	} = $props();

	const navLink =
		'px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap shrink-0';
	const navOn = 'bg-white/25 border-white/30 text-white';
	const navOff = 'bg-white/10 border-white/20 text-teal-50 hover:bg-white/20';

	// Logo: pakai /logo.png bila tersedia (aset resmi), jika tidak jatuh ke /logo.svg,
	// dan terakhir ke emblem teks "TNI AD" supaya header tidak pernah rusak.
	let logoSrc = $state('/logo.png');
	let logoOk = $state(true);
	function onLogoError() {
		if (logoSrc === '/logo.png') logoSrc = '/logo.svg';
		else logoOk = false;
	}
</script>

<header
	class="no-print bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 text-white shadow-md sticky top-0 z-40"
>
	<div class="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-3">
		<a href="/" class="flex items-center gap-2.5 min-w-0 flex-1">
			{#if logoOk}
				<img
					src={logoSrc}
					alt="Logo RSPAD Gatot Soebroto"
					class="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0 drop-shadow"
					onerror={onLogoError}
				/>
			{:else}
				<div
					class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/25 shrink-0 text-[9px] font-bold leading-tight text-center"
				>
					TNI<br />AD
				</div>
			{/if}
			<div class="min-w-0">
				<div
					class="hidden sm:block text-[10px] uppercase tracking-wider text-teal-100 font-medium truncate"
				>
					Markas Besar TNI Angkatan Darat • RSPAD Gatot Soebroto
				</div>
				<h1 class="text-[13px] sm:text-lg font-bold leading-tight truncate">
					Pengkajian Keperawatan Gawat Darurat
				</h1>
			</div>
		</a>

		<div class="flex items-center gap-1.5 shrink-0">
			<span class="hidden lg:inline-block text-[11px] bg-black/20 px-2.5 py-1 rounded-lg text-teal-50"
				>Rev.VI/I/2020/RM-004a.2</span
			>
			<a href="/" class="{navLink} {current === 'input' ? navOn : navOff}">Input Baru</a>
			<a href="/riwayat" class="{navLink} {current === 'riwayat' ? navOn : navOff}">Riwayat</a>
		</div>
	</div>

	{#if actions}
		<div class="max-w-6xl mx-auto px-3 sm:px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
			{@render actions()}
		</div>
	{/if}

	{#if progress !== undefined}
		<div class="w-full bg-teal-950/40 h-1.5">
			<div class="bg-amber-400 h-1.5 transition-all duration-300" style="width: {progress}%"></div>
		</div>
	{/if}
</header>
