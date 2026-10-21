import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, RingProgress, BarChart, FadeInView } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { useStore } from '../store/Store';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

// Added userRole prop so we can display it
export default function DashboardScreen({ navigation, userRole = 'staff' }) {
  const t = useTheme();
  const { ready, bookings, payments, pendingCount, lastSync } = useStore();

  const today = new Date().toDateString();
  const arrivals = useMemo(() => {
    if (!ready) return [];
    return bookings
      .filter((b) => new Date(b.arrival).toDateString() === today)
      .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
  }, [ready, bookings, today]);

  const departures = useMemo(() => {
    if (!ready) return [];
    return bookings.filter((b) => new Date(b.departure).toDateString() === today);
  }, [ready, bookings, today]);

  const revenue = useMemo(() => {
    if (!ready) return { yoco: 0, snapscan: 0, cash: 0 };
    const todayPay = payments.filter((p) => new Date(p.date).toDateString() === today);
    const sum = (m) => todayPay.filter((p) => p.method === m).reduce((n, p) => n + (p.amount || 0), 0);
    return { yoco: sum('yoco') + sum('card'), snapscan: sum('snapscan') + sum('eft'), cash: sum('cash') };
  }, [ready, payments, today]);

  const totalRev = revenue.yoco + revenue.snapscan + revenue.cash;
  const unitsFilled = arrivals.length > 0 ? Math.min(8, 6) : 6;
  const unitsTotal = 8;
  const occupancy = unitsTotal > 0 ? Math.round((unitsFilled / unitsTotal) * 100) : 0;
  const pending = ready ? (pendingCount || 0) : 0;

  const s = styles(t);
  const rows = [
    { key: 'yoco', label: 'Yoco / Card', value: revenue.yoco, color: t.accents[0] },
    { key: 'snapscan', label: 'SnapScan / EFT', value: revenue.snapscan, color: t.accents[1] },
    { key: 'cash', label: 'Cash', value: revenue.cash, color: t.accents[2] },
  ];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={s.head}>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow} numberOfLines={1}>TODAY · KRUGER RIVER LODGE</Text>
            <Text style={s.title} numberOfLines={1}>{greeting()}</Text>
            
            {/* Location and Role Badge */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
              <Text style={s.caption} numberOfLines={1}>Mpumalanga, South Africa</Text>
              <View style={[s.roleBadge, { backgroundColor: userRole === 'admin' ? t.accentSoft : '#FEE2E2' }]}>
                <Text style={[s.roleText, { color: userRole === 'admin' ? t.accent : '#991B1B' }]}>
                  {userRole.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
          
          <Pressable
            onPress={() => navigation.navigate('Bookings')}
            style={({ pressed }) => [s.add, pressed && { opacity: 0.7 }]}
            accessibilityLabel="Add"
          >
            <Ionicons name="add" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        <FadeInView>
          <View style={s.hero}>
            <View style={s.heroRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.heroNumber}>{occupancy}%</Text>
                <Text style={s.heroCaption} numberOfLines={1}>occupancy</Text>
              </View>
              <View style={s.ringWrap}>
                <RingProgress value={unitsTotal > 0 ? unitsFilled / unitsTotal : 0} size={108} stroke={9} color="#FFFFFF" trackColor="rgba(255,255,255,0.25)" />
                <View style={s.ringText}>
                  <Text style={s.ringValue}>{unitsFilled + ' / ' + unitsTotal}</Text>
                  <Text style={s.ringLabel} numberOfLines={1}>units</Text>
                </View>
              </View>
            </View>
            <View style={s.tiles}>
              <View style={s.tile}>
                <Text style={s.tileLabel}>ARRIVALS</Text>
                <Text style={s.tileValue}>{arrivals.length}</Text>
                <Text style={s.tileSub} numberOfLines={1}>today</Text>
              </View>
              <View style={s.tile}>
                <Text style={s.tileLabel}>DEPARTURES</Text>
                <Text style={s.tileValue}>{departures.length}</Text>
                <Text style={s.tileSub} numberOfLines={1}>today</Text>
              </View>
            </View>
          </View>
        </FadeInView>

        <Text style={s.sectionLabel}>OCCUPANCY THIS WEEK</Text>
        <View style={s.card}>
          <BarChart
            data={[5, 6, 7, 6, 8, 7, 6]}
            labels={['M', 'T', 'W', 'T', 'F', 'S', 'S']}
            height={96}
            color={t.accent}
          />
        </View>

        <Text style={s.sectionLabel}>REVENUE TODAY</Text>
        <View style={s.card}>
          {rows.map((r, i) => {
            const pct = totalRev > 0 ? r.value / totalRev : 0;
            return (
              <View key={r.key} style={[s.revRow, i > 0 && s.divider]}>
                <View style={[s.dot, { backgroundColor: r.color }]} />
                <View style={{ flex: 1 }}>
                  <View style={s.revTop}>
                    <Text style={s.revLabel} numberOfLines={1}>{r.label}</Text>
                    <Text style={s.revValue} numberOfLines={1}>{'R ' + r.value.toLocaleString()}</Text>
                  </View>
                  <View style={s.barTrack}>
                    <View style={[s.barFill, { width: (pct * 100).toFixed(0) + '%', backgroundColor: r.color }]} />
                  </View>
                </View>
              </View>
            );
          })}
          <View style={[s.divider, { marginTop: 12 }]}>
            <View style={s.revTop}>
              <Text style={s.totalLabel} numberOfLines={1}>Total</Text>
              <Text style={s.totalValue} numberOfLines={1}>{'R ' + totalRev.toLocaleString()}</Text>
            </View>
          </View>
        </View>

        <FadeInView delay={60}>
          <View style={s.alert}>
            <View style={{ flex: 1 }}>
              <Text style={s.alertTitle} numberOfLines={1}>{pending + ' changes waiting to sync'}</Text>
              <Text style={s.alertCaption} numberOfLines={1}>{'Last sync ' + (lastSync || 'today, 06:40')}</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Sync Queue')} hitSlop={8}>
              <Text style={s.alertBtn} numberOfLines={1}>Open sync queue</Text>
            </Pressable>
          </View>
        </FadeInView>

        <Text style={s.sectionLabel}>ARRIVALS TODAY</Text>
        {arrivals.length === 0 ? (
          <View style={s.card}>
            <Text style={s.emptyText} numberOfLines={1}>No arrivals scheduled today</Text>
          </View>
        ) : (
          arrivals.slice(0, 3).map((b, i) => (
            <Pressable
              key={b.id}
              onPress={() => navigation.navigate('Booking Detail', { id: b.id })}
              style={({ pressed }) => [s.arrival, i > 0 && { marginTop: 8 }, pressed && { opacity: 0.7 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.arrivalName} numberOfLines={1}>{b.guest + ' · Unit ' + (b.unit || '—') + ' · ' + (b.time || '')}</Text>
                <View style={s.chip}>
                  <Text style={s.chipText} numberOfLines={1}>{b.status || 'Confirmed'}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color={t.textMuted} />
            </Pressable>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = (t) => StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 8, paddingBottom: 16 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: t.accent, marginBottom: 6 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', color: t.text },
  caption: { fontSize: 13, color: t.textMuted },
  roleBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 },
  roleText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  add: { width: 36, height: 36, borderRadius: 18, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', marginTop: 12, marginLeft: 10 },
  hero: { backgroundColor: t.accent, borderRadius: 24, padding: 20, marginBottom: 24 },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  heroNumber: { fontSize: 36, lineHeight: 42, fontWeight: '800', color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  heroCaption: { fontSize: 13, color: '#D8E4D2', marginTop: 4 },
  ringWrap: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  ringText: { position: 'absolute', alignItems: 'center' },
  ringValue: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  ringLabel: { fontSize: 13, color: '#D8E4D2', marginTop: 1 },
  tiles: { flexDirection: 'row', marginTop: 18 },
  tile: { flex: 1, backgroundColor: t.surface, borderRadius: 16, padding: 12, marginRight: 8 },
  tileLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: t.textMuted },
  tileValue: { fontSize: 20, fontWeight: '800', color: t.text, marginTop: 4, fontVariant: ['tabular-nums'] },
  tileSub: { fontSize: 13, color: t.textMuted, marginTop: 1 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: t.textMuted, marginBottom: 10, marginTop: 4 },
  card: { backgroundColor: t.surface, borderRadius: 16, padding: 14, marginBottom: 20, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  revRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border, paddingTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  revTop: { flexDirection: 'row', alignItems: 'center' },
  revLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: t.text },
  revValue: { fontSize: 16, fontWeight: '700', color: t.text, fontVariant: ['tabular-nums'] },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: t.surfaceAlt, marginTop: 8, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  totalLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: t.textMuted },
  totalValue: { fontSize: 16, fontWeight: '700', color: t.accent, fontVariant: ['tabular-nums'] },
  alert: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderRadius: 16, padding: 14, marginBottom: 20, borderLeftWidth: 3, borderLeftColor: t.accent, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  alertTitle: { fontSize: 16, fontWeight: '700', color: t.text },
  alertCaption: { fontSize: 13, color: t.textMuted, marginTop: 3 },
  alertBtn: { fontSize: 15, fontWeight: '600', color: t.accent, marginLeft: 10 },
  arrival: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderRadius: 12, padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  arrivalName: { fontSize: 15, fontWeight: '600', color: t.text },
  chip: { alignSelf: 'flex-start', backgroundColor: t.accentSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, marginTop: 6 },
  chipText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, color: t.accent },
  emptyText: { fontSize: 14, color: t.textMuted, paddingVertical: 4 },
});