import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.annonces.scroller',
  appName: 'Text Scroller',
  webDir: 'dist',
  plugins: {
    StatusBar: {
      style: 'DARK'
    }
  }
};

export default config;
