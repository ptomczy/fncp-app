import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fncp.app',
  appName: 'FNCP',
  webDir: 'dist/frontend/browser',
  server: {
    androidScheme: 'https',
    cleartext: false
  }
};

export default config;
