import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Demo Analytics Data
const weeklyWaterData = [
  { day: 'Mon', amount: 2100, goal: 2500 },
  { day: 'Tue', amount: 2400, goal: 2500 },
  { day: 'Wed', amount: 1800, goal: 2500 },
  { day: 'Thu', amount: 2500, goal: 2500 },
  { day: 'Fri', amount: 2200, goal: 2500 },
  { day: 'Sat', amount: 1900, goal: 2500 },
  { day: 'Sun', amount: 2300, goal: 2500 },
];

const weeklyCalorieData = [
  { day: 'Mon', calories: 1850, goal: 2000 },
  { day: 'Tue', calories: 2100, goal: 2000 },
  { day: 'Wed', calories: 1750, goal: 2000 },
  { day: 'Thu', calories: 1950, goal: 2000 },
  { day: 'Fri', calories: 2200, goal: 2000 },
  { day: 'Sat', calories: 2400, goal: 2000 },
  { day: 'Sun', calories: 1800, goal: 2000 },
];

const macrosData = {
  protein: { current: 85, goal: 120, unit: 'g' },
  carbs: { current: 210, goal: 250, unit: 'g' },
  fat: { current: 55, goal: 65, unit: 'g' },
};

const todayStats = {
  calories: 1450,
  calorieGoal: 2000,
  water: 1800,
  waterGoal: 2500,
  meals: 3,
  steps: 6540,
};

const recentMeals = [
  { id: '1', name: 'Oatmeal with Banana', calories: 320, time: '8:30 AM', type: 'Breakfast' },
  { id: '2', name: 'Grilled Chicken Salad', calories: 450, time: '12:45 PM', type: 'Lunch' },
  { id: '3', name: 'Apple', calories: 95, time: '3:30 PM', type: 'Snack' },
  { id: '4', name: 'Dal Rice', calories: 585, time: '7:00 PM', type: 'Dinner' },
];

