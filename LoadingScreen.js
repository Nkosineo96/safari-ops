import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoadingScreen() {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Create a pulsing "breathing" effect for the logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <LinearGradient colors={['#2F6B3C', '#1E4827']} style={s.container}>
      <Animated.View style={[s.logoWrap, { transform: [{ scale: pulseAnim }] }]}>
        <View style={s.logoCircle}>
          <Ionicons name="leaf" size={48} color="#2F6B3C" />
        </View>
      </Animated.View>
      
      <Text style={s.title}>Safari Ops</Text>
      <Text style={s.subtitle}>Loading your lodge...</Text>

      <View style={s.footer}>
        <Text style={s.footerText}>OFFLINE-FIRST OPERATIONS</Text>
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2F6B3C',
  },
  logoWrap: {
    marginBottom: 24,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F4EFE4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F4EFE4',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(244, 239, 228, 0.7)',
    marginTop: 8,
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 50,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: 'rgba(244, 239, 228, 0.4)',
  }
});