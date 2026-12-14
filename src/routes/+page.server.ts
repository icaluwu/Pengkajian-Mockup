import { fail, redirect } from '@sveltejs/kit';
import { insertPengkajian } from '#lib/server/db';
import { parsePengkajianForm } from '#lib/server/pengkajian-form';
import type { Actions } from './$types';

export const actions = {
	save: async ({ request }) => {
		const form = await request.formData();
		const { data, errors } = parsePengkajianForm(form);

		if (Object.keys(errors).length > 0) {
			return fail(400, { errors });
		}

		const id = insertPengkajian(data);
		throw redirect(303, `/pengkajian/${id}?saved=1`);
	}
} satisfies Actions;
