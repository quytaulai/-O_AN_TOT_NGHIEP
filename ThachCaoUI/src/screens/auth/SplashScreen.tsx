import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  useEffect(() => {
    const t = setTimeout(() => navigation.replace('Onboarding'), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>TC</Text>
      </View>
      <Text style={styles.appName}>ThachCao Pro</Text>
      <Text style={styles.tagline}>Kết nối thợ – Xây dựng niềm tin</Text>
      <View style={styles.dotsRow}>
        {[0,1,2].map(i => <View key={i} style={[styles.dot, i === 0 && styles.dotActive]} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 24, borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' },
  logoText: { fontSize: 36, fontWeight: '900', color: '#fff' },
  appName: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 10, letterSpacing: 0.5 },
  dotsRow: { flexDirection: 'row', gap: 8, position: 'absolute', bottom: 60 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { backgroundColor: '#fff', width: 24 },
});
