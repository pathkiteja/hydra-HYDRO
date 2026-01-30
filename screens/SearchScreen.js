import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Animated,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { search, searchWeb } from '../services/api';

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [webResults, setWebResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState('local');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const inputRef = useRef(null);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Focus input on mount
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  const handleSearch = async () => {
    if (query.trim().length < 2) return;

    Keyboard.dismiss();
    setLoading(true);
    setSearched(true);

    try {
      // Search local database
      const localResponse = await search(query);
      setResults(localResponse.data || []);

      // Search web
      const webResponse = await searchWeb(query);
      setWebResults(webResponse.webResults?.data || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setWebResults([]);
    } finally {
      setLoading(false);
    }
  };

  const renderBottleItem = ({ item }) => (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => navigation.navigate('Product', { product: item })}
      activeOpacity={0.9}
    >
      <View style={styles.resultImageContainer}>
        <Image source={{ uri: item.image }} style={styles.resultImage} />
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultCategory}>{item.categoryName || item.brand}</Text>
        <Text style={styles.resultName} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.resultMeta}>
          <Text style={styles.resultPrice}>${item.price?.toFixed(2)}</Text>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>★ {item.rating}</Text>
          </View>
        </View>
        {item.source && (
          <Text style={styles.sourceText}>via {item.source}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      {searched ? (
        <>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>No Results Found</Text>
          <Text style={styles.emptyText}>
            Try searching with different keywords
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.emptyIcon}>💧</Text>
          <Text style={styles.emptyTitle}>Search Water Bottles</Text>
          <Text style={styles.emptyText}>
            Find bottles by name, brand, or category
          </Text>
          <View style={styles.suggestions}>
            <Text style={styles.suggestionsTitle}>Popular Searches</Text>
            {['Hydro Flask', 'Insulated', 'Glass bottle', 'Smart bottle'].map(
              (term) => (
                <TouchableOpacity
                  key={term}
                  style={styles.suggestionChip}
                  onPress={() => {
                    setQuery(term);
                    setTimeout(handleSearch, 100);
                  }}
                >
                  <Text style={styles.suggestionText}>{term}</Text>
                </TouchableOpacity>
              )
            )}
          </View>
        </>
      )}
    </View>
  );

  const currentResults = activeTab === 'local' ? results : webResults;

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              ref={inputRef}
              style={styles.searchInput}
              placeholder="Search bottles..."
              placeholderTextColor="#666"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Text style={styles.clearIcon}>×</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Go</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        {searched && (
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'local' && styles.tabActive]}
              onPress={() => setActiveTab('local')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'local' && styles.tabTextActive,
                ]}
              >
                In Catalog ({results.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'web' && styles.tabActive]}
              onPress={() => setActiveTab('web')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'web' && styles.tabTextActive,
                ]}
              >
                Web Results ({webResults.length})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Results */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1E90FF" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : (
          <FlatList
            data={currentResults}
            renderItem={renderBottleItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.resultsList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmptyState}
          />
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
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
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  clearIcon: {
    fontSize: 24,
    color: '#666',
    paddingLeft: 10,
  },
  searchButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 18,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#14141A',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  tabActive: {
    backgroundColor: '#1E90FF20',
    borderColor: '#1E90FF',
  },
  tabText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#1E90FF',
  },
  resultsList: {
    padding: 16,
    paddingBottom: 100,
  },
  resultCard: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  resultImageContainer: {
    width: 100,
    height: 100,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultImage: {
    width: '80%',
    height: '80%',
    resizeMode: 'contain',
  },
  resultContent: {
    flex: 1,
    padding: 14,
    justifyContent: 'center',
  },
  resultCategory: {
    fontSize: 10,
    color: '#C9A962',
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  resultName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultPrice: {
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
    fontSize: 12,
    color: '#C9A962',
  },
  sourceText: {
    fontSize: 11,
    color: '#666',
    marginTop: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  suggestions: {
    marginTop: 30,
    alignItems: 'center',
  },
  suggestionsTitle: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  suggestionChip: {
    backgroundColor: '#14141A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  suggestionText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
});
