import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base precisa ser "/nome-do-repositorio/" para funcionar no GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: '/bullyapp/',
});
