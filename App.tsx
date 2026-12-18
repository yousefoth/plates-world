import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Tajawal_800ExtraBold } from '@expo-google-fonts/tajawal';
import { Barlow_700Bold } from '@expo-google-fonts/barlow';
import { Roboto_700Bold } from '@expo-google-fonts/roboto';
import { IBMPlexSansArabic_700Bold } from '@expo-google-fonts/ibm-plex-sans-arabic';
import { StoreProvider, useStore } from './src/store';
import LoginScreen from './src/screens/LoginScreen';
import { colors } from './src/theme';
import { Nav, Route, TabName } from './src/nav';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import DetailsScreen from './src/screens/DetailsScreen';
import AddScreen from './src/screens/AddScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import { ChatsScreen, ChatThread } from './src/screens/ChatsScreen';
import LegalScreen from './src/screens/LegalScreen';
import AdminScreen from './src/screens/AdminScreen';
import { SaleScreen, CommissionsScreen } from './src/screens/SaleScreens';
import { ProfileScreen, MyAdsScreen } from './src/screens/ProfileScreen';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'ar';
  document.title = 'عالم اللوحات';
}

const TABS: { key: TabName; label: string; icon: keyof typeof Ionicons.glyphMap; iconOff: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'الرئيسية', icon: 'home', iconOff: 'home-outline' },
  { key: 'search', label: 'البحث', icon: 'search', iconOff: 'search-outline' },
  { key: 'add', label: 'إضافة', icon: 'add-circle', iconOff: 'add-circle-outline' },
  { key: 'favorites', label: 'المفضلة', icon: 'heart', iconOff: 'heart-outline' },
  { key: 'chats', label: 'المحادثات', icon: 'chatbubbles', iconOff: 'chatbubbles-outline' },
  { key: 'profile', label: 'حسابي', icon: 'person', iconOff: 'person-outline' },
];

function Main() {
  const { user } = useStore();
  const [tab, setTab] = useState<TabName>('home');
  const [stack, setStack] = useState<Route[]>([]);

  const nav: Nav = {
    tab: (t) => { setStack([]); setTab(t); },
    push: (name, params) => setStack((s) => [...s, { name, params }]),
    back: () => setStack((s) => s.slice(0, -1)),
  };

  const top = stack[stack.length - 1];
  let screen: React.ReactNode;
  if (top?.name === 'details') screen = <DetailsScreen key={top.params.id} nav={nav} id={top.params.id} />;
  else if (top?.name === 'chat') screen = <ChatThread nav={nav} id={top.params.id} />;
  else if (top?.name === 'sale') screen = <SaleScreen nav={nav} id={top.params.id} />;
  else if (top?.name === 'commissions') screen = <CommissionsScreen nav={nav} />;
  else if (top?.name === 'admin') screen = <AdminScreen nav={nav} />;
  else if (top?.name === 'legal') screen = <LegalScreen nav={nav} kind={top.params.kind} />;
  else if (top?.name === 'myads') screen = <MyAdsScreen nav={nav} />;
  else {
    screen = {
      home: <HomeScreen nav={nav} />,
      search: <SearchScreen nav={nav} />,
      add: <AddScreen nav={nav} />,
      favorites: <FavoritesScreen nav={nav} />,
      chats: <ChatsScreen nav={nav} />,
      profile: <ProfileScreen nav={nav} />,
    }[tab];
  }

  return (
      <View style={styles.outer}>
        <View style={styles.phone}>
          <StatusBar style="light" />
          <View style={{ flex: 1 }}>{user ? screen : <LoginScreen />}</View>
          {user && !top && (
            <View style={styles.tabs}>
              {TABS.map((t) => (
                <Pressable key={t.key} onPress={() => nav.tab(t.key)} style={styles.tab}>
                  <View style={{ height: 30, justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name={tab === t.key ? t.icon : t.iconOff} size={t.key === 'add' ? 30 : 24} color={tab === t.key ? colors.gold : colors.muted} />
                  </View>
                  <Text style={{ fontSize: 11, marginTop: 2, color: tab === t.key ? colors.gold : colors.muted, fontWeight: '700' }}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Tajawal_800ExtraBold, Barlow_700Bold, Roboto_700Bold, IBMPlexSansArabic_700Bold });
  if (!fontsLoaded) return null;
  return (
    <StoreProvider>
      <Main />
    </StoreProvider>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: Platform.OS === 'web' ? '#000' : colors.bg, alignItems: 'center', direction: 'rtl' },
  phone: { flex: 1, width: '100%', maxWidth: 440, backgroundColor: colors.bg, paddingTop: Platform.OS === 'web' ? 0 : 44 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card, paddingBottom: 6 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8 },
});
