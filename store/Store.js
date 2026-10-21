import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase'; 

const KEY = 'safariops:v1';
const DAY = 86400000;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = (d) => new Date(d).toISOString();

function seed() {
  const now = Date.now();
  const today = new Date();
  const at = (h, m) => { const d = new Date(today); d.setHours(h, m, 0, 0); return d.getTime(); };

  return {
    seeded: true,
    lodge: { name: 'Kruger River Lodge', country: 'South Africa', units: 8, currency: 'ZAR' },
    bookings: [
      { id: 'b2481', ref: '2481', guest: 'Sipho Ndlovu', unit: 'Unit 3 · River Tent', checkIn: iso(at(14, 0)), checkOut: iso(at(14, 0) + 2 * DAY), arrival: iso(at(14,0)), departure: iso(at(14,0)+2*DAY), time: '14:00', nights: 2, total: 4800, paid: 2400, status: 'Confirmed', notes: 'Honeymoon — champagne on arrival.' },
      { id: 'b2482', ref: '2482', guest: 'Johan van der Merwe', unit: 'Unit 5 · Bush Suite', checkIn: iso(at(15, 30)), checkOut: iso(at(15, 30) + 3 * DAY), arrival: iso(at(15,30)), departure: iso(at(15,30)+3*DAY), time: '15:30', nights: 3, total: 7200, paid: 7200, status: 'Confirmed', notes: 'Fully prepaid. Banting diet.' },
      { id: 'b2483', ref: '2483', guest: 'Anika Patel', unit: 'Unit 7 · River Tent', checkIn: iso(at(16, 0)), checkOut: iso(at(16, 0) + 1 * DAY), arrival: iso(at(16,0)), departure: iso(at(16,0)+1*DAY), time: '16:00', nights: 1, total: 2400, paid: 0, status: 'Pending', notes: 'Deposit outstanding — SnapScan link sent.' }
    ],
    payments: [
      { id: 'p1', method: 'snapscan', amount: 3250, matched: true, date: iso(at(9, 12)) },
      { id: 'p4', method: 'cash', amount: 1900, matched: false, date: iso(at(11, 20)) }
    ],
    syncQueue: [{ id: 'q1', kind: 'Booking edit', label: 'Booking #2481 · guest notes', at: iso(now), status: 'pending' }],
    conflicts: [{ id: 'c1', bookingRef: '2481', field: 'Total', yours: '4,800', server: '5,200', resolved: false }],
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

  const saveBooking = useCallback((booking, { offline } = {}) => {
    const isOffline = offline ?? state.offline;
    const existing = (state.bookings || []).find((b) => b.id === booking.id || b.ref === booking.ref);
    
    persist((prev) => {
        let nextBookings;
        if (existing) {
            nextBookings = prev.bookings.map(b => b.id === existing.id ? { ...b, ...booking } : b);
        } else {
            nextBookings = [{ ...booking, id: booking.id || uid() }, ...prev.bookings];
        }
        return { ...prev, bookings: nextBookings };
    });

    if (isOffline) {
      enqueue('Booking edit', `Booking #${booking.ref || '—'} · saved offline`);
    } else {
      supabase.from('bookings').upsert({ ...booking, updated_at: new Date().toISOString() }).then(({error}) => {
          if(error) console.log("Supabase Error:", error);
      });
    }
  }, [persist, enqueue, state.bookings, state.offline]);

  const addPayment = useCallback((payment) => {
    const rec = { ...payment, id: payment.id || uid(), date: new Date().toISOString() };
    persist((prev) => ({ ...prev, payments: [rec, ...prev.payments] }));
    if (state.offline) enqueue('Payment', `${payment.method} R ${(payment.amount || 0).toLocaleString()}`);
    
    if(!state.offline) {
        supabase.from('payments').upsert(rec).then(({error}) => {
            if(error) console.log("Supabase Error:", error);
        });
    }
    return rec;
  }, [persist, enqueue, state.offline]);

  const reconcilePayment = useCallback((id) => {
    persist((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => p.id === id ? { ...p, reconciled: true, matched: true } : p)
    }));
    if (state.offline) enqueue('Payment', 'Cash payment matched');
  }, [persist, enqueue, state.offline]);

  const setOffline = useCallback((v) => persist((prev) => ({ ...prev, offline: !!v })), [persist]);

  const syncNow = useCallback(async () => {
    if (state.offline) return;
    try {
      if (state.bookings.length > 0) await supabase.from('bookings').upsert(state.bookings);
      if (state.payments.length > 0) await supabase.from('payments').upsert(state.payments);
      
      persist((prev) => ({
        ...prev,
        syncQueue: [],
        lastSync: new Date().toISOString(),
        conflicts: prev.conflicts.map(c => ({...c, resolved: true}))
      }));
    } catch (err) {
      console.log("Sync failed", err);
    }
  }, [state, persist]);

  const resolveConflict = useCallback((id, choice) => {
    persist((prev) => ({
      ...prev,
      conflicts: (prev.conflicts || []).map((c) => (c.id === id ? { ...c, resolved: true, choice } : c)),
    }));
  }, [persist]);

  const value = useMemo(() => ({
    ...state,
    saveBooking, addPayment, reconcilePayment, enqueue, setOffline, syncNow, resolveConflict,
    pendingCount: (state.syncQueue || []).filter((q) => q.status === 'pending').length,
    online: !state.offline,
    addBooking: saveBooking,
    updateBooking: (id, patch) => {
        const b = state.bookings.find(x => x.id === id);
        if(b) saveBooking({ ...b, ...patch });
    },
    queueChange: (change) => enqueue(change?.type || 'sync', change?.label || 'Change queued'),
    matchCash: () => {
       const cashPayment = state.payments.find(p => p.method === 'cash' && !p.matched);
       if (cashPayment) reconcilePayment(cashPayment.id);
    }
  }), [state, saveBooking, addPayment, reconcilePayment, enqueue, setOffline, syncNow, resolveConflict]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}