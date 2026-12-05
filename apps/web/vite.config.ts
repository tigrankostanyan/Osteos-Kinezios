import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'zlib';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const API_PROXY_TARGET = process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:3300';
const LUCIDE_ICONS_DIR = path.resolve(__dirname, 'node_modules/lucide-react/dist/esm/icons');

function toKebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
}

/**
 * Rewrites named value imports from `lucide-react` to direct per-icon ESM modules
 * (`lucide-react/dist/esm/icons/<kebab>.js`) so neither dev nor production loads the
 * full barrel index while preserving TypeScript types at author time.
 */
function lucideDirectImportsPlugin(): Plugin {
  const iconFileCache = new Map<string, boolean>();
  const hasIconFile = (kebab: string): boolean => {
    const cached = iconFileCache.get(kebab);
    if (cached !== undefined) return cached;
    const exists = fs.existsSync(path.join(LUCIDE_ICONS_DIR, `${kebab}.js`));
    iconFileCache.set(kebab, exists);
    return exists;
  };

  return {
    name: 'lucide-direct-imports',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('node_modules') || !/\.[jt]sx?$/.test(id)) return null;
      if (!code.includes('lucide-react')) return null;

      let changed = false;
      const rewritten = code.replace(
        /import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]\s*;?/g,
        (fullMatch, specifiers: string) => {
          const items = specifiers
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

          const directLines: string[] = [];
          const fallbackItems: string[] = [];

          for (const item of items) {
            if (/^type\s+/.test(item)) {
              fallbackItems.push(item);
              continue;
            }
            const aliasMatch = item.match(/^(\w+)\s+as\s+(\w+)$/);
            const imported = aliasMatch ? aliasMatch[1] : item;
            const local = aliasMatch ? aliasMatch[2] : item;
            const kebab = toKebabCase(imported);

            if (hasIconFile(kebab)) {
              directLines.push(
                `import ${local} from 'lucide-react/dist/esm/icons/${kebab}.js';`
              );
            } else {
              fallbackItems.push(item);
            }
          }

          if (directLines.length === 0) return fullMatch;
          changed = true;
          if (fallbackItems.length > 0) {
            directLines.push(`import { ${fallbackItems.join(', ')} } from 'lucide-react';`);
          }
          return directLines.join('\n');
        }
      );

      return changed ? { code: rewritten, map: null } : null;
    },
  };
}

/**
 * Generates pre-compressed .gz and .br files for static text/JS/CSS assets in dist/
 * so CDNs and reverse proxies (Nginx, Cloudflare, Caddy) can serve pre-compressed payloads.
 */
function compressAssetsPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'compress-assets',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const compressDir = (dir: string) => {
        if (!fs.existsSync(dir)) return;
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            compressDir(fullPath);
            continue;
          }
          if (!/\.(js|css|html|svg|json|xml|txt)$/i.test(entry.name)) continue;
          const raw = fs.readFileSync(fullPath);
          if (raw.length < 1024) continue;

          fs.writeFileSync(`${fullPath}.gz`, gzipSync(raw, { level: 9 }));
          fs.writeFileSync(
            `${fullPath}.br`,
            brotliCompressSync(raw, {
              params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 },
            })
          );
        }
      };
      compressDir(outDir);
    },
  };
}

const devSecurityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const previewSecurityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const INITIAL_LUCIDE_ICONS = new Set([
  'menu',
  'phone',
  'check',
  'globe',
  'chevron-down',
  'arrow-up-right',
  'circle-check',
  'check-circle-2',
  'download',
  'star',
  'users',
  'calendar',
  'trophy',
  'map-pin',
]);

export default defineConfig({
  plugins: [lucideDirectImportsPlugin(), react(), compressAssetsPlugin()],
  optimizeDeps: {
    include: [
      'lucide-react',
      'framer-motion',
      'react',
      'react-dom',
      '@tanstack/react-router',
      'i18next',
      'react-i18next',
    ],
  },
  server: {
    headers: devSecurityHeaders,
    fs: {
      strict: true,
    },
    proxy: {
      '/api': {
        target: API_PROXY_TARGET,
        changeOrigin: true,
      },
      '/images': {
        target: API_PROXY_TARGET,
        changeOrigin: true,
      },
    },
  },
  preview: {
    headers: previewSecurityHeaders,
    proxy: {
      '/api': {
        target: API_PROXY_TARGET,
        changeOrigin: true,
      },
      '/images': {
        target: API_PROXY_TARGET,
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  esbuild: {
    drop: ['console', 'debugger'],
    legalComments: 'none',
  },
  build: {
    target: 'es2020',
    minify: 'esbuild',
    cssMinify: true,
    sourcemap: false,
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/@tanstack/react-router')) {
            return 'router-vendor';
          }
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion-')) {
            return 'motion-vendor';
          }
          if (id.includes('node_modules/i18next') || id.includes('node_modules/react-i18next')) {
            return 'i18n-vendor';
          }
          if (
            id.includes('node_modules/lucide-react/dist/esm/createLucideIcon') ||
            id.includes('node_modules/lucide-react/dist/esm/Icon') ||
            id.includes('node_modules/lucide-react/dist/esm/shared/')
          ) {
            return 'react-vendor';
          }
          const lucideMatch = id.match(/node_modules\/lucide-react\/dist\/esm\/icons\/([^/]+)\.js$/);
          if (lucideMatch && !INITIAL_LUCIDE_ICONS.has(lucideMatch[1])) {
            return 'icons-lazy';
          }
          return undefined;
        },
      },
    },
  },
});
