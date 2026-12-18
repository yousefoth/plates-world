import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { Plate, CURRENT_USER, Seller } from './data';

export type Message = { id: string; from: 'me' | 'them'; text: string };
export type Chat = { id: string; plateId: string; otherId: string; messages: Message[] };

type NewPlate = Omit<Plate, 'id' | 'sellerId' | 'createdAt'>;

type Store = {
  plates: Plate[];
  loadingPlates: boolean;
  favorites: string[];
  chats: Chat[];
  toggleFavorite: (id: string) => void;
  addPlate: (p: NewPlate) => Promise<string | null>; // يرجع نص الخطأ إن وجد
  removePlate: (id: string) => Promise<void>;
  openChat: (plateId: string) => Promise<string | null>;
  sendMessage: (chatId: string, text: string) => Promise<void>;
  getSeller: (id: string) => Seller;
  user: { id: string; email: string; name: string } | null;
  logout: () => void;
  report: (plateId: string | null, userId: string | null, reason: string) => Promise<boolean>;
  blockUser: (userId: string) => Promise<void>;
  deleteAccount: () => Promise<boolean>;
  refreshPlates: () => Promise<void>;
  myWhatsapp: string;
  saveWhatsapp: (local05: string) => Promise<boolean>;
  logLead: (plateId: string, sellerId: string, channel: 'whatsapp' | 'chat') => Promise<void>;
  isAdmin: boolean;
  pendingReports: number;
  refreshReports: () => void;
};

