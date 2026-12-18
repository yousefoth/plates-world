import React, { useState } from 'react';
import { Modal, View, Text, Pressable } from 'react-native';
import { colors, radius } from '../theme';
import { Button, Input } from './ui';
import { formatPrice } from '../data';

const Sheet = ({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 }}>
      <Pressable style={{ backgroundColor: colors.card, borderRadius: radius.l, padding: 20, borderWidth: 1, borderColor: colors.border, gap: 12 }}>
        {children}
      </Pressable>
    </Pressable>
  </Modal>
);

export function ConfirmModal({
  visible, title, message, confirmLabel, danger, onConfirm, onClose,
}: { visible: boolean; title: string; message: string; confirmLabel: string; danger?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{title}</Text>
      <Text style={{ color: colors.muted, lineHeight: 22 }}>{message}</Text>
      <Pressable
        onPress={onConfirm}
        style={{ backgroundColor: danger ? colors.danger : colors.gold, borderRadius: radius.m, paddingVertical: 14, alignItems: 'center' }}
      >
        <Text style={{ color: danger ? '#fff' : '#000', fontWeight: '800', fontSize: 16 }}>{confirmLabel}</Text>
      </Pressable>
      <Button label="إلغاء" kind="outline" onPress={onClose} />
    </Sheet>
  );
}

const REASONS = ['إعلان مخالف أو مزيّف', 'سعر أو بيانات مضللة', 'محتوى مسيء', 'احتيال أو نصب', 'سبب آخر'];

export function ReportModal({ visible, onSubmit, onClose }: { visible: boolean; onSubmit: (reason: string) => Promise<boolean>; onClose: () => void }) {
  const [sent, setSent] = useState<null | boolean>(null);
  const close = () => { setSent(null); onClose(); };
  const pick = async (r: string) => setSent(await onSubmit(r));

  return (
    <Sheet visible={visible} onClose={close}>
      {sent === null ? (
        <>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>وش سبب البلاغ؟</Text>
          {REASONS.map((r) => (
            <Pressable key={r} onPress={() => pick(r)} style={{ backgroundColor: colors.card2, borderRadius: radius.m, padding: 14 }}>
              <Text style={{ color: colors.text, fontWeight: '600' }}>{r}</Text>
            </Pressable>
          ))}
          <Button label="إلغاء" kind="outline" onPress={close} />
        </>
      ) : (
        <>
          <Text style={{ color: sent ? colors.success : colors.danger, fontSize: 17, fontWeight: '800', textAlign: 'center' }}>
            {sent ? 'وصلنا بلاغك وبنراجعه، شكرًا لك' : 'ما قدرنا نرسل البلاغ، جرّب مرة ثانية'}
          </Text>
          <Button label="تمام" onPress={close} />
        </>
      )}
    </Sheet>
  );
}

const toEn = (t: string) => t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '');

export function SaleModal({ visible, defaultPrice, onConfirm, onClose }: { visible: boolean; defaultPrice: number; onConfirm: (price: number) => void; onClose: () => void }) {
  const [txt, setTxt] = useState('');
  const price = parseInt(toEn(txt || String(defaultPrice)) || '0', 10);
  const commission = Math.round(price * 0.01);
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>تم بيع اللوحة؟</Text>
      <Text style={{ color: colors.muted }}>اكتب سعر البيع الفعلي بالريال:</Text>
      <Input value={txt} onChangeText={setTxt} placeholder={String(defaultPrice)} keyboardType="number-pad" />
      <Text style={{ color: colors.gold, fontWeight: '800' }}>عمولة التطبيق (١٪): {formatPrice(commission)}</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>بيتم حذف الإعلان من التطبيق وتسجيل العمولة عليك.</Text>
      <Button label="تأكيد البيع" onPress={() => price > 0 && onConfirm(price)} disabled={price <= 0} />
      <Button label="إلغاء" kind="outline" onPress={onClose} />
    </Sheet>
  );
}
