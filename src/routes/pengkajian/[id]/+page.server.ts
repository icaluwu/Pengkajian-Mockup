import { error, fail, redirect } from '@sveltejs/kit';
import { deletePengkajian, getPengkajian, updatePengkajian } from '#lib/server/db';
import { parsePengkajianForm } from '#lib/server/pengkajian-form';
import type { Actions, PageServerLoad } from './$types';

function parseId(raw: string | undefined): number {
	const id = Number(raw);
	if (!Number.isInteger(id) || id <= 0) throw error(404, 'Data pengkajian tidak ditemukan.');
	return id;
}

export const load: PageServerLoad = ({ params }) => {
	const id = parseId(params.id);
	const pengkajian = getPengkajian(id);
	if (!pengkajian) throw error(404, 'Data pengkajian tidak ditemukan.');
	return { pengkajian };
};

export const actions = {
	update: async ({ request, params }) => {
		const id = parseId(params.id);
		const form = await request.formData();
		const { data, errors } = parsePengkajianForm(form);

		if (Object.keys(errors).length > 0) {
			return fail(400, { errors });
		}

		updatePengkajian(id, data);
		throw redirect(303, `/pengkajian/${id}?saved=1`);
	},

	delete: async ({ params }) => {
		const id = parseId(params.id);
		deletePengkajian(id);
		throw redirect(303, '/riwayat');
	}
} satisfies Actions;
