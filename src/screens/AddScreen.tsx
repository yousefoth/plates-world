import React, { useState } from 'react';
import { ScrollView, View, Text, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { useStore } from '../store';
import PlateView from '../components/PlateView';
import { Button, Chip, Header, Input } from '../components/ui';
import { CITIES, VALID_LETTERS, PLATE_STYLES, PlateType } from '../data';
import { Nav } from '../nav';

const normLetters = (t: string) =>
  t.split('').map((c) => (c === 'ا' || c === 'إ' || c === 'آ' ? 'أ' : c === 'ة' ? 'ه' : c === 'ى' ? 'ي' : c))
    .filter((c) => VALID_LETTERS.includes(c)).slice(0, 3);

const toEnDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '');

export default function AddScreen({ nav }: { nav: Nav }) {
  const { addPlate } = useStore();
  const [digits, setDigits] = useState('');
  const [letters, setLetters] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState<PlateType>('private');
  const [desc, setDesc] = useState('');
  const [pledge, setPledge] = useState(false);

  const cleanLetters = normLetters(letters).join(' ');
  const priceNum = parseInt(toEnDigits(price) || '0', 10);
  const valid = digits.length > 0 && cleanLetters.length === 5 && priceNum > 0 && !!city && pledge;

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    const err = await addPlate({ type, digits, letters: cleanLetters, price: priceNum, city, description: desc });
    setBusy(false);
    if (err) { setError(err); return; }
    setDigits(''); setLetters(''); setPrice(''); setCity(''); setDesc(''); setPledge(false);
    nav.push('myads');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title="إضافة إعلان" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}>
        <PlateView digits={digits || '1234'} letters={cleanLetters || 'أ ب ح'} type={type} size={1.3} />
        <Text style={{ color: colors.muted, fontSize: 13, textAlign: 'center' }}>تصميم اللوحة يتم تلقائيًا، ما تحتاج صور</Text>
        <Label t="نوع اللوحة" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
          {(Object.keys(PLATE_STYLES) as PlateType[]).map((k) => <Chip key={k} label={PLATE_STYLES[k].label} active={type === k} onPress={() => setType(k)} />)}
        </View>
        <Label t="رقم اللوحة" />
        <Input value={digits} onChangeText={(t) => setDigits(toEnDigits(t).slice(0, 4))} placeholder="مثال: 7777" keyboardType="number-pad" />
        <Label t="حروف اللوحة (٣ حروف)" />
        <Input value={letters} onChangeText={(t) => setLetters(normLetters(t).join(''))} maxLength={12} placeholder="مثال: أبح" />
        <Text style={{ color: colors.muted, fontSize: 12 }}>الحروف المسموحة: {VALID_LETTERS.join(' ')}</Text>
        <Label t="السعر (ريال)" />
        <Input value={price} onChangeText={setPrice} placeholder="مثال: 150000" keyboardType="number-pad" />
        <Label t="المدينة" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
          {CITIES.map((c) => <Chip key={c} label={c} active={city === c} onPress={() => setCity(c)} />)}
        </View>
        <Label t="وصف بسيط (اختياري)" />
        <Input value={desc} onChangeText={setDesc} placeholder="اكتب شي بسيط عن اللوحة" multiline style={{ minHeight: 90, textAlignVertical: 'top' }} />
        <Pressable onPress={() => setPledge(!pledge)} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: colors.card, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: pledge ? colors.gold : colors.border }}>
          <Ionicons name={pledge ? 'checkbox' : 'square-outline'} size={24} color={pledge ? colors.gold : colors.muted} />
          <Text style={{ flex: 1, color: colors.text, lineHeight: 22, fontSize: 14 }}>
            أتعهد بدفع عمولة التطبيق (١٪ من سعر البيع الفعلي) عند بيع اللوحة. لا يوجد أي رسوم قبل البيع.
          </Text>
        </Pressable>
        {!!error && <Text style={{ color: colors.danger }}>{error}</Text>}
        <Button label={busy ? 'جاري النشر...' : 'نشر الإعلان'} onPress={submit} disabled={!valid || busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const Label = ({ t }: { t: string }) => <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>{t}</Text>;
