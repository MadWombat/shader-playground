import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

// Recreate __dirname for ESM so path.resolve works
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: '',
  server: {
    fs: {
      // add the absolute path that holds your shaders
      allow: [
        path.resolve(__dirname),
        path.resolve(__dirname, 'public'),
        path.resolve(__dirname, 'shaders')
      ]
    }
  },
  resolve: {
    alias: {
      '@shaders': path.resolve(__dirname, 'shaders')
    }
  }
});