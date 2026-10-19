import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, AppImage, EmptyState } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { useStore } from '../store/Store';

const FILTERS = ['All', 'Confirmed', 'Pending', 'Checked in'];
const DAYS = ['Mon 3', 'Tue 4', 'Wed 5', 'Thu 6', 'Fri 7', 'Sat 8', 'Sun 9'];

export default function BookingsScreen({ navigation }) {
  const t = useTheme();
  const { ready, bookings, addBooking } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const [day, setDay] = useState(3);

  const list = useMemo(() => {
    if (!ready) return [];
    const term = q.trim().toLowerCase();
    return bookings.filter((b) => {
      const okF = filter === 'All' || b.status === filter;
      const okQ = !term || String(b.guest || '').toLowerCase().includes(term) || String(b.unit || '').toLowerCase().includes(term);
      return okF && okQ;
    });
  }, [ready, bookings, q, filter]);

  const s = styles(t);

  const statusStyle = (st) =>
    st === 'Checked in' ? { backgroundColor: t.accent, color: '#FFFFFF' }
      : st === 'Confirmed' ? { backgroundColor: t.accentSoft, color: t.accent }
        : { backgroundColor: t.surfaceAlt, color: t.text };

  return (
    <Screen>
      <View style={s.head}>
        <Text style={s.title}>Bookings</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable onPress={() => navigation.navigate('Booking Detail', { id: null })} style={({ pressed }) => [s.newBtn, pressed && { opacity: 0.7 }]} accessibilityLabel="New booking">
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={s.newLabel}>New</Text>
          </Pressable>
        </View>
      </View>

      <View style={s.search}>
        <Ionicons name="search" size={16} color={t.textMuted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search guest or unit"
          placeholderTextColor={t.textMuted}
          style={s.input}
          returnKeyType="search"
        />
        {q.length > 0 && (
          <Pressable onPress={() => setQ('')} hitSlop={8} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={16} color={t.textMuted} />
          </Pressable>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {FILTERS.map((f) => {
          const on = f === filter;
          return (
            <Pressable key={f} onPress={() => setFilter(f)} style={[s.chip, on && s.chipOn]}>
              <Text style={[s.chipText, on && s.chipTextOn]}>{f}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={s.strip}>
        {DAYS.map((d, i) => {
          const on = i === day;
          const today = i === 3;
          return (
            <Pressable key={d} onPress={() => setDay(i)} style={[s.day, on && s.dayOn]}>
              <Text style={[s.dayText, on && { color: '#FFFFFF' }]}>{d}</Text>
              <Text style={[s.daySub, on && { color: 'rgba(255,255,255,0.85)' }]}>{today ? 'today' : ' '}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {list.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No bookings found"
            line={q || filter !== 'All' ? 'Try a different search or filter.' : 'Create your first booking offline.'}
            actionLabel="New booking"
            onAction={() => navigation.navigate('Booking Detail', { id: null })}
          />
        ) : list.map((b, i) => {
          const st = b.status || 'Pending';
          const cs = statusStyle(st);
          return (
            <Pressable
              key={b.id || i}
              onPress={() => navigation.navigate('Booking Detail', { id: b.id })}
              style={({ pressed }) => [s.card, pressed && { opacity: 0.75 }]}
            >
              <AppImage
                source={b.photo || 'https://picsum.photos/seed/lodgeroom' + (i + 1) + '/200/200'}
                style={s.thumb}
              />
              <View style={{ flex: 1 }}>
                <Text style={s.guest} numberOfLines={1}>{String(b.guest || 'Guest')}</Text>
                <Text style={s.meta} numberOfLines={1}>
                  {String(b.unit || 'Unit —') + ' · ' + String(b.nights || 1) + ' nights · ' + String(b.note || 'Check-in upcoming')}
                </Text>
              </View>
              <View style={[s.status, { backgroundColor: cs.backgroundColor }]}>
                <Text style={[s.statusText, { color: cs.color }]} numberOfLines={1}>{st}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={s.footer}>
        <Pressable onPress={() => navigation.navigate('Booking Detail', { id: null })} style={({ pressed }) => [s.footerBtn, pressed && { opacity: 0.7 }]}>
          <Text style={s.footerLabel}>New booking</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = (t) => StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingTop: 4, paddingBottom: 14 },
  title: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '800', color: t.text },
  newBtn: { flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: t.accent },
  newLabel: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginLeft: 4 },
  search: { flexDirection: 'row', alignItems: 'center', height: 44, borderRadius: 12, backgroundColor: t.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border, paddingHorizontal: 12, marginBottom: 12 },
  input: { flex: 1, marginLeft: 8, fontSize: 15, color: t.text, padding: 0 },
  chips: { paddingBottom: 14, gap: 8 },
  chip: { height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: t.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border, justifyContent: 'center' },
  chipOn: { backgroundColor: t.accent, borderColor: t.accent },
  chipText: { fontSize: 13, fontWeight: '600', color: t.textMuted },
  chipTextOn: { color: '#FFFFFF' },
  strip: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  day: { flex: 1, height: 44, borderRadius: 12, backgroundColor: t.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: t.accent, borderColor: t.accent },
  dayText: { fontSize: 13, fontWeight: '700', color: t.text },
  daySub: { fontSize: 11, color: t.textMuted, marginTop: 1 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderRadius: 20, padding: 14, marginBottom: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  thumb: { width: 44, height: 44, borderRadius: 12, marginRight: 12 },
  guest: { fontSize: 16, fontWeight: '700', color: t.text },
  meta: { fontSize: 13, color: t.textMuted, marginTop: 3 },
  status: { height: 26, paddingHorizontal: 10, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  statusText: { fontSize: 12, fontWeight: '700' },
  footer: { paddingTop: 4, paddingBottom: 8 },
  footerBtn: { height: 52, borderRadius: 16, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
  footerLabel: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
