import React from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

export const Header = ({ title, onBack }: { title: string; onBack?: () => void }) => (
  <View style={ui.header}>
    {onBack ? (
      <Pressable onPress={onBack} hitSlop={10}><Text style={ui.back}>رجوع ›</Text></Pressable>
    ) : <View style={{ width: 50 }} />}
    <Text style={ui.title}>{title}</Text>
    <View style={{ width: 50 }} />
  </View>
);

export const Button = ({ label, onPress, kind = 'gold', disabled, icon }: { label: string; onPress: () => void; kind?: 'gold' | 'outline'; disabled?: boolean; icon?: keyof typeof Ionicons.glyphMap }) => (
  <Pressable onPress={onPress} disabled={disabled} style={[ui.btn, kind === 'outline' && ui.btnOutline, disabled && { opacity: 0.4 }]}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {icon && <Ionicons name={icon} size={20} color={kind === 'outline' ? colors.gold : '#000'} />}
      <Text style={[ui.btnText, kind === 'outline' && { color: colors.gold }]}>{label}</Text>
    </View>
  </Pressable>
);

export const Input = (props: TextInputProps) => (
  <TextInput placeholderTextColor={colors.muted} {...props} style={[ui.input, props.style]} />
);

export const Empty = ({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) => (
  <View style={{ alignItems: 'center', marginTop: 80 }}>
    <Ionicons name={icon} size={56} color={colors.border} />
    <Text style={{ color: colors.muted, marginTop: 12, fontSize: 16 }}>{text}</Text>
  </View>
);

export const Chip = ({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) => (
  <Pressable onPress={onPress} style={[ui.chip, active && ui.chipActive]}>
    <Text style={{ color: active ? '#000' : colors.text, fontWeight: '600' }}>{label}</Text>
  </Pressable>
);

export const ui = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  back: { color: colors.gold, fontSize: 16, fontWeight: '700' },
  btn: { backgroundColor: colors.gold, borderRadius: radius.m, paddingVertical: 15, alignItems: 'center' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.gold },
  btnText: { color: '#000', fontSize: 16, fontWeight: '800' },
  input: { backgroundColor: colors.card, color: colors.text, borderRadius: radius.m, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16, textAlign: 'right' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginLeft: 8 },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
});
