import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// تحويل رسائل الأخطاء لعربي بسيط
export function arabicAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('invalid login')) return 'الإيميل أو كلمة السر غير صحيحة';
  if (m.includes('already registered')) return 'هذا الإيميل مسجّل من قبل، جرّب تسجيل الدخول';
  if (m.includes('password should be')) return 'كلمة السر لازم تكون ٦ خانات أو أكثر';
  if (m.includes('valid email') || m.includes('invalid email')) return 'اكتب إيميل صحيح';
  if (m.includes('rate limit')) return 'محاولات كثيرة، انتظر شوي وجرّب مرة ثانية';
  if (m.includes('network') || m.includes('fetch')) return 'تأكد من اتصالك بالإنترنت';
  return 'صار خطأ، جرّب مرة ثانية';
}
