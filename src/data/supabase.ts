// Полифилът трябва да е първият импорт: supabase-js ползва URL, който в React Native е непълен.
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import type { Database } from './database.types';

// Expo вгражда EXPO_PUBLIC_* при сглобяване, затова се четат точно с тези имена.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    'Липсват EXPO_PUBLIC_SUPABASE_URL или EXPO_PUBLIC_SUPABASE_ANON_KEY. Копирай .env.example като .env и ги попълни.',
  );
}

// Единственият клиент за цялото приложение. Сесията се пази в AsyncStorage,
// затова входът остава и след рестарт.
export const supabase = createClient<Database>(url, anonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Токенът се опреснява само докато приложението е на екрана. Във фонов режим
// таймерите в React Native не са надеждни, затова опресняването спира и тръгва отново.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
