import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, AppImage, EmptyState } from '../ui/kit';
import { useTheme } from '../ui/theme';
import { useStore } from '../store/Store';

const METHODS = [
  { id: 'card', name: 'Card', icon: 'card-outline', color: '#2F6B3C' },
  { id: 'mpesa', name: 'M-Pesa', icon: 'phone-portrait-outline', color: '#1F7A4C' },
  { id: 'mtn', name: 'MTN', icon: 'radio-outline', color: '#E8A317' },
  { id: 'orange', name: 'Orange', icon: 'signal-outline', color: '#E2661B' },
  { id: 'cash', name: 'Cash', icon: 'cash-outline', color: '#8A6A3A' },
];

export default function PaymentsScreen({ navigation }) {
  const t = useTheme();
  const { ready, payments, matchCash, addPayment } = useStore();
  const [stk, setStk] = useState(null);

  const rows = useMemo(() => {
    const list = ready && Array.isArray(payments) ? payments : [];
    return METHODS.map((m) => {
      const items = list.filter((p) => p.method === m.id);
      const total = items.reduce((n, p) => n + (p.amount || 0), 0);
      const matched = items.every((p) => p.matched);
      return { ...m, count: items.length, total, matched, items };
    });
  }, [ready, payments]);

  const settled = rows.filter((r) => r.id !== 'cash').reduce((n, r) => n + r.total, 0);
  const cashRow = rows.find((r) => r.id === 'cash');
  const unreconciled = cashRow ? cashRow.total : 0;
  const toMatch = cashRow && !cashRow.matched ? 1 : 0;
  const s = styles(t);

  const onStk = () => {
    setStk('sending');
    setTimeout(() => {
      setStk('sent');
      addPayment({ method: 'mpesa', amount: 750, matched: true, note: 'STK push · simulated', date: new Date().toISOString() });
    }, 900);
  };

  const onExport = () => setStk('exported');

  return (
    <Screen>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.title} numberOfLines={1}>Payments</Text>
          <Text style={s.caption} numberOfLines={1}>Kalahari Ridge Lodge · today</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate('Booking Detail', { paymentMode: true })}
          style={({ pressed }) => [s.add, pressed && { opacity: 0.7 }]}
          accessibilityLabel="Add payment"
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={s.hero}>
        <Text style={s.heroLabel}>SETTLED TODAY</Text>
        <Text style={s.heroNumber} numberOfLines={1}>{'ZAR ' + settled.toLocaleString()}</Text>
        <Text style={s.heroCaption} numberOfLines={1}>settled today</Text>
        <View style={s.tiles}>
          <View style={s.tile}>
            <Text style={s.tileValue} numberOfLines={1}>{'ZAR ' + unreconciled.toLocaleString()}</Text>
            <Text style={s.tileLabel} numberOfLines={1}>unreconciled</Text>
          </View>
          <View style={s.tileDivider} />
          <View style={s.tile}>
            <Text style={s.tileValue} numberOfLines={1}>{String(toMatch)}</Text>
            <Text style={s.tileLabel} numberOfLines={1}>to match</Text>
          </View>
        </View>
      </View>

      <Text style={s.sectionLabel}>RECONCILE</Text>
      {rows.length === 0 ? (
        <EmptyState icon="wallet-outline" title="No payments yet" line="Add a payment to start reconciling." />
      ) : rows.map((r) => (
        <View key={r.id} style={s.row}>
          <View style={[s.rowIcon, { backgroundColor: t.surfaceAlt }]}>
            <Ionicons name={r.icon} size={16} color={r.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.rowName} numberOfLines={1}>{r.name}</Text>
            <Text style={s.rowMeta} numberOfLines={1}>{r.count + (r.count === 1 ? ' payment' : ' payments')}</Text>
          </View>
          <Text style={s.rowAmount} numberOfLines={1}>{'ZAR ' + r.total.toLocaleString()}</Text>
          <View style={s.statusWrap}>
            <Text style={[s.status, { color: r.matched ? t.accent : t.warning }]}>
              {r.matched ? 'matched' : 'needs match'}
            </Text>
            {r.id === 'cash' && !r.matched ? (
              <Pressable onPress={() => matchCash()} hitSlop={8} accessibilityLabel="Match cash">
                <Text style={s.matchBtn}>Match cash</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}

      <View style={s.actions}>
        <Pressable
          onPress={onStk}
          style={({ pressed }) => [s.primary, pressed && { opacity: 0.7 }]}
          accessibilityLabel="Send STK push"
        >
          <View style={s.chip}><Text style={s.chipText}>SIMULATED</Text></View>
          <Text style={s.primaryText} numberOfLines={1}>
            {stk === 'sending' ? 'Sending…' : stk === 'sent' ? 'STK sent' : 'Send STK push'}
          </Text>
        </Pressable>
        <Pressable
          onPress={onExport}
          style={({ pressed }) => [s.secondary, pressed && { opacity: 0.7 }]}
          accessibilityLabel="Export CSV"
        >
          <Ionicons name="download-outline" size={16} color={t.accent} />
          <Text style={s.secondaryText} numberOfLines={1}>{stk === 'exported' ? 'Exported' : 'Export CSV'}</Text>
        </Pressable>
      </View>

      <View style={s.photoRow}>
        <View style={s.photoFrame}>
          <AppImage source="https://picsum.photos/seed/cashcounter/640/400" style={s.photo} />
          <Text style={s.photoTag} numberOfLines={1}>cash on counter</Text>
        </View>
        <View style={s.photoFrame}>
          <AppImage source="https://picsum.photos/seed/mobilemoney/640/400" style={s.photo} />
          <Text style={s.photoTag} numberOfLines={1}>mobile money phone</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = (t) => StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '800', color: t.text },
  caption: { fontSize: 13, color: t.textMuted, marginTop: 4 },
  add: { width: 36, height: 36, borderRadius: 18, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', marginTop: 4, marginLeft: 10 },
  hero: { backgroundColor: t.surface, borderRadius: 24, padding: 20, marginBottom: 24, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  heroLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: t.textMuted, marginBottom: 8 },
  heroNumber: { fontSize: 32, lineHeight: 38, fontWeight: '800', color: t.text, fontVariant: ['tabular-nums'] },
  heroCaption: { fontSize: 13, color: t.textMuted, marginTop: 4 },
  tiles: { flexDirection: 'row', marginTop: 18, paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border },
  tile: { flex: 1 },
  tileDivider: { width: StyleSheet.hairlineWidth, backgroundColor: t.border, marginHorizontal: 14 },
  tileValue: { fontSize: 20, lineHeight: 26, fontWeight: '800', color: t.text, fontVariant: ['tabular-nums'] },
  tileLabel: { fontSize: 12, color: t.textMuted, marginTop: 2 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, color: t.textMuted, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
  rowIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  rowName: { fontSize: 15, fontWeight: '700', color: t.text },
  rowMeta: { fontSize: 12, color: t.textMuted, marginTop: 1 },
  rowAmount: { fontSize: 14, fontWeight: '700', color: t.text, marginHorizontal: 8, fontVariant: ['tabular-nums'] },
  statusWrap: { alignItems: 'flex-end', minWidth: 84 },
  status: { fontSize: 12, fontWeight: '600' },
  matchBtn: { fontSize: 13, fontWeight: '700', color: t.accent, marginTop: 4 },
  actions: { flexDirection: 'row', marginTop: 16, marginBottom: 20 },
  primary: { flex: 1, height: 52, borderRadius: 16, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', marginRight: 8, paddingHorizontal: 8 },
  primaryText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  chip: { position: 'absolute', top: 6, right: 8, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 },
  chipText: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: '#FFFFFF' },
  secondary: { flex: 1, height: 52, borderRadius: 16, backgroundColor: t.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  secondaryText: { fontSize: 15, fontWeight: '700', color: t.accent, marginLeft: 6 },
  photoRow: { flexDirection: 'row', marginBottom: 8 },
  photoFrame: { flex: 1, marginHorizontal: 4, borderRadius: 12, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: t.border, backgroundColor: t.surface },
  photo: { width: '100%', aspectRatio: 16 / 10 },
  photoTag: { fontSize: 11, fontWeight: '600', letterSpacing: 0.6, color: t.textMuted, paddingHorizontal: 8, paddingVertical: 6, textTransform: 'uppercase' },
});
