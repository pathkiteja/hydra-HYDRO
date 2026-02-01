import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// Demo data for food categories
const foodCategories = [
  { id: '1', name: 'Fruits', icon: '🍎', color: '#FF6B6B' },
  { id: '2', name: 'Vegetables', icon: '🥬', color: '#4CAF50' },
  { id: '3', name: 'Proteins', icon: '🍗', color: '#FF9800' },
  { id: '4', name: 'Dairy', icon: '🥛', color: '#E3F2FD' },
  { id: '5', name: 'Grains', icon: '🌾', color: '#FFC107' },
  { id: '6', name: 'Beverages', icon: '🧃', color: '#9C27B0' },
];

// Demo recent meals
const recentMeals = [
  { id: '1', name: 'Breakfast', icon: '🍳', calories: 450, time: '08:30 AM', items: ['Eggs', 'Toast', 'Orange Juice'] },
  { id: '2', name: 'Lunch', icon: '🥗', calories: 680, time: '01:00 PM', items: ['Salad', 'Grilled Chicken', 'Rice'] },
  { id: '3', name: 'Snack', icon: '🍌', calories: 120, time: '04:30 PM', items: ['Banana', 'Almonds'] },
];

const VEG_MODE_KEY = '@hydro_veg_mode';

export default function HomeScreen({ navigation }) {
  const [userName, setUserName] = useState('User');
  const [todayCalories, setTodayCalories] = useState(1250);
  const [todayWater, setTodayWater] = useState(1500);
  const [calorieGoal, setCalorieGoal] = useState(2000);
  const [waterGoal, setWaterGoal] = useState(3000);
  const [isVegMode, setIsVegMode] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadUserData();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Reload veg mode when screen gains focus (in case user changed it elsewhere)
  useFocusEffect(
    useCallback(() => {
      const loadVegMode = async () => {
        try {
          const vegMode = await AsyncStorage.getItem(VEG_MODE_KEY);
          if (vegMode !== null) {
            setIsVegMode(vegMode === 'true');
          }
        } catch (e) {
          console.log('Error loading veg mode:', e);
        }
      };
      loadVegMode();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const name = await AsyncStorage.getItem('user_name');
      const intake = await AsyncStorage.getItem('hydration_intake');
      const goal = await AsyncStorage.getItem('hydration_goal');
      const vegMode = await AsyncStorage.getItem(VEG_MODE_KEY);

      if (name) setUserName(name);
      if (intake) setTodayWater(parseInt(intake));
      if (goal) setWaterGoal(parseInt(goal));
      if (vegMode !== null) setIsVegMode(vegMode === 'true');
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const toggleVegMode = async () => {
    const newMode = !isVegMode;
    setIsVegMode(newMode);
    try {
      await AsyncStorage.setItem(VEG_MODE_KEY, newMode.toString());
    } catch (error) {
      console.error('Error saving veg mode:', error);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const caloriePercentage = Math.min((todayCalories / calorieGoal) * 100, 100);
  const waterPercentage = Math.min((todayWater / waterGoal) * 100, 100);

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => navigation.navigate('Categories', { selectedCategory: item })}
      activeOpacity={0.8}
    >
      <View style={[styles.categoryIconBg, { backgroundColor: item.color + '20' }]}>
        <Text style={styles.categoryIcon}>{item.icon}</Text>
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderMealItem = ({ item }) => (
    <TouchableOpacity style={styles.mealCard} activeOpacity={0.9}>
      <View style={styles.mealLeft}>
        <View style={styles.mealIconContainer}>
          <Text style={styles.mealIcon}>{item.icon}</Text>
        </View>
        <View style={styles.mealInfo}>
          <Text style={styles.mealName}>{item.name}</Text>
          <Text style={styles.mealItems}>{item.items.join(', ')}</Text>
        </View>
      </View>
      <View style={styles.mealRight}>
        <Text style={styles.mealCalories}>{item.calories}</Text>
        <Text style={styles.mealCaloriesLabel}>kcal</Text>
        <Text style={styles.mealTime}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { transform: [{ translateY: slideAnim }] }]}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{userName} 👋</Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={[styles.vegToggle, isVegMode && styles.vegToggleActive]}
              onPress={toggleVegMode}
            >
              <Text style={styles.vegIcon}>{isVegMode ? '🌿' : '🍗'}</Text>
              <Text style={[styles.vegText, isVegMode && styles.vegTextActive]}>
                {isVegMode ? 'VEG' : 'NON-VEG'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.profileIcon}>👤</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Daily Summary Cards */}
        <View style={styles.summarySection}>
          {/* Calories Card */}
          <TouchableOpacity
            style={styles.summaryCard}
            onPress={() => navigation.navigate('Categories')}
            activeOpacity={0.9}
          >
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryIcon}>🔥</Text>
              <Text style={styles.summaryTitle}>Calories</Text>
            </View>
            <View style={styles.summaryProgress}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, styles.caloriesFill, { width: `${caloriePercentage}%` }]} />
              </View>
            </View>
            <View style={styles.summaryStats}>
              <Text style={styles.summaryValue}>{todayCalories}</Text>
              <Text style={styles.summaryGoal}>/ {calorieGoal} kcal</Text>
            </View>
            <Text style={styles.summaryRemaining}>
              {calorieGoal - todayCalories > 0
                ? `${calorieGoal - todayCalories} kcal remaining`
                : '✓ Goal reached!'}
            </Text>
          </TouchableOpacity>

          {/* Water Card */}
          <TouchableOpacity
            style={styles.summaryCard}
            onPress={() => navigation.navigate('Hydration')}
            activeOpacity={0.9}
          >
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryIcon}>💧</Text>
              <Text style={styles.summaryTitle}>Hydration</Text>
            </View>
            <View style={styles.summaryProgress}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, styles.waterFill, { width: `${waterPercentage}%` }]} />
              </View>
            </View>
            <View style={styles.summaryStats}>
              <Text style={styles.summaryValue}>{(todayWater / 1000).toFixed(1)}L</Text>
              <Text style={styles.summaryGoal}>/ {(waterGoal / 1000).toFixed(1)}L</Text>
            </View>
            <Text style={styles.summaryRemaining}>
              {waterGoal - todayWater > 0
                ? `${waterGoal - todayWater}ml remaining`
                : '✓ Goal reached!'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Categories')}
          >
            <View style={styles.quickActionIcon}>
              <Text style={styles.quickActionEmoji}>➕</Text>
            </View>
            <Text style={styles.quickActionText}>Log Food</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Hydration')}
          >
            <View style={[styles.quickActionIcon, styles.waterActionIcon]}>
              <Text style={styles.quickActionEmoji}>💧</Text>
            </View>
            <Text style={styles.quickActionText}>Log Water</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Favorites')}
          >
            <View style={[styles.quickActionIcon, styles.analyticsActionIcon]}>
              <Text style={styles.quickActionEmoji}>📊</Text>
            </View>
            <Text style={styles.quickActionText}>Analytics</Text>
          </TouchableOpacity>
        </View>

        {/* Food Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>FOOD CATEGORIES</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={foodCategories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Recent Meals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TODAY'S MEALS</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text style={styles.seeAllText}>Add Meal →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={recentMeals}
            renderItem={renderMealItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.mealsList}
          />
        </View>

        {/* Nutrition Tips */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Text style={styles.tipsIcon}>💡</Text>
            <Text style={styles.tipsTitle}>Daily Tip</Text>
          </View>
          <Text style={styles.tipsText}>
            Drink a glass of water before each meal to help with digestion and maintain hydration levels throughout the day.
          </Text>
        </View>

        {/* Transform Section */}
        <TouchableOpacity
          style={styles.transformCard}
          onPress={() => navigation.navigate('Transform')}
          activeOpacity={0.9}
        >
          <View style={styles.transformContent}>
            <Text style={styles.transformIcon}>💪</Text>
            <View style={styles.transformText}>
              <Text style={styles.transformTitle}>Body Transform</Text>
              <Text style={styles.transformSubtitle}>Get your dream physique with diet plans</Text>
            </View>
          </View>
          <Text style={styles.transformArrow}>→</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <View style={[styles.navIconContainer, styles.navIconActive]}>
            <Text style={[styles.navIcon, styles.navActive]}>⌂</Text>
          </View>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Home</Text>
          <View style={styles.navIndicator} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Categories')}
        >
          <View style={styles.navIconContainer}>
            <Text style={styles.navIcon}>🍽️</Text>
          </View>
          <Text style={styles.navLabel}>Food</Text>
        </TouchableOpacity>

        <View style={styles.navCenterSpace}>
          <TouchableOpacity
            style={styles.hydrationNavButton}
            onPress={() => navigation.navigate('Hydration')}
          >
            <Text style={styles.hydrationNavIcon}>💧</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Favorites')}
        >
          <View style={styles.navIconContainer}>
            <Text style={styles.navIcon}>📊</Text>
          </View>
          <Text style={styles.navLabel}>Analytics</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Transform')}
        >
          <View style={styles.navIconContainer}>
            <Text style={styles.navIcon}>💪</Text>
          </View>
          <Text style={styles.navLabel}>Transform</Text>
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
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  greeting: {
    fontSize: 14,
    color: '#888',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  vegToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  vegToggleActive: {
    backgroundColor: '#4CAF5015',
    borderColor: '#4CAF5040',
  },
  vegIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  vegText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#888',
  },
  vegTextActive: {
    color: '#4CAF50',
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  profileIcon: {
    fontSize: 22,
  },
  summarySection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  summaryTitle: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  summaryProgress: {
    marginBottom: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#1A1A20',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  caloriesFill: {
    backgroundColor: '#FF6B6B',
  },
  waterFill: {
    backgroundColor: '#1E90FF',
  },
  summaryStats: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  summaryGoal: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  summaryRemaining: {
    fontSize: 11,
    color: '#888',
    marginTop: 6,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF6B6B20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  waterActionIcon: {
    backgroundColor: '#1E90FF20',
  },
  analyticsActionIcon: {
    backgroundColor: '#C9A96220',
  },
  quickActionEmoji: {
    fontSize: 20,
  },
  quickActionText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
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
  categoryIconBg: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  mealsList: {
    paddingHorizontal: 20,
    gap: 10,
  },
  mealCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  mealLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mealIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  mealIcon: {
    fontSize: 24,
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  mealItems: {
    fontSize: 12,
    color: '#888',
  },
  mealRight: {
    alignItems: 'flex-end',
  },
  mealCalories: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  mealCaloriesLabel: {
    fontSize: 10,
    color: '#888',
  },
  mealTime: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  tipsCard: {
    marginHorizontal: 20,
    backgroundColor: '#1E90FF10',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E90FF30',
    marginBottom: 20,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipsIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E90FF',
  },
  tipsText: {
    fontSize: 13,
    color: '#888',
    lineHeight: 20,
  },
  transformCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#C9A96230',
  },
  transformContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transformIcon: {
    fontSize: 32,
    marginRight: 14,
  },
  transformText: {
    flex: 1,
  },
  transformTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  transformSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  transformArrow: {
    fontSize: 20,
    color: '#C9A962',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    backgroundColor: '#0A0A0F',
    paddingTop: 10,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#1A1A20',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  navIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navIconActive: {
    backgroundColor: '#1A1A20',
  },
  navIcon: {
    fontSize: 22,
    color: '#555',
  },
  navActive: {
    color: '#FFFFFF',
  },
  navLabel: {
    fontSize: 10,
    color: '#555',
    marginTop: 4,
    fontWeight: '500',
  },
  navLabelActive: {
    color: '#FFF',
  },
  navIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C9A962',
    marginTop: 4,
  },
  navCenterSpace: {
    alignItems: 'center',
    width: 70,
    marginTop: -30,
  },
  hydrationNavButton: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#1E90FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  hydrationNavIcon: {
    fontSize: 26,
  },
});
