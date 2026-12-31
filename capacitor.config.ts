import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.richardhenryjames.metrodrive',
  appName: 'Metro Drive 3D',
  webDir: 'dist',
  backgroundColor: '#05080f',
  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
