import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'safariops:v1';
const DAY = 86400000;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const iso = (d) => new Date(d).toISOString();
const dayKey = (d) => new Date(d).toDateString();

function seed() {
  const now = Date.now();
  const today = new Date();
  const at = (h, m) => { const d = new Date(today); d.setHours(h, m, 0, 0); return d.getTime(); };

  const bookings = [
    {
      id: 'b2481', ref: '2481', guest: 'Naledi Okafor', email: 'naledi.okafor@example.com', phone: '+264 81 555 0142',
      unit: 'Unit 3 · Ridge Tent', checkIn: iso(at(14, 0)), checkOut: iso(at(14, 0) + 2 * DAY),
      nights: 2, total: 4800, paid: 2400, currency: 'ZAR', status: 'Confirmed', guests: 2,
      photo: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=640&q=70',
      itinerary: [
        { id: 'i1', time: '14:00', label: 'Arrival & welcome drink', done: false },
        { id: 'i2', time: '16:30', label: 'Afternoon game drive', done: false },
        { id: 'i3', time: '19:30', label: 'Boma dinner', done: false },
        { id: 'i4', time: '06:00', label: 'Sunrise drive (day 2)', done: false },
      ],
      notes: 'Honeymoon — sparkling wine on arrival.',
      updatedAt: iso(now - 40 * 60000),
    },
    {
      id: 'b2482', ref: '2482', guest: 'Tomas Ferreira', email: 't.ferreira@example.com', phone: '+27 82 440 7781',
      unit: 'Unit 5 · Dune Suite', checkIn: iso(at(15, 30)), checkOut: iso(at(15, 30) + 3 * DAY),
      nights: 3, total: 7200, paid: 7200, currency: 'ZAR', status: 'Confirmed', guests: 2,
      photo: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=640&q=70',
      itinerary: [
        { id: 'i1', time: '15:30', label: 'Arrival & check-in', done: false },
        { id: 'i2', time: '17:00', label: 'Sossusvlei dune walk', done: false },
        { id: 'i3', time: '20:00', label: 'Dinner under the stars', done: false },
      ],
      notes: 'Fully prepaid. Vegetarian.',
      updatedAt: iso(now - 3 * 3600000),
    },
    {
      id: 'b2483', ref: '2483', guest: 'Amina Yusuf', email: 'amina.y@example.com', phone: '+255 754 118 902',
      unit: 'Unit 7 · Ridge Tent', checkIn: iso(at(16, 0)), checkOut: iso(at(16, 0) + 1 * DAY),
      nights: 1, total: 2400, paid: 0, currency: 'ZAR', status: 'Pending', guests: 1,
      photo: 'https://picsum.photos/seed/safariunit7/640/640',
      itinerary: [
        { id: 'i1', time: '16:00', label: 'Arrival & check-in', done: false },
        { id: 'i2', time: '18:30', label: 'Guided bush walk', done: false },
      ],
      notes: 'Deposit outstanding — STK push sent.',
      updatedAt: iso(now - 90 * 60000),
    },
    {
      id: 'b2479', ref: '2479', guest: 'Sipho Ndlovu', email: 's.ndlovu@example.com', phone: '+27 71 220 3344',
      unit: 'Unit 2 · Dune Suite', checkIn: iso(at(14, 0) - 1 * DAY), checkOut: iso(at(11, 0) + 3 * DAY),
      nights: 4, total: 9600, paid: 9600, currency: 'ZAR', status: 'Checked in', guests: 3,
      photo: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?w=640&q=70',
      itinerary: [
        { id: 'i1', time: '14:00', label: 'Arrival & check-in', done: true },
        { id: 'i2', time: '16:00', label: 'Afternoon game drive', done: true },
        { id: 'i3', time: '06:00', label: 'Sunrise drive', done: false },
      ],
      notes: 'Repeat guest — third stay.',
      updatedAt: iso(now - 26 * 3600000),
    },
    {
      id: 'b2476', ref: '2476', guest: 'Elsa Meyer', email: 'elsa.meyer@example.com', phone: '+27 83 909 1122',
      unit: 'Unit 1 · Ridge Tent', checkIn: iso(at(14, 0) - 5 * DAY), checkOut: iso(at(11, 0) - 2 * DAY),
      nights: 3, total: 5200, paid: 5200, currency: 'ZAR', status: 'Completed', guests: 2,
      photo: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=640&q=70',
      itinerary: [
        { id: 'i1', time: '14:00', label: 'Arrival & check-in', done: true },
        { id: 'i2', time: '11:00', label: 'Departure', done: true },
      ],
      notes: 'Left a 5-star review.',
      updatedAt: iso(now - 2 * DAY),
    },
  ];

  const payments = [
    { id: 'p1', bookingRef: '2482', guest: 'Tomas Ferreira', method: 'M-Pesa', amount: 3250, currency: 'ZAR', reconciled: true, at: iso(at(9, 12)) },
    { id: 'p2', bookingRef: '2482', guest: 'Tomas Ferreira', method: 'Card', amount: 3950, currency: 'ZAR', reconciled: true, at: iso(at(9, 40)) },
    { id: 'p3', bookingRef: '2481', guest: 'Naledi Okafor', method: 'Card', amount: 4450, currency: 'ZAR', reconciled: true, at: iso(at(10, 5)) },
    { id: 'p4', bookingRef: '2479', guest: 'Sipho Ndlovu', method: 'Cash', amount: 1900, currency: 'ZAR', reconciled: false, at: iso(at(11, 20)) },
    { id: 'p5', bookingRef: '2483', guest: 'Amina Yusuf', method: 'MTN', amount: 1200, currency: 'ZAR', reconciled: false, at: iso(at(12, 2)) },
    { id: 'p6', bookingRef: '2483', guest: 'Amina Yusuf', method: 'Orange', amount: 900, currency: 'ZAR', reconciled: false, at: iso(at(12, 30)) },
  ];

  const syncQueue = [
    { id: 'q1', kind: 'Booking edit', label: 'Booking #2481 · guest notes', at: iso(now - 25 * 60000), status: 'pending' },
    { id: 'q2', kind: 'Payment', label: 'Cash ZAR 1,900 · Booking #2479', at: iso(now - 50 * 60000), status: 'pending' },
    { id: 'q3', kind: 'Rate change', label: 'Unit 7 · Ridge Tent nightly rate', at: iso(now - 80 * 60000), status: 'pending' },
  ];

  const conflicts = [
    {
      id: 'c1', bookingRef: '2481', field: 'Total (ZAR)',
      yours: '4,800', server: '5,200', at: iso(now - 35 * 60000), resolved: false,
    },
  ];

  return {
    seeded: true,
    lodge: {
      name: 'Kalahari Ridge Lodge',
      country: 'Namibia',
      units: 8,
      currency: 'ZAR',
      photo: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=640&q=70',
    },
    bookings,
    payments,
    syncQueue,
    conflicts,
    lastSync: iso(at(6, 40)),
    offline: false,
  };
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState({ ready: false, seeded: false, lodge: null, bookings: [], payments: [], syncQueue: [], conflicts: [], lastSync: null, offline: false });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!alive) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          setState({ ...seed(), ...parsed, ready: true });
        } else {
          const s = seed();
          await AsyncStorage.setItem(KEY, JSON.stringify(s));
          if (!alive) return;
          setState({ ...s, ready: true });
        }
      } catch (e) {
        if (!alive) return;
        setState({ ...seed(), ready: true });
      }
    })();
    return () => { alive = false; };
  }, []);

  const persist = useCallback((next) => {
    setState((prev) => {
      const merged = typeof next === 'function' ? next(prev) : { ...prev, ...next };
      AsyncStorage.setItem(KEY, JSON.stringify({ ...merged, ready: undefined })).catch(() => {});
      return merged;
    });
  }, []);

  const enqueue = useCallback((kind, label) => {
    const item = { id: uid(), kind, label, at: new Date().toISOString(), status: 'pending' };
    persist((prev) => ({ ...prev, syncQueue: [item, ...prev.syncQueue] }));
    return item;
  }, [persist]);

  const add = useCallback((collection, record) => {
    const rec = { ...record, id: record.id || uid(), updatedAt: new Date().toISOString() };
    persist((prev) => ({ ...prev, [collection]: [rec, ...(prev[collection] || [])] }));
    return rec;
  }, [persist]);

  const update = useCallback((collection, id, patch) => {
    persist((prev) => ({
      ...prev,
      [collection]: (prev[collection] || []).map((r) => (r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r)),
    }));
  }, [persist]);

  const remove = useCallback((collection, id) => {
    persist((prev) => ({ ...prev, [collection]: (prev[collection] || []).filter((r) => r.id !== id) }));
  }, [persist]);

  const toggle = useCallback((collection, id, key) => {
    persist((prev) => ({
      ...prev,
      [collection]: (prev[collection] || []).map((r) => (r.id === id ? { ...r, [key]: !r[key] } : r)),
    }));
  }, [persist]);

  const saveBooking = useCallback((booking, { offline } = {}) => {
    const isOffline = offline ?? state.offline;
    const existing = (state.bookings || []).find((b) => b.id === booking.id || b.ref === booking.ref);
    if (existing) {
      update('bookings', existing.id, booking);
    } else {
      add('bookings', booking);
    }
    if (isOffline) {
      enqueue('Booking edit', `Booking #${booking.ref || existing?.ref || '—'} · saved offline`);
    }
  }, [add, update, enqueue, state.bookings, state.offline]);

  const addPayment = useCallback((payment) => {
    const rec = add('payments', payment);
    if (state.offline) enqueue('Payment', `${payment.method} ZAR ${(payment.amount || 0).toLocaleString()} · Booking #${payment.bookingRef || '—'}`);
    return rec;
  }, [add, enqueue, state.offline]);

  const reconcilePayment = useCallback((id) => {
    update('payments', id, { reconciled: true });
    if (state.offline) enqueue('Payment', 'Cash payment matched');
  }, [update, enqueue, state.offline]);

  const setOffline = useCallback((v) => persist((prev) => ({ ...prev, offline: !!v })), [persist]);

  const syncNow = useCallback(() => {
    persist((prev) => ({
      ...prev,
      syncQueue: [],
      lastSync: new Date().toISOString(),
    }));
  }, [persist]);

  const resolveConflict = useCallback((id, choice) => {
    persist((prev) => ({
      ...prev,
      conflicts: (prev.conflicts || []).map((c) => (c.id === id ? { ...c, resolved: true, choice } : c)),
    }));
  }, [persist]);

  const value = useMemo(() => ({
    ...state,
    add, update, remove, toggle,
    saveBooking, addPayment, reconcilePayment,
    enqueue, setOffline, syncNow, resolveConflict,
    pendingCount: (state.syncQueue || []).filter((q) => q.status === 'pending').length,
    openConflicts: (state.conflicts || []).filter((c) => !c.resolved),
    bookingsOn: (d) => (state.bookings || []).filter((b) => dayKey(b.checkIn) === dayKey(d)),
    departuresOn: (d) => (state.bookings || []).filter((b) => dayKey(b.checkOut) === dayKey(d)),
  }), [state, add, update, remove, toggle, saveBooking, addPayment, reconcilePayment, enqueue, setOffline, syncNow, resolveConflict]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export const AppStoreProvider = StoreProvider;
