import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.dongseo.campusguide',
  appName: '동서대 캠퍼스맵',
  webDir: 'dist',
  server: {
    url: 'https://directiondongseo.onrender.com',
    cleartext: false,
    androidScheme: 'https',
    allowNavigation: ['directiondongseo.onrender.com'],
    errorPath: 'offline.html',
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
