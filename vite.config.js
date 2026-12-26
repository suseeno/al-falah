import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/** Mengubah folder sumber/ menjadi app.js dan gaya.css di folder utama. */
export default defineConfig({
    plugins: [tailwindcss()],
    publicDir: false,
    build: {
        outDir: '.', emptyOutDir: false, assetsInlineLimit: 1e6, cssCodeSplit: false,
        rollupOptions: { input: 'sumber/situs.js', output: { format: 'iife', entryFileNames: 'app.js', assetFileNames: 'gaya[extname]' } },
    },
});
