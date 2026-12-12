import type { ConfigContext, ExpoConfig } from 'expo/config';

// Настройките на приложението. Ключовете идват от .env (виж .env.example),
// за да не са записани в кода. Expo зарежда .env сам при start/run/build.
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'TrailGuard',
  slug: 'trailguard',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'trailguard',
  userInterfaceStyle: 'light',
  android: {
    package: 'bg.tues.trailguard',
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#1F6F5C',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    'expo-sqlite',
    'expo-sharing',
    // @rnmapbox/maps вече не иска отделен токен за сваляне на SDK-то.
    // Публичният токен (pk.…) се задава в кода с Mapbox.setAccessToken.
    '@rnmapbox/maps',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    ...config.extra,
  },
});
