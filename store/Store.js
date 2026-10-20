import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase'; // Import our new Supabase client

const KEY = 'safariops:v1';
const DAY = 86400000;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = (d) => new Date(d).toISOString();

function seed() {
  // ... (Keep your existing seed data here, no changes needed) ...
  // For brevity, I am omitting the seed data in this snippet, but KEEP YOUR EXISTING SEED FUNCTION.
  return { seeded: false, lodge: { name: 'Kalahari Ridge Lodge', units: 8 }, bookings: [], payments: [], syncQueue: [], conflicts: [], offline: false };
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState({ ready: false, seeded: false, lodge: null, bookings: [], payments: [], syncQueue: [], conflicts: [], lastSync: null, offline: false });

  // 1. LOAD FROM LOCAL STORAGE FIRST (Offline-First)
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
        setState({ ...seed(), ready: true });
      }
    })();
    return () => { alive = false; };
  }, []);

  // 2. FETCH FROM CLOUD ON STARTUP (If online)
  useEffect(() => {
    if (!state.ready || state.offline) return;

    const fetchCloudData = async () => {
      try {
        const { data: cloudBookings } = await supabase.from('bookings').select('*');
        const { data: cloudPayments } = await supabase.from('payments').select('*');
        
        if (cloudBookings && cloudBookings.length > 0) {
          // Merge or replace local data with cloud data
          setState(prev => ({ ...prev, bookings: cloudBookings, lastSync: new Date().toISOString() }));
        }
      } catch (error) {
        console.log('Error fetching from Supabase:', error);
      }
    };
    
    fetchCloudData();
  }, [state.ready, state.offline]);

  const persist = useCallback((next) => {
    setState((prev) => {
      const merged = typeof next === 'function' ? next(prev) : { ...prev, ...next };
      AsyncStorage.setItem(KEY, JSON.stringify({ ...merged, ready: undefined })).catch(() => {});
      return merged;
    });
  }, []);

  // 3. SAVE TO CLOUD (Helper function)
  const pushToCloud = async (table, record) => {
    if (state.offline) return; // Don't push if offline
    try {
      await supabase.from(table).upsert(record);
    } catch (err) {
      console.log('Cloud push failed:', err);
    }
  };

  // ... (Keep enqueue, add, update functions exactly as they are) ...

  const syncNow = useCallback(async () => {
    if (state.offline) return;

    // Push pending offline queue to Supabase
    try {
      // In a real app, we would iterate through state.syncQueue and push the actual data
      // For this MVP, we will push the current local state to the cloud
      const { data: bData } = await supabase.from('bookings').upsert(state.bookings).select();
      const { data: pData } = await supabase.from('payments').upsert(state.payments).select();

      persist((prev) => ({
        ...prev,
        syncQueue: [],
        lastSync: new Date().toISOString(),
        conflicts: prev.conflicts.map(c => ({ ...c, resolved: true }))
      }));
    } catch (err) {
      console.log('Sync failed', err);
    }
  }, [state, persist]);

  // ... (Keep saveBooking, addPayment, setOffline functions) ...

  const value = useMemo(() => ({
    ...state,
    // ... (Keep all your existing value mappings here) ...
    syncNow,
    online: !state.offline,
    // ...
  }), [state, syncNow]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}