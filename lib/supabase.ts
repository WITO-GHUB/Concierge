import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

const supabaseUrl = "https://ujzoqlmgxjslxbeeuspk.supabase.co";
const supabaseAnonKey = "sb_publishable_Sq1BpBwAD0sl0ipuJ7Q2Bw_A7OFIYc1";

let client: ReturnType<typeof createClient> | undefined;

export function getSupabase() {
  // Static web rendering has no browser storage. Create the client on first use.
  client ??= createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
  return client;
}
