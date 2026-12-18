import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { colors, radius } from '../theme';
import { Button, Empty, Header } from '../components/ui';
import { supabase } from '../supabase';
import { formatPrice, toArabicDigits } from '../data';
import { Nav } from '../nav';
import { BANKS, Bank } from '../config';

export type Sale = {
  id: string;
  plate_note: string;
  sale_price: number;
  commission: number;
  status: 'due' | 'paid_claimed' | 'confirmed';
  created_at: string;
};

export const STATUS_LABEL: Record<Sale['status'], { text: string; color: string }> = {
  due: { text: 'بانتظار الدفع', color: colors.gold },
  paid_claimed: { text: 'بانتظار تأكيد الاستلام', color: colors.goldSoft },
  confirmed: { text: 'تم الدفع، شكرًا لك', color: colors.success },
};

// الحسابات البنكية: مخزنة كقائمة JSON في جدول الإعدادات (المفتاح banks)
async function loadBanks(): Promise<Bank[]> {
  const { data } = await supabase.from('app_settings').select('value').eq('key', 'banks').maybeSingle();
  try {
    const list = JSON.parse(data?.value || '[]');
    const fromDb = Array.isArray(list) ? list.filter((b: Bank) => b?.iban) : [];
    return fromDb.length ? fromDb : BANKS;
  } catch {
    return BANKS;
  }
}

// تفاصيل عمولة بيع واحدة + بيانات التحويل
export function SaleScreen({ nav, id }: { nav: Nav; id: string }) {
  const [sale, setSale] = useState<Sale | null>(null);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from('sales').select('*').eq('id', id).maybeSingle();
    setSale(data as Sale | null);
    setBanks(await loadBanks());
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const claim = async () => {
    setBusy(true);
    await supabase.rpc('claim_paid', { p_sale_id: id });
    await load();
    setBusy(false);
  };

  if (!sale) return <View style={{ flex: 1 }}><Header title="العمولة" onBack={nav.back} /></View>;
  const st = STATUS_LABEL[sale.status];
  const hasBank = banks.length > 0;

  return (
    <View style={{ flex: 1 }}>
      <Header title="عمولة البيع" onBack={nav.back} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
        <View style={{ backgroundColor: colors.card, borderRadius: radius.l, padding: 18, borderWidth: 1, borderColor: colors.gold, gap: 6 }}>
          <Text style={{ color: colors.muted }}>{sale.plate_note}</Text>
          <Text style={{ color: colors.muted, marginTop: 6 }}>سعر البيع</Text>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{formatPrice(sale.sale_price)}</Text>
          <Text style={{ color: colors.muted, marginTop: 8 }}>عمولة التطبيق (١٪)</Text>
          <Text style={{ color: colors.gold, fontSize: 30, fontWeight: '900' }}>{formatPrice(sale.commission)}</Text>
          <Text style={{ color: st.color, fontWeight: '800', marginTop: 8 }}>{st.text}</Text>
        </View>

        {sale.status !== 'confirmed' && (
          <View style={{ gap: 10 }}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>بيانات التحويل البنكي (اختر أي بنك)</Text>
            {hasBank ? (
              banks.map((b) => (
                <View key={b.iban} style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 16, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
                  <Text style={{ color: colors.gold, fontWeight: '800', fontSize: 16 }}>{b.bank}</Text>
                  <Row label="اسم المستفيد" value={b.holder} />
                  <Row label="الآيبان" value={b.iban} ltr />
                </View>
              ))
            ) : (
              <Text style={{ color: colors.muted, lineHeight: 22 }}>بيانات الحساب ما انضافت بعد. بنتواصل معك بها قريبًا.</Text>
            )}
          </View>
        )}

        {sale.status === 'due' && <Button label={busy ? 'لحظة...' : 'دفعت العمولة'} onPress={claim} disabled={busy} />}
        {sale.status === 'due' && (
          <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
            الدفع بذمتك. اضغط "دفعت" بعد التحويل وبنأكد الاستلام.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const Row = ({ label, value, ltr }: { label: string; value?: string; ltr?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
    <Text style={{ color: colors.muted }}>{label}</Text>
    <Text selectable style={[{ color: colors.text, fontWeight: '700' }, ltr && ({ writingDirection: 'ltr' } as any)]}>{value || '—'}</Text>
  </View>
);

// قائمة عمولاتي
export function CommissionsScreen({ nav }: { nav: Nav }) {
  const [sales, setSales] = useState<Sale[] | null>(null);
  useEffect(() => {
    supabase.from('sales').select('*').order('created_at', { ascending: false }).then(({ data }) => setSales((data as Sale[]) ?? []));
  }, []);
  return (
    <View style={{ flex: 1 }}>
      <Header title="عمولاتي" onBack={nav.back} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {sales === null ? (
          <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 40 }}>جاري التحميل...</Text>
        ) : sales.length === 0 ? (
          <Empty icon="cash-outline" text="ما سجلت أي عملية بيع" />
        ) : (
          sales.map((s) => {
            const st = STATUS_LABEL[s.status];
            return (
              <Pressable key={s.id} onPress={() => nav.push('sale', { id: s.id })} style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{s.plate_note}</Text>
                <Text style={{ color: colors.muted, marginTop: 4 }}>العمولة: {formatPrice(s.commission)}</Text>
                <Text style={{ color: st.color, marginTop: 4, fontWeight: '700' }}>{st.text}</Text>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{toArabicDigits(String(s.created_at).slice(0, 10))}</Text>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
