import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { useStore } from '../store';
import PlateView from '../components/PlateView';
import { Button, Empty, Header } from '../components/ui';
import { formatPrice, toArabicDigits } from '../data';
import { Nav } from '../nav';
import { ConfirmModal, ReportModal } from '../components/Modals';

export default function DetailsScreen({ nav, id }: { nav: Nav; id: string }) {
  const { plates, favorites, toggleFavorite, getSeller, openChat, report, blockUser, logLead } = useStore();
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const plate = plates.find((p) => p.id === id);
  if (!plate) return <View style={{ flex: 1 }}><Header title="التفاصيل" onBack={nav.back} /><Empty icon="close-circle-outline" text="هذا الإعلان غير متوفر" /></View>;
  const seller = getSeller(plate.sellerId);
  const fav = favorites.includes(plate.id);
  const mine = plate.sellerId === 'me';

  return (
    <View style={{ flex: 1 }}>
      <Header title="تفاصيل اللوحة" onBack={nav.back} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
        <View style={{ backgroundColor: colors.card, padding: 18, borderRadius: radius.l, borderWidth: 1, borderColor: colors.border }}>
          <PlateView digits={plate.digits} letters={plate.letters} type={plate.type} size={1.5} />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 18 }}>
          <Text style={{ color: colors.gold, fontSize: 28, fontWeight: '900' }}>{formatPrice(plate.price)}</Text>
          <Pressable onPress={() => toggleFavorite(plate.id)} style={{ padding: 8 }}>
            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={32} color={fav ? colors.gold : colors.muted} />
          </Pressable>
        </View>

        <Row label="المدينة" value={plate.city} />
        <Row label="الرقم" value={toArabicDigits(plate.digits)} />
        <Row label="الحروف" value={plate.letters} />
        <Row label="تاريخ الإعلان" value={toArabicDigits(plate.createdAt)} />

        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 18, marginBottom: 6 }}>الوصف</Text>
        <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 24 }}>{plate.description || 'لا يوجد وصف'}</Text>

        <View style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 14, marginTop: 20, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginLeft: 12 }}>
            <Text style={{ fontSize: 20, fontWeight: '900' }}>{seller.name[0]}</Text>
          </View>
          <View>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{seller.name}</Text>
            <Text style={{ color: colors.muted, marginTop: 2 }}>عضو منذ {toArabicDigits(seller.since)}</Text>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          {mine ? <Text style={{ color: colors.muted, textAlign: 'center' }}>هذا إعلانك</Text> : (
            <View style={{ gap: 10 }}>
              <Button icon="chatbubble-ellipses" label="تواصل مع البائع" onPress={async () => { const cid = await openChat(plate.id); if (cid) nav.push('chat', { id: cid }); }} />
              {!!seller.phone && (
                <Button
                  kind="outline"
                  icon="logo-whatsapp"
                  label="تواصل عبر واتساب"
                  onPress={() => {
                    logLead(plate.id, plate.sellerId, 'whatsapp');
                    const msg = `السلام عليكم، أنا مهتم بلوحتك ${plate.letters} ${plate.digits} المعروضة في تطبيق عالم اللوحات`;
                    Linking.openURL(`https://wa.me/${seller.phone}?text=${encodeURIComponent(msg)}`);
                  }}
                />
              )}
            </View>
          )}
        </View>
        {!mine && (
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 28, marginTop: 18 }}>
            <Pressable onPress={() => setReporting(true)}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ionicons name="flag-outline" size={16} color={colors.danger} /><Text style={{ color: colors.danger, fontWeight: '700' }}>إبلاغ عن الإعلان</Text></View></Pressable>
            <Pressable onPress={() => setBlocking(true)}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ionicons name="ban-outline" size={16} color={colors.muted} /><Text style={{ color: colors.muted, fontWeight: '700' }}>حظر البائع</Text></View></Pressable>
          </View>
        )}
        <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 14 }}>
          التطبيق يربطك بالبائع فقط، والاتفاق والدفع ونقل الملكية يتم بينكم خارج التطبيق.
        </Text>
      </ScrollView>
      <ReportModal visible={reporting} onClose={() => setReporting(false)} onSubmit={(r) => report(plate.id, plate.sellerId, r)} />
      <ConfirmModal
        visible={blocking}
        title="حظر البائع؟"
        message="ما راح تشوف إعلاناته ولا محادثاته مرة ثانية."
        confirmLabel="حظر"
        danger
        onClose={() => setBlocking(false)}
        onConfirm={async () => { setBlocking(false); await blockUser(plate.sellerId); nav.back(); }}
      />
    </View>
  );
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border }}>
    <Text style={{ color: colors.muted, fontSize: 15 }}>{label}</Text>
    <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>{value}</Text>
  </View>
);
