import baseConfig from './tailwind.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/features/admin/**/*.{js,ts,jsx,tsx}',
    './src/app/ProtectedAdminView.tsx',
  ],
  corePlugins: {
    preflight: false,
    container: false,
  },
  theme: baseConfig.theme,
  plugins: [],
};
