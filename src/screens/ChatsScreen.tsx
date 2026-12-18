import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { useStore } from '../store';
import { Button, Empty, Header, Input } from '../components/ui';
import { toArabicDigits } from '../data';
import { Nav } from '../nav';
import { ConfirmModal, ReportModal } from '../components/Modals';

export function ChatsScreen({ nav }: { nav: Nav }) {
  const { chats, plates, getSeller } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <Header title="المحادثات" />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {chats.length === 0 ? <Empty icon="chatbubbles-outline" text="ما عندك محادثات للحين" /> :
          chats.map((c) => {
            const plate = plates.find((p) => p.id === c.plateId);
            const seller = getSeller(c.otherId);
            const last = c.messages[c.messages.length - 1];
            return (
              <Pressable key={c.id} onPress={() => nav.push('chat', { id: c.id })}
                style={{ backgroundColor: colors.card, borderRadius: radius.m, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border }}>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{seller.name}</Text>
                <Text style={{ color: colors.gold, marginTop: 2 }}>لوحة {plate ? toArabicDigits(plate.digits) + ' ' + plate.letters : ''}</Text>
                <Text style={{ color: colors.muted, marginTop: 4 }} numberOfLines={1}>{last ? last.text : 'ابدأ المحادثة'}</Text>
              </Pressable>
            );
          })}
      </ScrollView>
    </View>
  );
}

export function ChatThread({ nav, id }: { nav: Nav; id: string }) {
  const { chats, plates, getSeller, sendMessage, report, blockUser } = useStore();
  const [text, setText] = useState('');
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const chat = chats.find((c) => c.id === id);
  if (!chat) return <View style={{ flex: 1 }}><Header title="محادثة" onBack={nav.back} /></View>;
  const seller = getSeller(chat.otherId);
  const plate = plates.find((p) => p.id === chat.plateId);

  const send = () => { if (!text.trim()) return; sendMessage(chat.id, text.trim()); setText(''); };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={seller.name} onBack={nav.back} />
      {plate && <Text style={{ color: colors.gold, textAlign: 'center', marginBottom: 4 }}>بخصوص لوحة {toArabicDigits(plate.digits)} {plate.letters}</Text>}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24, marginBottom: 6 }}>
        <Pressable onPress={() => setReporting(true)}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Ionicons name="flag-outline" size={15} color={colors.danger} /><Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700' }}>إبلاغ</Text></View></Pressable>
        <Pressable onPress={() => setBlocking(true)}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Ionicons name="ban-outline" size={15} color={colors.muted} /><Text style={{ color: colors.muted, fontSize: 13, fontWeight: '700' }}>حظر</Text></View></Pressable>
      </View>
      <ReportModal visible={reporting} onClose={() => setReporting(false)} onSubmit={(r) => report(plate?.id ?? null, chat.otherId, r)} />
      <ConfirmModal
        visible={blocking}
        title="حظر المستخدم؟"
        message="ما راح تستقبل منه رسائل ولا تشوف إعلاناته."
        confirmLabel="حظر"
        danger
        onClose={() => setBlocking(false)}
        onConfirm={async () => { setBlocking(false); await blockUser(chat.otherId); nav.back(); }}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
        {chat.messages.length === 0 && <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 40 }}>اكتب رسالتك للبائع</Text>}
        {chat.messages.map((m) => (
          <View key={m.id} style={{ alignSelf: m.from === 'me' ? 'flex-start' : 'flex-end', maxWidth: '80%', backgroundColor: m.from === 'me' ? colors.gold : colors.card2, padding: 12, borderRadius: 16 }}>
            <Text style={{ color: m.from === 'me' ? '#000' : colors.text, fontSize: 15 }}>{m.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', padding: 12, gap: 8, alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border }}>
        <View style={{ flex: 1 }}><Input value={text} onChangeText={setText} placeholder="اكتب رسالة..." onSubmitEditing={send} /></View>
        <View style={{ width: 80 }}><Button label="إرسال" onPress={send} /></View>
      </View>
    </KeyboardAvoidingView>
  );
}
