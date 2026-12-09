import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const appBuildId = process.env.RENDER_GIT_COMMIT || new Date().toISOString()

export default defineConfig({
  define: {
    __APP_BUILD_ID__: JSON.stringify(appBuildId),
  },
  plugins: [
    react(),
    {
      name: 'emit-app-version',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'app-version.json',
          source: JSON.stringify(
            {
              buildId: appBuildId,
              apkVersionCode: 3,
              apkVersionName: '1.2',
            },
            null,
            2,
          ),
        })
      },
    },
  ],
  server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
})
