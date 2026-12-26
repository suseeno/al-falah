import { defineConfig } from 'vite';

/** Gerbang 3D dibangun terpisah karena hanya dimuat saat pembuka tampil. */
export default defineConfig({
    publicDir: false,
    build: { outDir: '.', emptyOutDir: false, rollupOptions: { input: 'sumber/gerbang.js', output: { format: 'iife', name: 'Gerbang', entryFileNames: 'gerbang.js' } } },
});
