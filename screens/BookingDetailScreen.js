import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, AppImage, Chip, Divider } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { useStore } from '../store/Store';

const PORTRAIT = 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=640&q=70';
const DUNE = 'https://picsum.photos/seed/dunewalk/640/400';

export default function BookingDetailScreen({ navigation, route }) {
  const t = useTheme();
  const { bookings, updateBooking, queueChange, online } = useStore();
  const id = route?.params?.id;
  const booking = useMemo(() => bookings.find((b) => b.id === id) || bookings[0] || null, [bookings, id]);

  const [name, setName] = useState(booking?.guest || '');
  const [unit, setUnit] = useState(booking?.unit || '');
  const [status, setStatus] = useState(booking?.status || 'Confirmed');
  const [dirty, setDirty] = useState(false);

  if (!booking) {
    return (
      <Screen>
        <View style={s.emptyWrap}>
          <Ionicons name="document-text-outline" size={28} color={t.textMuted} />
          <Text style={[t.font.heading, { color: t.text, marginTop: 10 }]}>Booking not found</Text>
          <Text style={[t.font.body, { color: t.textMuted, marginTop: 4 }]}>It may have been removed.</Text>
        </View>
      </Screen>
    );
  }

  const nights = booking.nights ?? 2;
  const total = booking.total ?? 4800;
  const paid = booking.paid ?? 2400;
  const due = Math.max(0, total - paid);

  const touch = (setter) => (v) => { setter(v); setDirty(true); };

  const save = () => {
    updateBooking(booking.id, { guest: name, unit, status });
    queueChange({ type: 'booking', id: booking.id, label: 'Booking ' + booking.id });
    setDirty(false);
    navigation.goBack();
  };

  const itinerary = [
    { id: 'arr', icon: 'car-outline', title: 'Arrival transfer', when: 'today 14:00', done: true },
    { id: 'walk', icon: 'footsteps-outline', title: 'Dune walk', when: 'tomorrow 06:30', done: false, photo: DUNE },
    { id: 'dep', icon: 'car-outline', title: 'Departure transfer', when: 'Sun 10:00', done: false, warn: 'Transfer missing' },
  ];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={s.head}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={s.back} accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={24} color={t.text} />
          </Pressable>
          <Text style={[t.font.heading, { color: t.text, flex: 1, marginLeft: 4 }]}>Booking</Text>
          <Pressable onPress={save} style={({ pressed }) => [s.edit, pressed && { opacity: 0.7 }]} accessibilityLabel="Edit booking">
            <Ionicons name="create-outline" size={18} color="#FFFFFF" />
            <Text style={s.editLabel}>Edit</Text>
          </Pressable>
        </View>

        <View style={s.hero}>
          <View style={s.heroTop}>
            <AppImage source={PORTRAIT} style={s.portrait} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[t.font.heading, { color: t.text, fontSize: 22, lineHeight: 28, fontWeight: '800' }]} numberOfLines={1}>{name || 'Guest'}</Text>
              <Text style={[t.font.caption, { color: t.textMuted, marginTop: 2 }]} numberOfLines={1}>{'Unit ' + (unit || '—')}</Text>
              <View style={{ marginTop: 8 }}>
                <Chip label={status} tone={status === 'Confirmed' ? 'accent' : 'muted'} />
              </View>
            </View>
            <View style={s.nightsBox}>
              <Text style={s.nightsNum}>{nights}</Text>
              <Text style={s.nightsCap}>nights</Text>
            </View>
          </View>
          <Divider style={{ marginVertical: 14 }} />
          <View style={s.tiles}>
            <View style={s.tile}>
              <Text style={s.tileValue} numberOfLines={1}>{'ZAR ' + total.toLocaleString()}</Text>
              <Text style={s.tileLabel}>total</Text>
            </View>
            <View style={s.tile}>
              <Text style={s.tileValue} numberOfLines={1}>{'ZAR ' + paid.toLocaleString()}</Text>
              <Text style={s.tileLabel}>paid</Text>
            </View>
          </View>
          {due > 0 && (
            <Text style={[t.font.caption, { color: t.warning, marginTop: 10 }]}>{'Balance due ZAR ' + due.toLocaleString()}</Text>
          )}
        </View>

        <Text style={s.sectionLabel}>ITINERARY</Text>
        <View style={s.timeline}>
          {itinerary.map((row, i) => (
            <View key={row.id} style={s.tlRow}>
              <View style={s.tlRail}>
                <View style={[s.dot, row.warn && { backgroundColor: t.warning }]} />
                {i < itinerary.length - 1 && <View style={s.line} />}
              </View>
              <View style={[s.tlBody, i < itinerary.length - 1 && s.tlBodyGap]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name={row.icon} size={16} color={row.warn ? t.warning : t.accent} style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[t.font.body, { color: t.text, fontWeight: '600' }]} numberOfLines={1}>{row.title}</Text>
                    <Text style={[t.font.caption, { color: t.textMuted, marginTop: 2 }]} numberOfLines={1}>{row.when}</Text>
                  </View>
                  {row.photo ? <AppImage source={row.photo} style={s.thumb} /> : null}
                </View>
                {row.warn && (
                  <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>
                    <Chip label={row.warn} tone="warning" icon="alert-circle-outline" />
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        <Text style={s.sectionLabel}>GUEST DETAILS</Text>
        <View style={s.form}>
          <Text style={s.fieldLabel}>Guest name</Text>
          <View style={s.inputWrap}>
            <Ionicons name="person-outline" size={16} color={t.textMuted} style={{ marginRight: 8 }} />
            <TextInput
              value={name}
              onChangeText={touch(setName)}
              placeholder="Full name"
              placeholderTextColor={t.textMuted}
              style={[t.font.body, { flex: 1, color: t.text, padding: 0 }]}
            />
          </View>
          <Text style={[s.fieldLabel, { marginTop: 14 }]}>Unit</Text>
          <View style={s.inputWrap}>
            <Ionicons name="bed-outline" size={16} color={t.textMuted} style={{ marginRight: 8 }} />
            <TextInput
              value={unit}
              onChangeText={touch(setUnit)}
              placeholder="e.g. Ridge Tent"
              placeholderTextColor={t.textMuted}
              style={[t.font.body, { flex: 1, color: t.text, padding: 0 }]}
            />
          </View>
          <Text style={[s.fieldLabel, { marginTop: 14 }]}>Status</Text>
          <View style={s.statusRow}>
            {['Confirmed', 'Pending', 'Checked in'].map((opt) => (
              <Pressable
                key={opt}
                onPress={() => { setStatus(opt); setDirty(true); }}
                style={({ pressed }) => [s.statusChip, status === opt && s.statusChipOn, pressed && { opacity: 0.7 }]}
              >
                <Text style={[t.font.label, { color: status === opt ? '#FFFFFF' : t.text }]} numberOfLines={1}>{opt}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={s.saveBand}>
          <Pressable
            onPress={save}
            disabled={!dirty}
            style={({ pressed }) => [s.saveBtn, !dirty && { opacity: 0.5 }, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name={online ? 'cloud-upload-outline' : 'cloud-offline-outline'} size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={s.saveLabel}>Save changes</Text>
          </Pressable>
          <Text style={[t.font.caption, { color: t.textMuted, marginTop: 8, textAlign: 'center' }]}>
            {dirty ? (online ? 'Saves now and queues for sync' : 'Queues 1 change for sync') : 'No unsaved changes'}
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingTop: 4, paddingBottom: 14 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
  edit: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2F6B3C', paddingHorizontal: 14, height: 36, borderRadius: 18 },
  editLabel: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', marginLeft: 6 },
  hero: { backgroundColor: '#FBF7EE', borderRadius: 24, padding: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: '#E4DCC9' },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  portrait: { width: 56, height: 56, borderRadius: 28 },
  nightsBox: { alignItems: 'center', marginLeft: 10 },
  nightsNum: { fontSize: 36, lineHeight: 40, fontWeight: '800', color: '#22271F', fontVariant: ['tabular-nums'] },
  nightsCap: { fontSize: 13, color: '#7C7663', marginTop: 2 },
  tiles: { flexDirection: 'row' },
  tile: { flex: 1 },
  tileValue: { fontSize: 20, fontWeight: '800', color: '#22271F', fontVariant: ['tabular-nums'] },
  tileLabel: { fontSize: 12, color: '#7C7663', marginTop: 2 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: '#7C7663', marginTop: 24, marginBottom: 10 },
  timeline: { backgroundColor: '#FBF7EE', borderRadius: 16, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: '#E4DCC9' },
  tlRow: { flexDirection: 'row' },
  tlRail: { width: 20, alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2F6B3C', marginTop: 6 },
  line: { width: 2, flex: 1, backgroundColor: '#E4DCC9', marginTop: 4 },
  tlBody: { flex: 1, paddingBottom: 4 },
  tlBodyGap: { paddingBottom: 16 },
  thumb: { width: 44, height: 44, borderRadius: 12, marginLeft: 8 },
  form: { backgroundColor: '#FBF7EE', borderRadius: 16, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: '#E4DCC9' },
  fieldLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#7C7663', marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F4EFE4', borderRadius: 12, paddingHorizontal: 12, height: 44 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  statusChip: { paddingHorizontal: 14, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginHorizontal: 4, marginTop: 4, backgroundColor: '#F4EFE4', borderWidth: StyleSheet.hairlineWidth, borderColor: '#E4DCC9' },
  statusChipOn: { backgroundColor: '#2F6B3C', borderColor: '#2F6B3C' },
  saveBand: { marginTop: 24 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: 16, backgroundColor: '#2F6B3C' },
  saveLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
