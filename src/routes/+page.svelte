<script lang="ts">
	import PengkajianForm from '#lib/components/PengkajianForm.svelte';

	let { form }: { form?: { errors?: Record<string, string> } | null } = $props();

	const errors = $derived(form?.errors ?? {});
</script>

<PengkajianForm mode="create" action="?/save" {errors} />
