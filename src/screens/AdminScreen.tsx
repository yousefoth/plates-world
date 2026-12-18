import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { colors, radius } from '../theme';
import { Empty, Header } from '../components/ui';
import { ConfirmModal } from '../components/Modals';
import { supabase } from '../supabase';
import { useStore } from '../store';
import { Nav } from '../nav';
import { formatPrice } from '../data';
import { STATUS_LABEL, Sale } from './SaleScreens';

type Report = {
  id: string;
  plate_id: string | null;
  reported_user_id: string | null;
  reason: string;
  note: string | null;
  handled: boolean;
  created_at: string;
};

export default function AdminScreen({ nav }: { nav: Nav }) {
  const { refreshReports, removePlate } = useStore();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState<Report | null>(null);
  const [tab, setTab] = useState<'reports' | 'sales'>('reports');
  const [sales, setSales] = useState<(Sale & { seller_id: string })[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from('reports').select('*').order('handled', { ascending: true }).order('created_at', { ascending: false });
    setReports((data as Report[]) ?? []);
    setLoading(false);
    refreshReports();
  }, [refreshReports]);

  const loadSales = useCallback(async () => {
    const { data } = await supabase.from('sales').select('*').order('created_at', { ascending: false });
    setSales((data as any[]) ?? []);
  }, []);

  useEffect(() => { load(); loadSales(); }, [load, loadSales]);

  const confirmPaid = async (id: string) => {
    await supabase.from('sales').update({ status: 'confirmed', confirmed_at: new Date().toISOString() }).eq('id', id);
    loadSales();
  };


  const markHandled = async (id: string) => {
    setReports((r) => r.map((x) => (x.id === id ? { ...x, handled: true } : x)));
    await supabase.from('reports').update({ handled: true }).eq('id', id);
    refreshReports();
  };

  const deletePlateAndClose = async (r: Report) => {
    if (r.plate_id) await removePlate(r.plate_id);
    await markHandled(r.id);
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="لوحة الإدارة" onBack={nav.back} />
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 6 }}>
        {([['reports', 'البلاغات'], ['sales', 'العمولات']] as const).map(([k, label]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={{ flex: 1, paddingVertical: 10, borderRadius: radius.s, alignItems: 'center', backgroundColor: tab === k ? colors.gold : colors.card, borderWidth: 1, borderColor: tab === k ? colors.gold : colors.border }}>
            <Text style={{ color: tab === k ? '#000' : colors.text, fontWeight: '800' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'sales' ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {sales.length === 0 ? <Empty icon="cash-outline" text="ما فيه عمليات بيع مسجلة" /> : sales.map((sl) => {
            const st = STATUS_LABEL[sl.status];
            return (
              <View key={sl.id} style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: sl.status === 'paid_claimed' ? colors.gold : colors.border }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{sl.plate_note}</Text>
                <Text style={{ color: colors.muted, marginTop: 4 }}>سعر البيع: {formatPrice(sl.sale_price)}</Text>
                <Text style={{ color: colors.gold, marginTop: 2, fontWeight: '800' }}>العمولة: {formatPrice(sl.commission)}</Text>
                <Text style={{ color: st.color, marginTop: 4, fontWeight: '700' }}>{st.text}</Text>
                {sl.status !== 'confirmed' && (
                  <Pressable onPress={() => confirmPaid(sl.id)} style={{ marginTop: 10, backgroundColor: colors.success, borderRadius: radius.s, paddingVertical: 10, alignItems: 'center' }}>
                    <Text style={{ color: '#fff', fontWeight: '800' }}>تأكيد استلام العمولة</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </ScrollView>
      ) : (
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {loading ? (
          <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 40 }}>جاري التحميل...</Text>
        ) : reports.length === 0 ? (
          <Empty icon="checkmark-circle-outline" text="ما فيه أي بلاغات" />
        ) : (
          reports.map((r) => (
            <View key={r.id} style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: r.handled ? colors.border : colors.danger, opacity: r.handled ? 0.6 : 1 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{r.reason}</Text>
              {!!r.note && <Text style={{ color: colors.gold, marginTop: 4 }}>{r.note}</Text>}
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{new Date(r.created_at).toLocaleString('ar-SA')}</Text>
              {r.handled ? (
                <Text style={{ color: colors.success, marginTop: 8, fontWeight: '700' }}>تم التعامل معه</Text>
              ) : (
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                  {r.plate_id && (
                    <Pressable onPress={() => setToDelete(r)} style={{ flex: 1, backgroundColor: colors.danger, borderRadius: radius.s, paddingVertical: 10, alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontWeight: '800' }}>حذف الإعلان</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={() => markHandled(r.id)} style={{ flex: 1, borderWidth: 1.5, borderColor: colors.gold, borderRadius: radius.s, paddingVertical: 10, alignItems: 'center' }}>
                    <Text style={{ color: colors.gold, fontWeight: '800' }}>تم التعامل</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
      )}
      <ConfirmModal
        visible={!!toDelete}
        title="حذف الإعلان؟"
        message="بيتم حذف الإعلان نهائيًا من التطبيق وإغلاق البلاغ."
        confirmLabel="حذف"
        danger
        onClose={() => setToDelete(null)}
        onConfirm={async () => { const r = toDelete!; setToDelete(null); await deletePlateAndClose(r); }}
      />
    </View>
  );
}
