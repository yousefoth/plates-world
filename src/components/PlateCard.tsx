import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PlateView from './PlateView';
import { colors, radius } from '../theme';
import { Plate, formatPrice } from '../data';
import { useStore } from '../store';

export default function PlateCard({ plate, onPress }: { plate: Plate; onPress: () => void }) {
  const { favorites, toggleFavorite } = useStore();
  const fav = favorites.includes(plate.id);
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <PlateView digits={plate.digits} letters={plate.letters} type={plate.type} />
      <View style={styles.info}>
        <View>
          <Text style={styles.price}>{formatPrice(plate.price)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <Ionicons name="location-outline" size={14} color={colors.muted} />
            <Text style={styles.city}>{plate.city}</Text>
          </View>
        </View>
        <Pressable onPress={() => toggleFavorite(plate.id)} hitSlop={10}>
          <Ionicons name={fav ? 'heart' : 'heart-outline'} size={26} color={fav ? colors.gold : colors.muted} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.m, padding: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  info: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  price: { color: colors.gold, fontSize: 18, fontWeight: '800' },
  city: { color: colors.muted, fontSize: 13 },
});
