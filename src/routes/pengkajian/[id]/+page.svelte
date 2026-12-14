<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import AppHeader from '#lib/components/AppHeader.svelte';
	import PengkajianForm from '#lib/components/PengkajianForm.svelte';
	import PengkajianDokumen from '#lib/components/PengkajianDokumen.svelte';
	import type { Pengkajian } from '#lib/types/pengkajian';

	let {
		data,
		form
	}: {
		data: { pengkajian: Pengkajian };
		form?: { errors?: Record<string, string> } | null;
	} = $props();

	let editing = $state(page.url.searchParams.get('edit') === '1');
	const saved = $derived(page.url.searchParams.get('saved') === '1');
	const errors = $derived(form?.errors ?? {});

	function printDoc() {
		window.print();
	}
	function startEdit() {
		editing = true;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
	async function cancelEdit() {
		editing = false;
		await goto(`/pengkajian/${data.pengkajian.id}`);
	}
</script>

<AppHeader current="riwayat">
	{#snippet actions()}
		<a
			href="/riwayat"
			class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-teal-50 text-xs font-medium transition"
			>← Riwayat</a
		>
		{#if editing}
			<button
				type="button"
				onclick={cancelEdit}
				class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-medium transition cursor-pointer"
				>Batal Edit</button
			>
		{:else}
			<button
				type="button"
				onclick={startEdit}
				class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-semibold shadow-sm transition cursor-pointer"
				>Edit</button
			>
			<button
				type="button"
				onclick={printDoc}
				class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-medium transition cursor-pointer"
				>Cetak / PDF</button
			>
			<form
				method="POST"
				action="?/delete"
				class="inline"
				onsubmit={(e) => {
					if (!confirm('Hapus data pengkajian ini secara permanen?')) e.preventDefault();
				}}
			>
				<button
					type="submit"
					class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-medium transition cursor-pointer"
					>Hapus</button
				>
			</form>
		{/if}
	{/snippet}
</AppHeader>

{#if saved && !editing}
	<div class="max-w-6xl w-full mx-auto px-3 sm:px-5 pt-4">
		<div class="rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm px-4 py-3">
			Data pengkajian berhasil disimpan.
		</div>
	</div>
{/if}

{#if editing}
	<PengkajianForm
		initial={data.pengkajian}
		mode="edit"
		action="?/update"
		{errors}
	/>
{:else}
	<main class="max-w-6xl w-full mx-auto px-3 sm:px-5 py-5 flex-1">
		<PengkajianDokumen pengkajian={data.pengkajian} />
	</main>
{/if}
