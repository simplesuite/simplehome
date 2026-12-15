import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'prompt',
            includeAssets: ['simplehome.svg', 'simplehome.png', 'favicon.ico', 'android-chrome-192x192.png', 'apple-touch-icon.png', 'simplehome-maskable.png'],
            workbox: {
                clientsClaim: true,
                globIgnores: ['**/config.js'],
                navigateFallbackDenylist: [/^\/config\.js$/],
            },
            manifest: {
                short_name: 'simpleHome',
                name: 'simpleHome',
                description: 'Home maintenance, projects, and assets.',
                icons: [
                    { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                    { src: '/simplehome.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                    { src: '/simplehome-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
                start_url: '/',
                display: 'standalone',
                theme_color: '#161719',
                background_color: '#161719',
            },
        }),
    ],
    server: { port: 3000 },
});
