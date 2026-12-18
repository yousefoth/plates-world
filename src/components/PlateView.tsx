import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, Platform, LayoutChangeEvent } from 'react-native';
import { lettersToEnglish, PlateType, PLATE_STYLES, toArabicDigits } from '../data';

// على الويب نستخدم dir، وعلى الجوال نستخدم direction — عشان اللوحة تبقى يسار/يمين ثابتة حتى في الواجهة العربية
const LTR_PROP = { dir: 'ltr' } as any;
const LTR_STYLE = Platform.OS === 'web' ? {} : ({ direction: 'ltr' } as any);

export const FONT_AR = 'Tajawal_800ExtraBold';
export const FONT_EN = 'Barlow_700Bold';
export const FONT_AR_NUM = 'IBMPlexSansArabic_700Bold';
export const FONT_EN_NUM = 'Roboto_700Bold';

const BASE_W = 330; // العرض المرجعي: كل المقاسات تُحسب منه وتتكيّف مع العرض الفعلي

// لوحة سيارة سعودية تُرسم تلقائيًا من الرقم والحروف
// يسار: الأرقام (عربي فوق / إنجليزي تحت) — وسط: الشعار — يمين: الحروف — أقصى اليمين: الشريط
export default function PlateView({ digits, letters, type = 'private' }: { digits: string; letters: string; type?: PlateType; size?: number }) {
  const [w, setW] = useState(BASE_W);
  const k = w / BASE_W;
  const st = PLATE_STYLES[type] ?? PLATE_STYLES.private;
  const isPrivate = (type ?? 'private') === 'private';
  const h = 73 * k;

  const onLayout = (e: LayoutChangeEvent) => {
    const nw = e.nativeEvent.layout.width;
    if (nw && Math.abs(nw - w) > 1) setW(nw);
  };

  const ar = { fontFamily: FONT_AR, fontWeight: 'normal' as const, color: st.ink, includeFontPadding: false };
  const arNum = { fontFamily: FONT_AR_NUM, fontWeight: 'normal' as const, color: st.ink, includeFontPadding: false };
  const enNum = { fontFamily: FONT_EN_NUM, fontWeight: 'normal' as const, color: st.ink, includeFontPadding: false };
  const en = { fontFamily: FONT_EN, fontWeight: 'normal' as const, color: st.ink, includeFontPadding: false };

  if (type === 'transport') {
    const line = { height: 2 * k, backgroundColor: st.ink };
    const half = (top: React.ReactNode, bottom: React.ReactNode) => (
      <View style={{ flex: 1 }}>
        <View style={styles.tCell}>{top}</View>
        <View style={line} />
        <View style={styles.tCell}>{bottom}</View>
      </View>
    );
    return (
      <View
        {...LTR_PROP}
        onLayout={onLayout}
        style={[styles.plate, LTR_STYLE, { height: 86 * k, borderRadius: 18 * k, backgroundColor: st.bg, borderColor: st.ink, borderWidth: 2.4 * k }]}
      >
        {half(
          <Text style={[arNum, { fontSize: 26 * k, lineHeight: 40 * k }]} numberOfLines={1}>{toArabicDigits(digits)}</Text>,
          <Text style={[enNum, { fontSize: 26 * k, lineHeight: 30 * k }]} numberOfLines={1}>{digits}</Text>,
        )}
        <View style={{ width: 2 * k, backgroundColor: st.ink }} />
        <View style={{ width: 46 * k, backgroundColor: st.strip, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={require('../../assets/emblem.png')} style={{ width: 20 * k, height: 20.5 * k }} resizeMode="contain" tintColor={st.stripInk} />
          <Text style={[ar, { fontSize: 9 * k, lineHeight: 12 * k, color: st.stripInk }]}>السعودية</Text>
          <Text style={[en, { fontSize: 15 * k, lineHeight: 17 * k, color: st.stripInk }]}>KSA</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 * k, marginTop: 4 * k }}>
            <View style={{ width: 13 * k, height: 5 * k, backgroundColor: '#8aa9bd' }} />
            <View style={{ width: 8 * k, height: 8 * k, borderRadius: 4 * k, backgroundColor: st.stripInk }} />
          </View>
        </View>
        <View style={{ width: 2 * k, backgroundColor: st.ink }} />
        {half(
          <Text style={[ar, { fontSize: 26 * k, lineHeight: 40 * k, letterSpacing: 3 * k }]} numberOfLines={1}>{letters}</Text>,
          <Text style={[en, { fontSize: 26 * k, lineHeight: 30 * k, letterSpacing: 5 * k }]} numberOfLines={1}>{lettersToEnglish(letters)}</Text>,
        )}
      </View>
    );
  }

  return (
    <View
      {...LTR_PROP}
      onLayout={onLayout}
      style={[styles.plate, LTR_STYLE, { height: h, borderRadius: 11 * k, backgroundColor: st.bg, borderColor: st.ink, borderWidth: 2.4 * k }]}
    >
      <View style={styles.body}>
        <View style={styles.side}>
          <Text style={[arNum, { fontSize: 32 * k, lineHeight: 37 * k }]} numberOfLines={1} adjustsFontSizeToFit>{toArabicDigits(digits)}</Text>
          <Text style={[enNum, { fontSize: 28 * k, lineHeight: 29 * k }]} numberOfLines={1} adjustsFontSizeToFit>{digits}</Text>
        </View>

        <View style={styles.center}>
          <Image
            source={isPrivate ? require('../../assets/emblem-color.png') : require('../../assets/emblem.png')}
            style={{ width: 47 * k, height: 48 * k }}
            resizeMode="contain"
            tintColor={isPrivate ? undefined : st.ink}
          />
        </View>

        <View style={styles.side}>
          <Text style={[ar, { fontSize: 33 * k, lineHeight: 37 * k, letterSpacing: 4 * k }]} numberOfLines={1} adjustsFontSizeToFit>{letters}</Text>
          <Text style={[en, { fontSize: 29 * k, lineHeight: 29 * k, letterSpacing: 6 * k }]} numberOfLines={1} adjustsFontSizeToFit>{lettersToEnglish(letters)}</Text>
        </View>
      </View>

      <View style={[styles.strip, { width: 27 * k, backgroundColor: st.strip, borderLeftColor: st.ink, borderLeftWidth: 1.6 * k }]}>
        <Image source={require('../../assets/emblem.png')} style={{ width: 15 * k, height: 15.5 * k }} resizeMode="contain" tintColor={st.stripInk} />
        <View style={{ alignItems: 'center', marginTop: 2 * k }}>
          {['K', 'S', 'A'].map((c) => (
            <Text key={c} style={[en, { fontSize: 10 * k, lineHeight: 11 * k, color: st.stripInk, fontStyle: 'normal', fontWeight: '900' }]}>{c}</Text>
          ))}
        </View>
        <View style={{ width: 6 * k, height: 6 * k, borderRadius: 3 * k, backgroundColor: st.stripInk, marginTop: 3 * k }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { flexDirection: 'row', overflow: 'hidden', alignSelf: 'stretch' },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  side: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  strip: { alignItems: 'center', justifyContent: 'center' },
  tCell: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingTop: 2, overflow: 'visible' },
});
