import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'prompt',
            includeAssets: ['simplehome.svg', 'simplehome.png', 'favicon.ico', 'android-chrome-192x192.png', 'apple-touch-icon.png'],
            workbox: { globIgnores: ['**/config.js'] },
            manifest: {
                short_name: 'simpleHome',
                name: 'simpleHome',
                description: 'Home maintenance, projects, and assets.',
                icons: [
                    { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/simplehome.png', sizes: '512x512', type: 'image/png' },
                ],
                start_url: '/',
                display: 'standalone',
                theme_color: '#153c33',
                background_color: '#161719',
            },
        }),
    ],
    server: { port: 3000 },
});
