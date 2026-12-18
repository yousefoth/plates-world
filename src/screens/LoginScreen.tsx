import React, { useState } from 'react';
import { Text, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { colors } from '../theme';
import { Button, Input } from '../components/ui';
import { supabase, arabicAuthError } from '../supabase';

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const valid = emailOk && password.length >= 6 && (mode === 'login' || name.trim().length >= 2);

  const submit = async () => {
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim() } },
        });
        if (error) throw error;
        if (data.user && data.session) {
          await supabase.from('profiles').upsert({ id: data.user.id, name: name.trim() });
        } else {
          setError('تم إنشاء الحساب، سجّل دخولك الحين');
          setMode('login');
        }
      }
    } catch (e: any) {
      setError(arabicAuthError(String(e?.message ?? '')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 }}>
      <Text style={{ color: colors.gold, fontSize: 38, fontWeight: '900', textAlign: 'center' }}>عالم اللوحات</Text>
      <Text style={{ color: colors.muted, textAlign: 'center', marginBottom: 20 }}>سوق اللوحات المميزة في المملكة</Text>

      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
        {mode === 'login' ? 'سجّل دخولك' : 'أنشئ حسابك'}
      </Text>

      {mode === 'signup' && <Input value={name} onChangeText={setName} placeholder="اسمك (يظهر للمشترين)" />}
      <Input
        value={email}
        onChangeText={setEmail}
        placeholder="الإيميل"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Input value={password} onChangeText={setPassword} placeholder="كلمة السر (٦ خانات أو أكثر)" secureTextEntry autoCapitalize="none" />

      {!!error && <Text style={{ color: error.startsWith('تم') ? colors.success : colors.danger }}>{error}</Text>}

      <Button label={loading ? 'لحظة...' : mode === 'login' ? 'دخول' : 'إنشاء الحساب'} onPress={submit} disabled={!valid || loading} />

      <Pressable onPress={() => { setError(''); setMode(mode === 'login' ? 'signup' : 'login'); }} style={{ alignItems: 'center', padding: 8 }}>
        <Text style={{ color: colors.gold, fontWeight: '700' }}>
          {mode === 'login' ? 'ما عندك حساب؟ أنشئ حساب جديد' : 'عندك حساب؟ سجّل دخولك'}
        </Text>
      </Pressable>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
