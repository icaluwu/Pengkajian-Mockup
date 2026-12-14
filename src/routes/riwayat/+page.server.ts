import { listPengkajian } from '#lib/server/db';

export function load() {
	return { items: listPengkajian() };
}
