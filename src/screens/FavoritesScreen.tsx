import React from 'react';
import { ScrollView, View } from 'react-native';
import { useStore } from '../store';
import PlateCard from '../components/PlateCard';
import { Empty, Header } from '../components/ui';
import { Nav } from '../nav';

export default function FavoritesScreen({ nav }: { nav: Nav }) {
  const { plates, favorites } = useStore();
  const list = plates.filter((p) => favorites.includes(p.id));
  return (
    <View style={{ flex: 1 }}>
      <Header title="المفضلة" />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {list.length === 0 ? <Empty icon="heart-outline" text="ما أضفت أي لوحة للمفضلة" /> :
          list.map((p) => <PlateCard key={p.id} plate={p} onPress={() => nav.push('details', { id: p.id })} />)}
      </ScrollView>
    </View>
  );
}
