import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const favoriteItems = [
  {
    id: '2',
    name: 'Crystal Luxe',
    price: 129.99,
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
    material: 'Crystal Glass',
  },
  {
    id: '4',
    name: 'Midnight Gold',
    price: 149.99,
    image: 'https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=400',
    material: 'Premium Alloy',
  },
];

export default function FavoritesScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const renderItem = ({ item, index }) => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [
          {
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [50 * (index + 1), 0],
            }),
          },
        ],
      }}
    >
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Product', { product: item })}
        activeOpacity={0.9}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.image} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.material}>{item.material}</Text>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.currency}>$</Text>
            <Text style={styles.price}>{item.price.toFixed(2)}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.removeButton}>
          <Text style={styles.removeIcon}>♥</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Favorites</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.subtitleContainer}>
        <View style={styles.goldAccent} />
        <Text style={styles.subtitle}>{favoriteItems.length} Items Saved</Text>
        <View style={styles.goldAccent} />
      </View>

      {favoriteItems.length > 0 ? (
        <FlatList
          data={favoriteItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>♡</Text>
          <Text style={styles.emptyTitle}>No Favorites Yet</Text>
          <Text style={styles.emptyText}>
            Start adding items to your wishlist
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.shopButtonText}>EXPLORE COLLECTION</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  title: {
    fontSize: 18,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  placeholder: {
    width: 44,
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  goldAccent: {
    width: 30,
    height: 1,
    backgroundColor: '#C9A962',
  },
  subtitle: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 2,
    marginHorizontal: 15,
    textTransform: 'uppercase',
  },
  list: {
    padding: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  imageContainer: {
    width: 120,
    height: 120,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '80%',
    height: '80%',
    resizeMode: 'contain',
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  material: {
    fontSize: 9,
    color: '#C9A962',
    letterSpacing: 2,
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currency: {
    fontSize: 12,
    color: '#C9A962',
    marginTop: 2,
  },
  price: {
    fontSize: 18,
    fontWeight: '300',
    color: '#FFFFFF',
  },
  removeButton: {
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeIcon: {
    fontSize: 20,
    color: '#C9A962',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    color: '#333',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 30,
  },
  shopButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
  },
  shopButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
});
