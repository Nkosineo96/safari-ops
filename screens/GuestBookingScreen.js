import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { supabase } from '../supabase';

export default function GuestBookingScreen({ navigation }) {
  const t = useTheme();
  const [name, setName] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [unit, setUnit] = useState('Unit 1 · River Tent');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleBooking = async () => {
    if (!name || !checkIn || !checkOut) {
      alert('Please fill in all fields (format dates as YYYY-MM-DD).');
      return;
    }
    
    setLoading(true);
    
    // Simple calculation
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const nights = Math.max(1, Math.round((outDate - inDate) / (1000 * 60 * 60 * 24)));
    const total = nights * 2400;

    const newBooking = {
      id: 'guest_' + Date.now().toString(36),
      ref: 'WEB-' + Math.floor(Math.random() * 10000),
      guest: name,
      unit: unit,
      "checkIn": inDate.toISOString(),
      "checkOut": outDate.toISOString(),
      arrival: inDate.toISOString(),
      departure: outDate.toISOString(),
      time: '14:00',
      nights: nights,
      total: total,
      paid: 0,
      currency: 'ZAR',
      status: 'Pending',
      notes: 'Booked via Guest App. Awaiting deposit.',
      "updatedAt": new Date().toISOString()
    };

    const { error } = await supabase.from('bookings').insert([newBooking]);

    setLoading(false);
    if (error) {
      alert("Error: " + error.message);
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <Screen>
        <View style={s.center}>
          <Ionicons name="checkmark-circle" size={80} color={t.accent} />
          <Text style={[t.font.display, { color: t.text, marginTop: 16, textAlign: 'center' }]}>Booking Received!</Text>
          <Text style={[t.font.body, { color: t.textMuted, marginTop: 8, textAlign: 'center' }]}>
            Thank you, {name}. The lodge will contact you shortly to confirm your stay and arrange payment.
          </Text>
          <Pressable onPress={() => navigation.goBack()} style={[s.btn, { backgroundColor: t.accent, marginTop: 32, width: '100%' }]}>
            <Text style={s.btnText}>Back to Login</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Pressable onPress={() => navigation.goBack()} style={{ marginBottom: 20 }}>
          <Ionicons name="arrow-back" size={24} color={t.text} />
        </Pressable>

        <Text style={[t.font.display, { color: t.text }]}>Book Your Stay</Text>
        <Text style={[t.font.body, { color: t.textMuted, marginTop: 4, marginBottom: 24 }]}>Kruger River Lodge · Mpumalanga</Text>

        <Text style={s.label}>Full Name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="e.g. John Doe" placeholderTextColor={t.textMuted} style={s.input} />

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Check-in (YYYY-MM-DD)</Text>
            <TextInput value={checkIn} onChangeText={setCheckIn} placeholder="2026-11-01" placeholderTextColor={t.textMuted} style={s.input} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Check-out (YYYY-MM-DD)</Text>
            <TextInput value={checkOut} onChangeText={setCheckOut} placeholder="2026-11-03" placeholderTextColor={t.textMuted} style={s.input} />
          </View>
        </View>

        <Text style={[s.label, { marginTop: 16 }]}>Select Accommodation</Text>
        <View style={s.unitBox}>
          {['Unit 1 · River Tent', 'Unit 5 · Bush Suite', 'Unit 7 · River Tent'].map((u) => (
            <Pressable key={u} onPress={() => setUnit(u)} style={[s.unitBtn, unit === u && { backgroundColor: t.accent, borderColor: t.accent }]}>
              <Text style={{ color: unit === u ? '#FFF' : t.text, fontWeight: '600' }}>{u}</Text>
            </Pressable>
          ))}
        </View>

        <View style={s.priceCard}>
          <Text style={[t.font.body, { color: t.textMuted }]}>Estimated Total</Text>
          <Text style={[t.font.title, { color: t.text, marginTop: 4 }]}>R 2,400 / night</Text>
        </View>

        <Pressable onPress={handleBooking} disabled={loading} style={[s.btn, { backgroundColor: t.accent, opacity: loading ? 0.7 : 1 }]}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={s.btnText}>Request Booking</Text>}
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '700', color: '#7C7663', marginBottom: 8, textTransform: 'uppercase' },
  input: { backgroundColor: '#FBF7EE', borderWidth: 1, borderColor: '#E4DCC9', borderRadius: 12, padding: 16, fontSize: 16, color: '#22271F' },
  unitBox: { gap: 8 },
  unitBtn: { padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E4DCC9', backgroundColor: '#FBF7EE' },
  priceCard: { backgroundColor: '#E4EFE6', padding: 16, borderRadius: 12, marginVertical: 24 },
  btn: { height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '700' }
});