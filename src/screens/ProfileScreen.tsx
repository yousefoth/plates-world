import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { useStore } from '../store';
import PlateCard from '../components/PlateCard';
import { Button, Empty, Header, Input } from '../components/ui';
import { toArabicDigits } from '../data';
import { Nav } from '../nav';
import { ConfirmModal, SaleModal } from '../components/Modals';
import { supabase } from '../supabase';

export function ProfileScreen({ nav }: { nav: Nav }) {
  const { plates, favorites, chats, user, logout, deleteAccount, isAdmin, pendingReports, myWhatsapp, saveWhatsapp } = useStore();
  const [wa, setWa] = useState<string | null>(null);
  const [waMsg, setWaMsg] = useState('');
  const waShown = wa ?? (myWhatsapp ? '0' + myWhatsapp.slice(3) : '');
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);
  const mine = plates.filter((p) => p.sellerId === 'me').length;
  const items: [keyof typeof Ionicons.glyphMap, string, () => void][] = [
    ['albums-outline', 'إعلاناتي', () => nav.push('myads')],
    ['heart-outline', 'المفضلة', () => nav.tab('favorites')],
    ['cash-outline', 'عمولاتي', () => nav.push('commissions')],
    ['chatbubbles-outline', 'المحادثات', () => nav.tab('chats')],
    ...(isAdmin ? ([['shield-checkmark-outline', pendingReports ? `لوحة الإدارة (${pendingReports} بلاغ جديد)` : 'لوحة الإدارة', () => nav.push('admin')]] as [keyof typeof Ionicons.glyphMap, string, () => void][]) : []),
    ['lock-closed-outline', 'سياسة الخصوصية', () => nav.push('legal', { kind: 'privacy' })],
    ['document-text-outline', 'شروط الاستخدام', () => nav.push('legal', { kind: 'terms' })],
  ];
  return (
    <View style={{ flex: 1 }}>
      <Header title="الملف الشخصي" />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="person" size={44} color="#0B0B0C" />
          </View>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 10 }}>{user?.name}</Text>
          <Text style={{ color: colors.muted, marginTop: 2 }}><Text style={{ direction: 'ltr' } as any}>{user?.email}</Text></Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          {[['إعلاناتي', mine], ['المفضلة', favorites.length], ['المحادثات', chats.length]].map(([l, n]) => (
            <View key={String(l)} style={{ flex: 1, backgroundColor: colors.card, borderRadius: radius.m, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ color: colors.gold, fontSize: 22, fontWeight: '900' }}>{toArabicDigits(String(n))}</Text>
              <Text style={{ color: colors.muted, marginTop: 2 }}>{l}</Text>
            </View>
          ))}
        </View>
        <View style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: colors.border, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="logo-whatsapp" size={20} color={colors.gold} />
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>رقم الواتساب</Text>
          </View>
          <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20 }}>
            اختياري. إذا أضفته يظهر زر "تواصل عبر واتساب" في إعلاناتك. اتركه فاضي إذا تبغى المحادثة داخل التطبيق فقط.
          </Text>
          <Input value={waShown} onChangeText={(t) => { setWa(t.replace(/\D/g, '').slice(0, 10)); setWaMsg(''); }} placeholder="05xxxxxxxx" keyboardType="phone-pad" />
          {!!waMsg && <Text style={{ color: waMsg.startsWith('تم') ? colors.success : colors.danger }}>{waMsg}</Text>}
          <Button label="حفظ" kind="outline" onPress={async () => { const ok = await saveWhatsapp(waShown); setWaMsg(ok ? 'تم الحفظ' : 'اكتب رقم جوال صحيح يبدأ بـ 05'); if (ok) setWa(null); }} />
        </View>
        {items.map(([icon, label, fn]) => (
          <Pressable key={label} onPress={fn} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.card, padding: 16, borderRadius: radius.m, marginBottom: 10, borderWidth: 1, borderColor: colors.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name={icon} size={22} color={colors.gold} />
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{label}</Text>
            </View>
            <Ionicons name="chevron-back" size={18} color={colors.muted} />
          </Pressable>
        ))}
        <Pressable onPress={logout} style={{ padding: 16, alignItems: 'center', marginTop: 10 }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>تسجيل الخروج</Text>
        </Pressable>
        <Pressable onPress={() => setDeleting(true)} style={{ padding: 12, alignItems: 'center' }}>
          <Text style={{ color: colors.danger, fontWeight: '700' }}>حذف الحساب نهائيًا</Text>
        </Pressable>
        {failed && <Text style={{ color: colors.danger, textAlign: 'center' }}>ما قدرنا نحذف الحساب، جرّب مرة ثانية</Text>}
      </ScrollView>
      <ConfirmModal
        visible={deleting}
        title="حذف الحساب نهائيًا؟"
        message="بيتم حذف حسابك وكل إعلاناتك ومفضلتك ومحادثاتك، ولا يمكن التراجع."
        confirmLabel="نعم، احذف حسابي"
        danger
        onClose={() => setDeleting(false)}
        onConfirm={async () => { setDeleting(false); setFailed(!(await deleteAccount())); }}
      />
    </View>
  );
}

export function MyAdsScreen({ nav }: { nav: Nav }) {
  const { plates, removePlate, refreshPlates } = useStore();
  const list = plates.filter((p) => p.sellerId === 'me');
  const [selling, setSelling] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const plate = list.find((p) => p.id === selling);

  const sell = async (price: number) => {
    const id = selling!;
    setSelling(null);
    const { data, error } = await supabase.rpc('record_sale', { p_plate_id: id, p_price: price });
    if (error || !data) { setErr('ما قدرنا نسجل البيع، جرّب مرة ثانية'); return; }
    setErr('');
    await refreshPlates();
    nav.push('sale', { id: data as string });
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="إعلاناتي" onBack={nav.back} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {!!err && <Text style={{ color: colors.danger, marginBottom: 10 }}>{err}</Text>}
        {list.length === 0 ? <Empty icon="albums-outline" text="ما نشرت أي إعلان للحين" /> :
          list.map((p) => (
            <View key={p.id}>
              <PlateCard plate={p} onPress={() => nav.push('details', { id: p.id })} />
              <View style={{ flexDirection: 'row', gap: 24, marginTop: -4, marginBottom: 14 }}>
                <Pressable onPress={() => setSelling(p.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="checkmark-done-outline" size={16} color={colors.success} />
                  <Text style={{ color: colors.success, fontWeight: '700' }}>تم البيع</Text>
                </Pressable>
                <Pressable onPress={() => removePlate(p.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  <Text style={{ color: colors.danger, fontWeight: '700' }}>حذف الإعلان</Text>
                </Pressable>
              </View>
            </View>
          ))}
      </ScrollView>
      <SaleModal visible={!!selling} defaultPrice={plate?.price ?? 0} onConfirm={sell} onClose={() => setSelling(null)} />
    </View>
  );
}
