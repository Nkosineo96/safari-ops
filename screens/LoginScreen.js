import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { supabase } from '../supabase';

// Added { navigation } to the props
export default function LoginScreen({ navigation }) {
  const t = useTheme();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAuth = async () => {
    setLoading(true); 
    setError(null);
    
    if (!email || !password) { 
      setError('Please enter both email and password.'); 
      setLoading(false); 
      return; 
    }
    
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Account created! If you do not have email confirmation on, you are now logged in.');
      }
    } catch (err) { 
      setError(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'center' }}>
          
          <View style={s.header}>
            <View style={[s.logo, { backgroundColor: t.accent }]}>
              <Ionicons name="leaf" size={40} color="#FFF" />
            </View>
            <Text style={[t.font.display, { color: t.text, marginTop: 16 }]}>Safari Ops</Text>
            <Text style={[t.font.body, { color: t.textMuted, marginTop: 8 }]}>
              {isLogin ? 'Welcome back to the bush.' : 'Create your lodge account.'}
            </Text>
          </View>

          <View style={s.form}>
            {error && (
              <View style={s.errorBox}>
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            <Text style={s.label}>Email</Text>
            <View style={s.inputWrap}>
              <Ionicons name="mail-outline" size={20} color={t.textMuted} style={{ marginRight: 10 }} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="manager@kruger.com"
                placeholderTextColor={t.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={[t.font.body, { flex: 1, color: t.text, padding: 0 }]}
              />
            </View>

            <Text style={[s.label, { marginTop: 16 }]}>Password</Text>
            <View style={s.inputWrap}>
              <Ionicons name="lock-closed-outline" size={20} color={t.textMuted} style={{ marginRight: 10 }} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={t.textMuted}
                secureTextEntry
                style={[t.font.body, { flex: 1, color: t.text, padding: 0 }]}
              />
            </View>

            <Pressable 
              onPress={handleAuth} 
              disabled={loading} 
              style={({ pressed }) => [s.btn, pressed && { opacity: 0.8 }, loading && { opacity: 0.6 }]}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={s.btnText}>{isLogin ? 'Log In' : 'Sign Up'}</Text>}
            </Pressable>

            <Pressable onPress={() => setIsLogin(!isLogin)} style={{ marginTop: 24, alignItems: 'center' }}>
              <Text style={[t.font.label, { color: t.accent }]}>
                {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Log In'}
              </Text>
            </Pressable>

            {/* --- GUEST BOOKING SECTION --- */}
            <View style={s.guestDivider}>
              <Text style={s.guestText}>Are you a guest looking to book?</Text>
              <Pressable 
                onPress={() => navigation.navigate('GuestBooking')} 
                style={({ pressed }) => [s.guestBtn, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="bed-outline" size={18} color={t.accent} style={{ marginRight: 8 }} />
                <Text style={s.guestBtnText}>Book a Stay</Text>
              </Pressable>
            </View>

          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  form: { width: '100%', maxWidth: 400, alignSelf: 'center' },
  label: { fontSize: 13, fontWeight: '700', color: '#7C7663', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FBF7EE', borderWidth: 1, borderColor: '#E4DCC9', borderRadius: 12, paddingHorizontal: 16, height: 56 },
  btn: { height: 56, backgroundColor: '#2F6B3C', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 32 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  errorBox: { backgroundColor: '#FEE2E2', padding: 12, borderRadius: 8, marginBottom: 16 },
  errorText: { color: '#991B1B', fontSize: 14, fontWeight: '600' },
  
  // New styles for Guest Booking
  guestDivider: { marginTop: 40, borderTopWidth: 1, borderTopColor: '#E4DCC9', paddingTop: 24 },
  guestText: { textAlign: 'center', color: '#7C7663', fontSize: 14, marginBottom: 12 },
  guestBtn: { padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#2F6B3C', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  guestBtnText: { color: '#2F6B3C', fontWeight: '700', fontSize: 15 }
});