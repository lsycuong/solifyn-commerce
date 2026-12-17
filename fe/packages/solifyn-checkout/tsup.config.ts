import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    react: 'src/checkout.tsx',
  },
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  minify: false,
});