export default function FavoritesScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [selectedPeriod, setSelectedPeriod] = useState('Week');

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const totalWeeklyWater = weeklyWaterData.reduce((sum, day) => sum + day.amount, 0);
  const avgWeeklyWater = Math.round(totalWeeklyWater / 7);
  const totalWeeklyCalories = weeklyCalorieData.reduce((sum, day) => sum + day.calories, 0);
  const avgWeeklyCalories = Math.round(totalWeeklyCalories / 7);

  const CircularProgress = ({ percentage, size, strokeWidth, color, children }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progressAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(progressAnim, {
        toValue: percentage,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }, [percentage]);

    return (
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <View style={[styles.circleBackground, { width: size, height: size, borderRadius: size / 2, borderWidth: strokeWidth }]} />
        <View style={[styles.circleProgress, {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: color,
          borderTopColor: 'transparent',
          borderRightColor: percentage > 25 ? color : 'transparent',
          borderBottomColor: percentage > 50 ? color : 'transparent',
          borderLeftColor: percentage > 75 ? color : 'transparent',
          transform: [{ rotate: '-45deg' }],
        }]} />
        <View style={styles.circleContent}>
          {children}
        </View>
      </View>
    );
  };

  const BarChart = ({ data, maxValue, color, valueKey }) => {
    const maxVal = Math.max(...data.map(d => d[valueKey]));
    return (
      <View style={styles.barChartContainer}>
        {data.map((item, index) => {
          const height = (item[valueKey] / maxVal) * 100;
          const isToday = index === new Date().getDay() - 1 || (new Date().getDay() === 0 && index === 6);
          return (
            <View key={index} style={styles.barWrapper}>
              <View style={styles.barBackground}>
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      height: `${height}%`,
                      backgroundColor: isToday ? color : `${color}60`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, isToday && styles.barLabelActive]}>{item.day}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Analytics</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {['Day', 'Week', 'Month'].map((period) => (
            <TouchableOpacity
              key={period}
              style={[styles.periodButton, selectedPeriod === period && styles.periodButtonActive]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[styles.periodText, selectedPeriod === period && styles.periodTextActive]}>
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's Summary Cards */}
        <Text style={styles.sectionTitle}>Today's Progress</Text>
        <View style={styles.summaryCards}>
          {/* Calories Card */}
          <View style={styles.summaryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>🔥</Text>
              <Text style={styles.cardLabel}>Calories</Text>
            </View>
            <CircularProgress
              percentage={(todayStats.calories / todayStats.calorieGoal) * 100}
              size={100}
              strokeWidth={8}
              color="#FF6B6B"
            >
              <Text style={styles.circleValue}>{todayStats.calories}</Text>
              <Text style={styles.circleUnit}>kcal</Text>
            </CircularProgress>
            <View style={styles.cardFooter}>
              <Text style={styles.remainingText}>
                {todayStats.calorieGoal - todayStats.calories} left
              </Text>
            </View>
          </View>

          {/* Water Card */}
          <View style={styles.summaryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>💧</Text>
              <Text style={styles.cardLabel}>Hydration</Text>
            </View>
            <CircularProgress
              percentage={(todayStats.water / todayStats.waterGoal) * 100}
              size={100}
              strokeWidth={8}
              color="#1E90FF"
            >
              <Text style={styles.circleValue}>{(todayStats.water / 1000).toFixed(1)}</Text>
              <Text style={styles.circleUnit}>L</Text>
            </CircularProgress>
            <View style={styles.cardFooter}>
              <Text style={styles.remainingText}>
                {((todayStats.waterGoal - todayStats.water) / 1000).toFixed(1)}L left
              </Text>
            </View>
          </View>
        </View>

        {/* Macros Section */}
        <Text style={styles.sectionTitle}>Macronutrients</Text>
        <View style={styles.macrosCard}>
          {/* Protein */}
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={styles.macroEmoji}>🥩</Text>
              <Text style={styles.macroName}>Protein</Text>
            </View>
            <View style={styles.macroProgress}>
              <View style={styles.macroBarBackground}>
                <View style={[styles.macroBar, {
                  width: `${(macrosData.protein.current / macrosData.protein.goal) * 100}%`,
                  backgroundColor: '#FF6B6B'
                }]} />
              </View>
              <Text style={styles.macroValue}>
                {macrosData.protein.current}/{macrosData.protein.goal}g
              </Text>
            </View>
          </View>

          {/* Carbs */}
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={styles.macroEmoji}>🍞</Text>
              <Text style={styles.macroName}>Carbs</Text>
            </View>
            <View style={styles.macroProgress}>
              <View style={styles.macroBarBackground}>
                <View style={[styles.macroBar, {
                  width: `${(macrosData.carbs.current / macrosData.carbs.goal) * 100}%`,
                  backgroundColor: '#C9A962'
                }]} />
              </View>
              <Text style={styles.macroValue}>
                {macrosData.carbs.current}/{macrosData.carbs.goal}g
              </Text>
            </View>
          </View>

          {/* Fat */}
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={styles.macroEmoji}>🥑</Text>
              <Text style={styles.macroName}>Fat</Text>
            </View>
            <View style={styles.macroProgress}>
              <View style={styles.macroBarBackground}>
                <View style={[styles.macroBar, {
                  width: `${(macrosData.fat.current / macrosData.fat.goal) * 100}%`,
                  backgroundColor: '#4ECDC4'
                }]} />
              </View>
              <Text style={styles.macroValue}>
                {macrosData.fat.current}/{macrosData.fat.goal}g
              </Text>
            </View>
          </View>
        </View>

        {/* Weekly Water Chart */}
        <Text style={styles.sectionTitle}>Weekly Hydration</Text>
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartValue}>{(totalWeeklyWater / 1000).toFixed(1)}L</Text>
              <Text style={styles.chartSubtext}>Total this week</Text>
            </View>
            <View style={styles.chartBadge}>
              <Text style={styles.chartBadgeText}>Avg {(avgWeeklyWater / 1000).toFixed(1)}L/day</Text>
            </View>
          </View>
          <BarChart data={weeklyWaterData} maxValue={3000} color="#1E90FF" valueKey="amount" />
        </View>

        {/* Weekly Calories Chart */}
        <Text style={styles.sectionTitle}>Weekly Calories</Text>
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartValue}>{totalWeeklyCalories.toLocaleString()}</Text>
              <Text style={styles.chartSubtext}>Total calories this week</Text>
            </View>
            <View style={[styles.chartBadge, { backgroundColor: '#FF6B6B20' }]}>
              <Text style={[styles.chartBadgeText, { color: '#FF6B6B' }]}>Avg {avgWeeklyCalories}/day</Text>
            </View>
          </View>
          <BarChart data={weeklyCalorieData} maxValue={3000} color="#FF6B6B" valueKey="calories" />
        </View>

        {/* Stats Grid */}
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🍽️</Text>
            <Text style={styles.statValue}>{todayStats.meals}</Text>
            <Text style={styles.statLabel}>Meals Today</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>👟</Text>
            <Text style={styles.statValue}>{todayStats.steps.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Steps</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🎯</Text>
            <Text style={styles.statValue}>72%</Text>
            <Text style={styles.statLabel}>Goal Progress</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statValue}>5</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Recent Meals */}
        <Text style={styles.sectionTitle}>Today's Meals</Text>
        <View style={styles.mealsCard}>
          {recentMeals.map((meal, index) => (
            <View key={meal.id} style={[styles.mealItem, index !== recentMeals.length - 1 && styles.mealItemBorder]}>
              <View style={styles.mealLeft}>
                <View style={styles.mealTime}>
                  <Text style={styles.mealTimeText}>{meal.time}</Text>
                </View>
                <View style={styles.mealInfo}>
                  <Text style={styles.mealType}>{meal.type}</Text>
                  <Text style={styles.mealName}>{meal.name}</Text>
                </View>
              </View>
              <Text style={styles.mealCalories}>{meal.calories} kcal</Text>
            </View>
          ))}
        </View>

        {/* Insights */}
        <Text style={styles.sectionTitle}>Insights</Text>
        <View style={styles.insightsCard}>
          <View style={styles.insightItem}>
            <Text style={styles.insightEmoji}>💡</Text>
            <Text style={styles.insightText}>
              You're drinking 8% more water compared to last week. Keep it up!
            </Text>
          </View>
          <View style={styles.insightDivider} />
          <View style={styles.insightItem}>
            <Text style={styles.insightEmoji}>📊</Text>
            <Text style={styles.insightText}>
              Your protein intake is below goal. Try adding eggs or chicken to your meals.
            </Text>
          </View>
          <View style={styles.insightDivider} />
          <View style={styles.insightItem}>
            <Text style={styles.insightEmoji}>⭐</Text>
            <Text style={styles.insightText}>
              You've logged meals consistently for 5 days. Great habit!
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Home')}
        >
          <View style={styles.navIconContainer}>
            <Text style={styles.navIcon}>⌂</Text>
          </View>
          <Text style={styles.navLabel}>Home</Text>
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

        <TouchableOpacity style={styles.navItem}>
          <View style={[styles.navIconContainer, styles.navIconActive]}>
            <Text style={[styles.navIcon, styles.navActive]}>📊</Text>
          </View>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Analytics</Text>
          <View style={styles.navIndicator} />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 18,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#1E90FF',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
    marginTop: 8,
  },
  summaryCards: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  cardLabel: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  circleBackground: {
    position: 'absolute',
    borderColor: '#1F1F25',
  },
  circleProgress: {
    position: 'absolute',
  },
  circleContent: {
    alignItems: 'center',
  },
  circleValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  circleUnit: {
    fontSize: 11,
    color: '#888',
    marginTop: -2,
  },
  cardFooter: {
    marginTop: 12,
  },
  remainingText: {
    fontSize: 12,
    color: '#666',
  },
  macrosCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  macroInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 100,
  },
  macroEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  macroName: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  macroProgress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#1F1F25',
    borderRadius: 4,
    marginRight: 12,
    overflow: 'hidden',
  },
  macroBar: {
    height: '100%',
    borderRadius: 4,
  },
  macroValue: {
    fontSize: 12,
    color: '#888',
    width: 70,
    textAlign: 'right',
  },
  chartCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  chartValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chartSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  chartBadge: {
    backgroundColor: '#1E90FF20',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chartBadgeText: {
    fontSize: 11,
    color: '#1E90FF',
    fontWeight: '600',
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: 10,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  barBackground: {
    width: 24,
    height: 100,
    backgroundColor: '#1F1F25',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 12,
  },
  barLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 8,
  },
  barLabelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statBox: {
    width: (width - 52) / 2,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
  },
  mealsCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  mealItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F25',
  },
  mealLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mealTime: {
    backgroundColor: '#1F1F25',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
  },
  mealTimeText: {
    fontSize: 10,
    color: '#888',
    fontWeight: '500',
  },
  mealInfo: {
    flex: 1,
  },
  mealType: {
    fontSize: 10,
    color: '#C9A962',
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 2,
  },
  mealName: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  mealCalories: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  insightsCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightEmoji: {
    fontSize: 18,
    marginRight: 12,
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  insightDivider: {
    height: 1,
    backgroundColor: '#1F1F25',
    marginVertical: 14,
  },
  bottomSpacer: {
    height: 100,
  },
  // Bottom Navigation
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
