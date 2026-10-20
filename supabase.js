import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wxrfmiiqevbprjakvpgr.supabase.co/rest/v1/'; // Make sure this ends in .co
const supabaseAnonKey = 'sb_publishable_PiRq-Y4DtOIeKzdF9V5Dwg_X7o12k-K'; // The long string

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});