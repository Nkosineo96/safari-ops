import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wxrfmiiqevbprjakvpgr.supabase.co/rest/v1/'; // Make sure this ends in .co
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4cmZtaWlxZXZicHJqYWt2cGdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0NzkwNzAsImV4cCI6MjEwODA1NTA3MH0.Ys2xSopIsRRVY2q73zPn2IFXirZypXFzYSs0TvPDddU'; // The long string

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});