const Ctx = createContext<Store>(null as any);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [plates, setPlates] = useState<Plate[]>([]);
  const [sellers, setSellers] = useState<Record<string, Seller>>({});
  const [loadingPlates, setLoadingPlates] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [user, setUser] = useState<Store['user']>(null);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [myWhatsapp, setMyWhatsapp] = useState('');
  const [pendingReports, setPendingReports] = useState(0);
  const [ready, setReady] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  // متابعة حالة تسجيل الدخول
  useEffect(() => {
    const apply = (u: any) =>
      setUser(u ? { id: u.id, email: u.email ?? '', name: u.user_metadata?.name ?? '' } : null);
    supabase.auth.getSession().then(({ data }) => { apply(data.session?.user); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => apply(session?.user));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => { setReady(true); }, []);

  // هل المستخدم مشرف؟ وعدد البلاغات الجديدة
  const refreshReports = useCallback(() => {
    if (!user) return;
    supabase.from('reports').select('id', { count: 'exact', head: true }).eq('handled', false)
      .then(({ count, error }) => { if (!error) setPendingReports(count ?? 0); });
  }, [user?.id]);

  useEffect(() => {
    if (!user) { setIsAdmin(false); setPendingReports(0); return; }
    supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user?.id]);

  useEffect(() => {
    if (!isAdmin) return;
    refreshReports();
    const t = setInterval(refreshReports, 30000);
    return () => clearInterval(t);
  }, [isAdmin, refreshReports]);

  // رقم الواتساب الخاص بي
  useEffect(() => {
    if (!user) { setMyWhatsapp(''); return; }
    supabase.from('profiles').select('whatsapp').eq('id', user.id).maybeSingle()
      .then(({ data }) => setMyWhatsapp(data?.whatsapp ?? ''));
  }, [user?.id]);

  // قائمة المحظورين
  useEffect(() => {
    if (!user) { setBlocked([]); return; }
    supabase.from('blocks').select('blocked_id').then(({ data }) => {
      if (data) setBlocked(data.map((r: any) => r.blocked_id as string));
    });
  }, [user?.id]);

  // تحميل المفضلة من قاعدة البيانات
  useEffect(() => {
    if (!user) { setFavorites([]); return; }
    supabase.from('favorites').select('plate_id').then(({ data }) => {
      if (data) setFavorites(data.map((r: any) => r.plate_id as string));
    });
  }, [user?.id]);

  // تحميل الإعلانات من قاعدة البيانات
  const loadPlates = useCallback(async () => {
    const { data, error } = await supabase.from('plates').select('*').order('created_at', { ascending: false });
    if (error || !data) { setLoadingPlates(false); return; }

    const ids = [...new Set(data.map((r: any) => r.seller_id as string))];
    if (ids.length) {
      const { data: profs } = await supabase.from('profiles').select('id,name,whatsapp,created_at').in('id', ids);
      const map: Record<string, Seller> = {};
      (profs ?? []).forEach((p: any) => {
        map[p.id] = { id: p.id, name: p.name || 'بائع', phone: p.whatsapp ?? '', since: String(p.created_at).slice(0, 4) };
      });
      setSellers(map);
    }
    setPlates(
      data.map((r: any) => ({
        id: r.id,
        digits: r.digits,
        letters: r.letters,
        type: r.type,
        price: r.price,
        city: r.city,
        description: r.description,
        sellerId: r.seller_id,
        createdAt: String(r.created_at).slice(0, 10),
      })),
    );
    setLoadingPlates(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    loadPlates();
    const t = setInterval(loadPlates, 20000);
    return () => clearInterval(t);
  }, [user?.id, loadPlates]);

  // تحميل المحادثات والرسائل
  const loadChats = useCallback(async () => {
    if (!user) return;
    const { data: cs, error } = await supabase.from('chats').select('*').order('created_at', { ascending: false });
    if (error || !cs) return;
    const ids = cs.map((c: any) => c.id as string);
    const { data: ms } = ids.length
      ? await supabase.from('messages').select('*').in('chat_id', ids).order('created_at', { ascending: true })
      : { data: [] as any[] };

    const others = [...new Set(cs.map((c: any) => (c.buyer_id === user.id ? c.seller_id : c.buyer_id) as string))];
    if (others.length) {
      const { data: profs } = await supabase.from('profiles').select('id,name,whatsapp,created_at').in('id', others);
      setSellers((prev) => {
        const next = { ...prev };
        (profs ?? []).forEach((p: any) => {
          next[p.id] = { id: p.id, name: p.name || 'مستخدم', phone: p.whatsapp ?? '', since: String(p.created_at).slice(0, 4) };
        });
        return next;
      });
    }
    setChats(
      cs.map((c: any) => ({
        id: c.id,
        plateId: c.plate_id,
        otherId: c.buyer_id === user.id ? c.seller_id : c.buyer_id,
        messages: (ms ?? [])
          .filter((m: any) => m.chat_id === c.id)
          .map((m: any) => ({ id: m.id, from: m.sender_id === user.id ? 'me' : 'them', text: m.body })),
      })),
    );
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;
    loadChats();
    const t = setInterval(loadChats, 4000);
    return () => clearInterval(t);
  }, [user?.id, loadChats]);

  // الإعلانات اللي أنا صاحبها تظهر sellerId = 'me'
  const viewPlates = plates.filter((p) => !blocked.includes(p.sellerId)).map((p) => (user && p.sellerId === user.id ? { ...p, sellerId: 'me' } : p));

  const getSeller = (id: string): Seller => {
    if (id === 'me') return { ...CURRENT_USER, name: user?.name || CURRENT_USER.name, phone: user?.email ?? '' };
    return sellers[id] ?? { id, name: 'بائع', phone: '', since: '' };
  };

  const toggleFavorite = (id: string) => {
    const has = favorites.includes(id);
    setFavorites((f) => (has ? f.filter((x) => x !== id) : [...f, id]));
    const req = has
      ? supabase.from('favorites').delete().eq('plate_id', id)
      : supabase.from('favorites').insert({ plate_id: id });
    req.then(({ error }) => {
      if (error) setFavorites((f) => (has ? [...f, id] : f.filter((x) => x !== id))); // تراجع عند الفشل
    });
  };

  const addPlate: Store['addPlate'] = async (p) => {
    const { error } = await supabase.from('plates').insert({
      type: p.type ?? 'private',
      digits: p.digits,
      letters: p.letters,
      price: p.price,
      city: p.city,
      description: p.description,
      commission_accepted_at: new Date().toISOString(),
    });
    if (error) return 'ما قدرنا ننشر الإعلان، جرّب مرة ثانية';
    await loadPlates();
    return null;
  };

  const removePlate = async (id: string) => {
    setPlates((l) => l.filter((p) => p.id !== id));
    await supabase.from('plates').delete().eq('id', id);
  };

  const openChat = async (plateId: string) => {
    const existing = chats.find((c) => c.plateId === plateId);
    if (existing) return existing.id;
    const plate = plates.find((p) => p.id === plateId);
    if (!plate || !user) return null;
    const { data, error } = await supabase
      .from('chats')
      .insert({ plate_id: plateId, seller_id: plate.sellerId })
      .select('id')
      .single();
    if (error || !data) {
      // ممكن المحادثة موجودة من قبل
      const { data: again } = await supabase.from('chats').select('id').eq('plate_id', plateId).eq('buyer_id', user.id).maybeSingle();
      await loadChats();
      return again?.id ?? null;
    }
    logLead(plateId, plate.sellerId, 'chat');
    await loadChats();
    return data.id as string;
  };

  const sendMessage = async (chatId: string, text: string) => {
    const tempId = 'tmp' + Math.random();
    setChats((cs) => cs.map((c) => (c.id === chatId ? { ...c, messages: [...c.messages, { id: tempId, from: 'me', text }] } : c)));
    await supabase.from('messages').insert({ chat_id: chatId, body: text });
    await loadChats();
  };

  const report: Store['report'] = async (plateId, userId, reason) => {
    const pl = plates.find((x) => x.id === plateId);
    const note = pl ? `لوحة ${pl.digits} ${pl.letters} - ${pl.city} - ${pl.price} ر.س` : null;
    const { error } = await supabase.from('reports').insert({ plate_id: plateId, reported_user_id: userId, reason, note });
    return !error;
  };

  const blockUser = async (userId: string) => {
    setBlocked((b) => (b.includes(userId) ? b : [...b, userId]));
    await supabase.from('blocks').insert({ blocked_id: userId });
  };

  const deleteAccount = async () => {
    const { error } = await supabase.rpc('delete_my_account');
    if (error) return false;
    await supabase.auth.signOut();
    setPlates([]); setChats([]); setFavorites([]); setBlocked([]);
    return true;
  };

  // يحفظ الرقم بصيغة دولية 9665xxxxxxxx، أو يمسحه إذا كان فاضي
  const saveWhatsapp = async (local05: string) => {
    if (!user) return false;
    const clean = local05.replace(/\D/g, '');
    const intl = clean === '' ? null : /^05\d{8}$/.test(clean) ? '966' + clean.slice(1) : 'invalid';
    if (intl === 'invalid') return false;
    const { error } = await supabase.from('profiles').upsert({ id: user.id, name: user.name, whatsapp: intl });
    if (error) return false;
    setMyWhatsapp(intl ?? '');
    return true;
  };

  // تسجيل التواصل: دليل أن الاتفاق بدأ من التطبيق
  const logLead = async (plateId: string, sellerId: string, channel: 'whatsapp' | 'chat') => {
    const pl = plates.find((x) => x.id === plateId);
    const plate_note = pl ? `لوحة ${pl.digits} ${pl.letters} - ${pl.city} - ${pl.price} ر.س` : null;
    await supabase.from('leads').insert({ plate_id: plateId, seller_id: sellerId, channel, plate_note });
  };

  const logout = () => { supabase.auth.signOut(); setPlates([]); setChats([]); setFavorites([]); setLoadingPlates(true); };

  const visibleChats = chats.filter((c) => !blocked.includes(c.otherId));

  if (!ready || !authReady) return null;

  return (
    <Ctx.Provider
      value={{ plates: viewPlates, loadingPlates, favorites, chats: visibleChats, toggleFavorite, addPlate, removePlate, openChat, sendMessage, getSeller, user, logout, report, blockUser, deleteAccount, refreshPlates: loadPlates, myWhatsapp, saveWhatsapp, logLead, isAdmin, pendingReports, refreshReports }}
    >
      {children}
    </Ctx.Provider>
  );
}
