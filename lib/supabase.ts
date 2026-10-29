import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = 'https://ujzoqlmgxjslxbeeuspk.supabase.co/rest/v1/';
const supabaseAnonKey = 'sb_publishable_Sq1BpBwAD0sl0ipuJ7Q2Bw_A7OFIYc1';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});