import React, { useMemo, useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { colors } from '../theme';
import { useStore } from '../store';
import PlateCard from '../components/PlateCard';
import { Chip, Empty, Header, Input } from '../components/ui';
import { CITIES, toArabicDigits } from '../data';
import { Nav } from '../nav';

const PRICES: { label: string; min: number; max: number }[] = [
  { label: 'الكل', min: 0, max: Infinity },
  { label: 'أقل من ١٠٠ ألف', min: 0, max: 100000 },
  { label: '١٠٠ - ٣٠٠ ألف', min: 100000, max: 300000 },
  { label: 'أكثر من ٣٠٠ ألف', min: 300000, max: Infinity },
];

const norm = (s: string) => s.replace(/[أإآ]/g, 'ا').replace(/\s/g, '');

export default function SearchScreen({ nav }: { nav: Nav }) {
  const { plates } = useStore();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('الكل');
  const [price, setPrice] = useState(0);

  const results = useMemo(() => {
    const query = norm(toArabicDigits(q));
    const range = PRICES[price];
    return plates.filter((p) => {
      const hay = norm(toArabicDigits(p.digits) + p.letters + p.digits);
      return (
        (!query || hay.includes(query)) &&
        (city === 'الكل' || p.city === city) &&
        p.price >= range.min &&
        p.price <= range.max
      );
    });
  }, [plates, q, city, price]);

  return (
    <View style={{ flex: 1 }}>
      <Header title="البحث" />
      <View style={{ paddingHorizontal: 16 }}>
        <Input value={q} onChangeText={setQ} placeholder="ابحث بالرقم أو الحروف (مثال: ٧٧٧٧ أو أ ب ح)" />
      </View>
      <View style={{ height: 52, marginTop: 10 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, alignItems: 'center' }}>
          {['الكل', ...CITIES].map((c) => <Chip key={c} label={c} active={city === c} onPress={() => setCity(c)} />)}
        </ScrollView>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, rowGap: 8 }}>
        {PRICES.map((p, i) => <Chip key={p.label} label={p.label} active={price === i} onPress={() => setPrice(i)} />)}
      </View>
      <Text style={{ color: colors.muted, paddingHorizontal: 16, marginVertical: 8 }}>
        {toArabicDigits(String(results.length))} نتيجة
      </Text>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}>
        {results.length === 0 ? <View style={{ alignItems: "center" }}><Empty icon="search-outline" text="ما لقينا لوحات مطابقة" />{(q || city !== "الكل" || price !== 0) && <Pressable onPress={() => { setQ(""); setCity("الكل"); setPrice(0); }} style={{ marginTop: 18 }}><Text style={{ color: colors.gold, fontWeight: "800" }}>مسح الفلاتر</Text></Pressable>}</View> :
          results.map((p) => <PlateCard key={p.id} plate={p} onPress={() => nav.push('details', { id: p.id })} />)}
      </ScrollView>
    </View>
  );
}
