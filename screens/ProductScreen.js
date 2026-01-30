import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function ProductScreen({ route, navigation }) {
  const { product } = route.params;
  const [isFavorite, setIsFavorite] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Use product features if available, otherwise use defaults
  const features = product.features || [
    'Premium quality materials',
    'Leak-proof design',
    'Easy to clean',
    'BPA-free construction',
  ];

  const handleSearchOnline = () => {
    const searchQuery = encodeURIComponent(`${product.brand} ${product.name} water bottle`);
    Linking.openURL(`https://www.google.com/search?q=${searchQuery}`);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => setIsFavorite(!isFavorite)}
          >
            <Text style={[styles.favoriteIcon, isFavorite && styles.favoriteActive]}>
              {isFavorite ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Product Image */}
          <Animated.View
            style={[
              styles.imageContainer,
              { opacity: fadeAnim },
            ]}
          >
            <View style={styles.imageBg} />
            <Image source={{ uri: product.image }} style={styles.image} />
            {product.rating && (
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>★ {product.rating}</Text>
              </View>
            )}
          </Animated.View>

          {/* Product Info */}
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.titleRow}>
              <View style={styles.titleSection}>
                <Text style={styles.brand}>{product.brand || product.categoryName}</Text>
                <Text style={styles.name}>{product.name}</Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={styles.currency}>$</Text>
                <Text style={styles.price}>{product.price?.toFixed(2)}</Text>
              </View>
            </View>

            {/* Capacity */}
            {product.capacity && (
              <View style={styles.capacityBadge}>
                <Text style={styles.capacityText}>{product.capacity}</Text>
              </View>
            )}

            {/* Description */}
            {product.description && (
              <Text style={styles.description}>{product.description}</Text>
            )}

            {/* Specs */}
            <View style={styles.specsRow}>
              {product.capacity && (
                <View style={styles.specItem}>
                  <Text style={styles.specIcon}>📏</Text>
                  <Text style={styles.specLabel}>Size</Text>
                  <Text style={styles.specValue}>{product.capacity}</Text>
                </View>
              )}
              {product.rating && (
                <View style={styles.specItem}>
                  <Text style={styles.specIcon}>⭐</Text>
                  <Text style={styles.specLabel}>Rating</Text>
                  <Text style={styles.specValue}>{product.rating}/5</Text>
                </View>
              )}
              {product.brand && (
                <View style={styles.specItem}>
                  <Text style={styles.specIcon}>🏷️</Text>
                  <Text style={styles.specLabel}>Brand</Text>
                  <Text style={styles.specValue}>{product.brand}</Text>
                </View>
              )}
            </View>

            {/* Features */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>FEATURES</Text>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Text style={styles.featureIcon}>◈</Text>
                  <Text style={styles.featureText}>
                    {typeof feature === 'string' ? feature : feature.text}
                  </Text>
                </View>
              ))}
            </View>

            {/* Category Info */}
            {product.categoryName && (
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryLabel}>Category</Text>
                <TouchableOpacity
                  style={styles.categoryButton}
                  onPress={() => navigation.navigate('CategoryDetail', {
                    category: { id: product.categoryId, name: product.categoryName }
                  })}
                >
                  <Text style={styles.categoryButtonText}>{product.categoryName}</Text>
                  <Text style={styles.categoryArrow}>→</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Web Source */}
            {product.source && (
              <View style={styles.sourceInfo}>
                <Text style={styles.sourceLabel}>Found on</Text>
                <Text style={styles.sourceValue}>{product.source}</Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearchOnline}
          >
            <Text style={styles.searchButtonText}>🔍 SEARCH ONLINE</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(20, 20, 26, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(20, 20, 26, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: 22,
    color: '#666',
  },
  favoriteActive: {
    color: '#C9A962',
  },
  imageContainer: {
    height: 350,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imageBg: {
    position: 'absolute',
    width: width * 0.65,
    height: width * 0.65,
    borderRadius: width * 0.325,
    backgroundColor: '#1A1A20',
  },
  image: {
    width: '55%',
    height: '65%',
    resizeMode: 'contain',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 20,
    backgroundColor: '#C9A962',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A0A0F',
  },
  content: {
    padding: 24,
    backgroundColor: '#0A0A0F',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleSection: {
    flex: 1,
    marginRight: 16,
  },
  brand: {
    fontSize: 11,
    color: '#C9A962',
    letterSpacing: 2,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currency: {
    fontSize: 14,
    color: '#C9A962',
    marginTop: 4,
  },
  price: {
    fontSize: 26,
    fontWeight: '300',
    color: '#FFFFFF',
  },
  capacityBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#14141A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  capacityText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    color: '#888',
    lineHeight: 22,
    marginBottom: 24,
  },
  specsRow: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  specItem: {
    flex: 1,
    alignItems: 'center',
  },
  specIcon: {
    fontSize: 20,
    marginBottom: 8,
  },
  specLabel: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  specValue: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 14,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 12,
    color: '#C9A962',
    marginRight: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#AAA',
    flex: 1,
  },
  categoryInfo: {
    marginBottom: 20,
  },
  categoryLabel: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 10,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#14141A',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  categoryArrow: {
    fontSize: 18,
    color: '#C9A962',
  },
  sourceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#14141A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  sourceLabel: {
    fontSize: 12,
    color: '#666',
  },
  sourceValue: {
    fontSize: 14,
    color: '#C9A962',
    fontWeight: '500',
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
    backgroundColor: '#0A0A0F',
    borderTopWidth: 1,
    borderTopColor: '#1A1A1F',
  },
  searchButton: {
    backgroundColor: '#1E90FF',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  searchButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
});
