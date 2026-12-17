import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import tsConfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite'; // Descomenta si usas Tailwind v4
// import { nitro } from 'nitro/vite'; // Descomenta si necesitas un preset específico (ej. Vercel)

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      server: { entry: 'server' },
    }),
    react(),
    // nitro({ preset: 'vercel' }), // Ejemplo para desplegar en Vercel
  ]
});