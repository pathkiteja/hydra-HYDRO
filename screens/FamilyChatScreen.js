import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Animated,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAT_KEY = '@hydro_family_chat';

export default function FamilyChatScreen({ route, navigation }) {
  const { familyCode } = route.params || {};
  const [messages, setMessages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const flatListRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadChat();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    // Auto-refresh every 5 seconds to get new updates
    const interval = setInterval(loadChat, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadChat = async () => {
    try {
      const savedChat = await AsyncStorage.getItem(CHAT_KEY);
      if (savedChat) {
        const allMessages = JSON.parse(savedChat);
        // Only show water update messages
        const waterUpdates = allMessages.filter(msg => msg.isWaterUpdate || msg.isSystem);
        setMessages(waterUpdates);
      }
    } catch (error) {
      console.error('Error loading chat:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChat();
    setRefreshing(false);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const parseWaterUpdate = (text) => {
    const lines = text.split('\n');
    const data = {};
    lines.forEach(line => {
      const [key, value] = line.split(' = ');
      if (key && value) {
        data[key.trim()] = value.trim();
      }
    });
    return data;
  };

  const renderMessage = ({ item, index }) => {
    const showDateHeader =
      index === 0 ||
      new Date(messages[index - 1].timestamp).toDateString() !==
        new Date(item.timestamp).toDateString();

    const waterData = parseWaterUpdate(item.text);

    return (
      <>
        {showDateHeader && (
          <View style={styles.dateHeader}>
            <View style={styles.dateLine} />
            <Text style={styles.dateText}>
              {new Date(item.timestamp).toDateString() === new Date().toDateString()
                ? 'Today'
                : new Date(item.timestamp).toLocaleDateString()}
            </Text>
            <View style={styles.dateLine} />
          </View>
        )}

        <View style={styles.waterUpdateCard}>
          <View style={styles.updateHeader}>
            <View style={styles.updateIcon}>
              <Text style={styles.iconText}>💧</Text>
            </View>
            <Text style={styles.updateTime}>{formatTime(item.timestamp)}</Text>
          </View>

          <View style={styles.updateContent}>
            <View style={styles.updateRow}>
              <Text style={styles.updateLabel}>Name</Text>
              <Text style={styles.updateValue}>{waterData['Name'] || 'Unknown'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.updateRow}>
              <Text style={styles.updateLabel}>Water Consumed</Text>
              <Text style={styles.updateValueHighlight}>{waterData['Water Consumed'] || '0 ml'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.updateRow}>
              <Text style={styles.updateLabel}>Time</Text>
              <Text style={styles.updateValue}>{waterData['Time'] || '--:--'}</Text>
            </View>
          </View>
        </View>
      </>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>💧</Text>
      <Text style={styles.emptyTitle}>No Water Updates Yet</Text>
      <Text style={styles.emptyText}>
        When family members drink water, their updates will appear here automatically.
      </Text>
      <TouchableOpacity
        style={styles.goToHydrationButton}
        onPress={() => navigation.navigate('Hydration')}
      >
        <Text style={styles.goToHydrationText}>Log Your Water</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Family Updates</Text>
          <Text style={styles.headerSubtitle}>{familyCode || 'HYDRO-FAMILY'}</Text>
        </View>
        <TouchableOpacity
          style={styles.familyButton}
          onPress={() => navigation.navigate('Family')}
        >
          <Text style={styles.familyIcon}>👥</Text>
        </TouchableOpacity>
      </View>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoIcon}>ℹ️</Text>
        <Text style={styles.infoText}>
          Water updates are sent automatically when you or family members log water
        </Text>
      </View>

      {/* Messages */}
      <Animated.View style={[styles.chatContainer, { opacity: fadeAnim }]}>
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#1E90FF"
              />
            }
            inverted={false}
          />
        )}
      </Animated.View>

      {/* Bottom Button */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.logWaterButton}
          onPress={() => navigation.navigate('Hydration')}
        >
          <Text style={styles.logWaterIcon}>💧</Text>
          <Text style={styles.logWaterText}>Log Water to Share with Family</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1F',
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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    letterSpacing: 1,
  },
  familyButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  familyIcon: {
    fontSize: 20,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E90FF15',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E90FF30',
  },
  infoIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#1E90FF',
    lineHeight: 18,
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 20,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1F1F25',
  },
  dateText: {
    fontSize: 11,
    color: '#666',
    marginHorizontal: 12,
    letterSpacing: 1,
  },
  waterUpdateCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    marginVertical: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  updateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: '#1E90FF10',
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F25',
  },
  updateIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E90FF20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 18,
  },
  updateTime: {
    fontSize: 12,
    color: '#888',
  },
  updateContent: {
    padding: 14,
  },
  updateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  updateLabel: {
    fontSize: 13,
    color: '#888',
  },
  updateValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  updateValueHighlight: {
    fontSize: 16,
    color: '#1E90FF',
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#1F1F25',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  goToHydrationButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 12,
  },
  goToHydrationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomSection: {
    padding: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#1A1A1F',
  },
  logWaterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E90FF',
    borderRadius: 14,
    paddingVertical: 16,
  },
  logWaterIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  logWaterText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
