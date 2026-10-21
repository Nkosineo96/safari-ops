import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { useStore } from '../store/Store';
import { supabase } from '../supabase'; // <-- Import Supabase

const QUEUE = [
  { id: 'q1', title: 'Booking · Sipho Ndlovu · edited', caption: 'queued today, 07:12' },
  { id: 'q2', title: 'Payment · R 1,900 · added', caption: 'queued today, 07:12' },
  { id: 'q3', title: 'Unit 7 · rate updated', caption: 'queued today, 07:12' },
];

export default function SyncScreen({ navigation }) {
  const t = useTheme();
  const { offline, setOffline } = useStore();
  const [choice, setChoice] = useState(null);
  const [resolved, setResolved] = useState(false);
  const [synced, setSynced] = useState(false);
  const s = styles(t);

  const pending = resolved ? 2 : 3;
  const conflicts = resolved ? 0 : 1;

  const onSync = () => {
    setSynced(true);
    setTimeout(() => { setSynced(false); navigation.goBack(); }, 900);
  };

  // --- SIGN OUT LOGIC ---
  const handleLogout = async () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Sign Out", 
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase.auth.signOut();
            if (error) Alert.alert("Error", error.message);
          }
        }
      ]
    );
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={s.head}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={({ pressed }) => pressed && { opacity: 0.7 }} accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={24} color={t.text} />
          </Pressable>
          <Text style={s.title} numberOfLines={1}>Sync queue</Text>
          <View style={[s.badge, { backgroundColor: t.surfaceAlt }]}>
            <Text style={[s.badgeText, { color: t.text }]}>{offline ? 'OFFLINE' : 'ONLINE'}</Text>
          </View>
        </View>

        {/* HERO CARD */}
        <View style={s.hero}>
          <View style={s.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.heroNumber}>{pending}</Text>
              <Text style={s.heroCaption}>pending</Text>
            </View>
            <View style={s.ringWrap}>
              <View style={[s.ring, { borderColor: t.accent }]}>
                <Text style={[s.ringNumber, { color: t.accent }]}>{conflicts}</Text>
                <Text style={[s.ringLabel, { color: t.textMuted }]}>conflict</Text>
              </View>
            </View>
          </View>
          
          <View style={s.tiles}>
            <View style={[s.tile, { backgroundColor: t.surfaceAlt }]}>
              <Text style={s.tileValue}>{conflicts}</Text>
              <Text style={s.tileLabel}>conflict</Text>
            </View>
            <View style={[s.tile, { backgroundColor: t.surfaceAlt }]}>
              <Text style={s.tileValue}>06:40</Text>
              <Text style={s.tileLabel}>last sync</Text>
            </View>
          </View>

          <View style={[s.toggleRow, { borderTopColor: t.border }]}>
            <Text style={s.toggleLabel}>Simulate Load Shedding</Text>
            <Pressable
              onPress={() => setOffline(!offline)}
              style={[s.switch, { backgroundColor: offline ? t.accent : t.border }]}
              accessibilityRole="switch"
              accessibilityState={{ checked: offline }}
              accessibilityLabel="Simulate Load Shedding"
            >
              <View style={[s.knob, { alignSelf: offline ? 'flex-end' : 'flex-start' }]} />
            </Pressable>
          </View>
        </View>

        {/* WAITING QUEUE */}
        <Text style={s.sectionLabel}>WAITING</Text>
        {QUEUE.map((q) => (
          <View key={q.id} style={s.row}>
            <View style={[s.clock, { backgroundColor: t.surfaceAlt }]}>
              <Ionicons name="time-outline" size={16} color={t.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle} numberOfLines={1}>{q.title}</Text>
              <Text style={s.rowCaption} numberOfLines={1}>{q.caption}</Text>
            </View>
          </View>
        ))}

        {/* CONFLICT RESOLUTION */}
        {!resolved ? (
          <View style={s.conflict}>
            <Text style={s.conflictLabel}>CONFLICT · Booking #2481</Text>
            <View style={[s.version, { backgroundColor: t.surfaceAlt }]}>
              <Text style={s.versionTag}>Your version</Text>
              <Text style={s.versionValue}>Unit 5 · R 4,800</Text>
            </View>
            <View style={[s.version, { backgroundColor: t.surfaceAlt }]}>
              <Text style={s.versionTag}>Server version</Text>
              <Text style={s.versionValue}>Unit 5 · R 5,200</Text>
            </View>
            <View style={s.choices}>
              {[['Keep mine', 'mine'], ['Keep server', 'server'], ['Merge', 'merge']].map(([label, key]) => {
                const on = choice === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setChoice(key)}
                    style={[s.choice, { backgroundColor: on ? t.accent : t.surfaceAlt, borderColor: on ? t.accent : t.border }]}
                  >
                    <Text style={[s.choiceText, { color: on ? '#FBF7EE' : t.text }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={[s.conflict, { alignItems: 'center' }]}>
            <Ionicons name="checkmark-circle" size={28} color={t.accent} />
            <Text style={s.resolvedText}>Conflict resolved</Text>
          </View>
        )}

        {/* SYNC BUTTON */}
        <Pressable
          onPress={() => { if (choice) setResolved(true); else onSync(); }}
          style={({ pressed }) => [s.syncBtn, { backgroundColor: t.accent }, pressed && { opacity: 0.8 }]}
        >
          <Ionicons name={synced ? 'checkmark' : 'sync'} size={18} color="#FBF7EE" />
          <Text style={s.syncText}>{synced ? 'Synced' : 'Sync now'}</Text>
        </Pressable>

        {/* SIGN OUT BUTTON */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            s.syncBtn, 
            { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#D9544E', marginTop: 12 }, 
            pressed && { opacity: 0.8 }
          ]}
        >
          <Ionicons name="log-out-outline" size={18} color="#D9544E" />
          <Text style={[s.syncText, { color: '#D9544E' }]}>Sign Out</Text>
        </Pressable>

      </ScrollView>
    </Screen>
  );
}

const styles = (t) => StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 16 },
  title: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '800', color: t.text, marginLeft: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  hero: { backgroundColor: t.surface, borderRadius: 24, padding: 20, marginBottom: 24, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  heroNumber: { fontSize: 36, lineHeight: 40, fontWeight: '800', color: t.text, fontVariant: ['tabular-nums'] },
  heroCaption: { fontSize: 13, color: t.textMuted, marginTop: 2 },
  ringWrap: { marginLeft: 12 },
  ring: { width: 108, height: 108, borderRadius: 54, borderWidth: 6, alignItems: 'center', justifyContent: 'center' },
  ringNumber: { fontSize: 24, fontWeight: '800' },
  ringLabel: { fontSize: 11, marginTop: 2 },
  tiles: { flexDirection: 'row', marginTop: 18 },
  tile: { flex: 1, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, marginRight: 10 },
  tileValue: { fontSize: 20, fontWeight: '800', color: t.text, fontVariant: ['tabular-nums'] },
  tileLabel: { fontSize: 12, color: t.textMuted, marginTop: 2 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth },
  toggleLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: t.text },
  switch: { width: 52, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#FBF7EE' },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: t.textMuted, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  clock: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  rowTitle: { fontSize: 14, fontWeight: '600', color: t.text },
  rowCaption: { fontSize: 13, color: t.textMuted, marginTop: 2 },
  conflict: { backgroundColor: t.surface, borderRadius: 20, padding: 16, marginTop: 16, marginBottom: 20, borderLeftWidth: 3, borderLeftColor: t.accent, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  conflictLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: t.textMuted, marginBottom: 12 },
  version: { borderRadius: 12, padding: 12, marginBottom: 8 },
  versionTag: { fontSize: 12, fontWeight: '700', color: t.textMuted, marginBottom: 2 },
  versionValue: { fontSize: 15, fontWeight: '600', color: t.text },
  choices: { flexDirection: 'row', marginTop: 8 },
  choice: { flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 8, borderWidth: StyleSheet.hairlineWidth },
  choiceText: { fontSize: 15, fontWeight: '600' },
  resolvedText: { fontSize: 15, fontWeight: '600', color: t.text, marginTop: 8 },
  syncBtn: { height: 52, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  syncText: { fontSize: 15, fontWeight: '700', color: '#FBF7EE', marginLeft: 8 },
});