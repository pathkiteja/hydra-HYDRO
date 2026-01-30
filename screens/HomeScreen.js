import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCategories, getFeaturedBottles, getStats } from '../services/api';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [featuredBottles, setFeaturedBottles] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [categoriesRes, featuredRes, statsRes] = await Promise.all([
        getCategories(),
        getFeaturedBottles(),
        getStats(),
      ]);

      setCategories(categoriesRes.data || []);
      setFeaturedBottles(featuredRes.data || []);
      setStats(statsRes.data || null);

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => navigation.navigate('CategoryDetail', { category: item })}
      activeOpacity={0.9}
    >
      <View style={styles.categoryIconContainer}>
        <Text style={styles.categoryIcon}>{item.icon}</Text>
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderFeaturedItem = ({ item, index }) => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [
          {
            scale: scrollY.interpolate({
              inputRange: [-1, 0, 200 * index, 200 * (index + 2)],
              outputRange: [1, 1, 1, 0.95],
              extrapolate: 'clamp',
            }),
          },
        ],
      }}
    >
      <TouchableOpacity
        style={styles.featuredCard}
        onPress={() => navigation.navigate('Product', { product: item })}
        activeOpacity={0.9}
      >
        <View style={styles.featuredImageContainer}>
          <Image source={{ uri: item.image }} style={styles.featuredImage} />
        </View>
        <View style={styles.featuredContent}>
          <Text style={styles.featuredBrand}>{item.brand}</Text>
          <Text style={styles.featuredName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.featuredFooter}>
            <Text style={styles.featuredPrice}>${item.price?.toFixed(2)}</Text>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>★ {item.rating}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <View style={styles.loadingLogo}>
            <View style={styles.miniDroplet} />
          </View>
          <Text style={styles.loadingTitle}>HYDRO</Text>
          <ActivityIndicator size="large" color="#1E90FF" style={{ marginTop: 20 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoSection}>
            <View style={styles.miniDroplet} />
            <Text style={styles.title}>HYDRO</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Search')}
            >
              <Text style={styles.iconText}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.iconText}>⚙</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tagline */}
        <View style={styles.taglineContainer}>
          <View style={styles.goldLine} />
          <Text style={styles.tagline}>WATER BOTTLE SHOWCASE</Text>
          <View style={styles.goldLine} />
        </View>

        {/* Stats Banner */}
        {stats && (
          <View style={styles.statsBanner}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.totalCategories}</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.totalBottles}+</Text>
              <Text style={styles.statLabel}>Bottles</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.totalBrands}+</Text>
              <Text style={styles.statLabel}>Brands</Text>
            </View>
          </View>
        )}

        {/* Categories Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>CATEGORIES</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={categories.slice(0, 10)}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Featured Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>FEATURED BOTTLES</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.seeAllText}>Explore →</Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={featuredBottles}
          renderItem={renderFeaturedItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          scrollEnabled={false}
          contentContainerStyle={styles.featuredList}
        />

        {/* CTA Banner */}
        <View style={styles.ctaBanner}>
          <Text style={styles.ctaIcon}>💧</Text>
          <Text style={styles.ctaTitle}>Discover Your Perfect Bottle</Text>
          <Text style={styles.ctaText}>
            Browse {stats?.totalBottles || 300}+ bottles across {stats?.totalCategories || 27} categories
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => navigation.navigate('Search')}
          >
            <Text style={styles.ctaButtonText}>SEARCH NOW</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navActive]}>⌂</Text>
          <View style={styles.navIndicator} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Categories')}
        >
          <Text style={styles.navIcon}>☰</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.hydrationNavButton}
          onPress={() => navigation.navigate('Hydration')}
        >
          <Text style={styles.hydrationNavIcon}>💧</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Favorites')}
        >
          <Text style={styles.navIcon}>♡</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Family')}
        >
          <Text style={styles.navIcon}>👨‍👩‍👧</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingLogo: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: '200',
    color: '#FFFFFF',
    letterSpacing: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniDroplet: {
    width: 14,
    height: 18,
    backgroundColor: '#1E90FF',
    borderRadius: 9,
    borderTopLeftRadius: 2,
    transform: [{ rotate: '45deg' }],
    marginRight: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '200',
    color: '#FFFFFF',
    letterSpacing: 8,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  iconText: {
    fontSize: 18,
  },
  taglineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  goldLine: {
    width: 40,
    height: 1,
    backgroundColor: '#C9A962',
  },
  tagline: {
    fontSize: 10,
    color: '#C9A962',
    letterSpacing: 3,
    marginHorizontal: 15,
  },
  statsBanner: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#1F1F25',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 2,
  },
  seeAllText: {
    fontSize: 12,
    color: '#C9A962',
  },
  categoriesList: {
    paddingLeft: 20,
    paddingRight: 10,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  categoryIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  categoryIcon: {
    fontSize: 26,
  },
  categoryName: {
    fontSize: 11,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  featuredList: {
    paddingHorizontal: 16,
  },
  featuredCard: {
    width: CARD_WIDTH,
    margin: 8,
    backgroundColor: '#14141A',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  featuredImageContainer: {
    height: 140,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredImage: {
    width: '70%',
    height: '70%',
    resizeMode: 'contain',
  },
  featuredContent: {
    padding: 12,
  },
  featuredBrand: {
    fontSize: 9,
    color: '#C9A962',
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  featuredName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  ratingBadge: {
    backgroundColor: '#1A1A20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    color: '#C9A962',
  },
  ctaBanner: {
    margin: 20,
    backgroundColor: '#14141A',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  ctaIcon: {
    fontSize: 40,
    marginBottom: 16,
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  ctaText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 20,
  },
  ctaButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 12,
  },
  ctaButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#0A0A0F',
    paddingVertical: 15,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#1A1A1F',
  },
  navItem: {
    alignItems: 'center',
    width: 50,
  },
  navIcon: {
    fontSize: 22,
    color: '#555',
  },
  navActive: {
    color: '#FFFFFF',
  },
  navIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C9A962',
    marginTop: 6,
  },
  hydrationNavButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1E90FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -30,
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  hydrationNavIcon: {
    fontSize: 26,
  },
});
