import React from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { useStore } from '../store';
import PlateCard from '../components/PlateCard';
import { Nav } from '../nav';
import { toArabicDigits } from '../data';
import { Empty } from '../components/ui';

export default function HomeScreen({ nav }: { nav: Nav }) {
  const { plates, loadingPlates } = useStore();
  const latest = [...plates].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const featured = [...plates].sort((a, b) => b.price - a.price).slice(0, 3);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      <Text style={{ color: colors.gold, fontSize: 30, fontWeight: '900' }}>عالم اللوحات</Text>
      <Text style={{ color: colors.muted, marginTop: 4, marginBottom: 16 }}>سوق اللوحات المميزة في المملكة</Text>

      <Pressable onPress={() => nav.tab('search')} style={{ backgroundColor: colors.card, borderRadius: radius.m, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Ionicons name="search" size={20} color={colors.gold} /><Text style={{ color: colors.muted, fontSize: 16 }}>ابحث برقم اللوحة أو حروفها...</Text></View>
      </Pressable>

      <View style={{ backgroundColor: colors.card2, borderRadius: radius.l, padding: 18, marginBottom: 22, borderWidth: 1, borderColor: colors.gold }}>
        <Text style={{ color: colors.goldSoft, fontSize: 18, fontWeight: '800' }}>عندك لوحة مميزة؟</Text>
        <Text style={{ color: colors.muted, marginVertical: 6 }}>اعرضها الحين ويوصلك المشترين مباشرة.</Text>
        <Pressable onPress={() => nav.tab('add')} style={{ backgroundColor: colors.gold, alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, marginTop: 6 }}>
          <Text style={{ fontWeight: '800' }}>أضف إعلانك</Text>
        </Pressable>
      </View>

      {plates.length === 0 && <Empty icon={loadingPlates ? 'hourglass-outline' : 'car-sport-outline'} text={loadingPlates ? 'جاري التحميل...' : 'لا توجد إعلانات للحين، كن أول من يعرض لوحته!'} />}
      {featured.length > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}><Ionicons name="star" size={18} color={colors.gold} /><Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>لوحات مميزة</Text></View>}
      {featured.map((p) => <PlateCard key={p.id} plate={p} onPress={() => nav.push('details', { id: p.id })} />)}

      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginVertical: 10 }}>
        أحدث الإعلانات ({toArabicDigits(String(latest.length))})
      </Text>
      {latest.map((p) => <PlateCard key={p.id} plate={p} onPress={() => nav.push('details', { id: p.id })} />)}
    </ScrollView>
  );
}
