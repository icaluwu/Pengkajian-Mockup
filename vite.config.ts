import { sveltekit } from '@sveltejs/kit/vite';
import adapterNode from '@sveltejs/adapter-node';
import adapterVercel from '@sveltejs/adapter-vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Vercel menandai proses build-nya dengan env VERCEL=1, dan di sana wajib memakai
// adapter-vercel. Di lokal tetap adapter-node supaya `npm run build` + `node build`
// bisa dijalankan offline seperti biasa.
const adapter = process.env.VERCEL ? adapterVercel({ runtime: 'nodejs22.x' }) : adapterNode();

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			adapter
		})
	],
	server: {
		port: 5173
	}
});
