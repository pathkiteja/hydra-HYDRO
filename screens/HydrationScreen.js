import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// Calculate smart bottle sizes based on goal
const calculateBottles = (goalMl) => {
  const bottles = [];
  let remaining = goalMl;

  // Prefer larger bottles first, then smaller ones
  const bottleSizes = [1000, 500, 250];

  for (const size of bottleSizes) {
    while (remaining >= size && bottles.length < 8) {
      bottles.push(size);
      remaining -= size;
    }
  }

  // If there's still remaining and we have room, add a small bottle
  if (remaining > 0 && bottles.length < 8) {
    bottles.push(remaining);
  }

  return bottles;
};

// Get bottle height based on capacity
const getBottleHeight = (capacity) => {
  if (capacity >= 1000) return 130;
  if (capacity >= 500) return 100;
  if (capacity >= 250) return 75;
  return 60;
};

// Get bottle width based on capacity
const getBottleWidth = (capacity) => {
  if (capacity >= 1000) return 70;
  if (capacity >= 500) return 58;
  if (capacity >= 250) return 48;
  return 42;
};

export default function HydrationScreen({ navigation }) {
  const [dailyGoal, setDailyGoal] = useState(2500);
  const [currentIntake, setCurrentIntake] = useState(0);
  const [isSetup, setIsSetup] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState('2500');
  const [customGoal, setCustomGoal] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const goal = await AsyncStorage.getItem('hydration_goal');
      const intake = await AsyncStorage.getItem('hydration_intake');
      const date = await AsyncStorage.getItem('hydration_date');
      const today = new Date().toDateString();

      if (goal) {
        const parsedGoal = parseInt(goal);
        if (parsedGoal >= 500 && parsedGoal <= 10000) {
          setDailyGoal(parsedGoal);
          setSelectedGoal(parsedGoal.toString());
          setIsSetup(true);

          if (date === today && intake) {
            const parsedIntake = parseInt(intake) || 0;
            setCurrentIntake(Math.min(parsedIntake, 50000));
          } else {
            setCurrentIntake(0);
            await AsyncStorage.setItem('hydration_date', today);
            await AsyncStorage.setItem('hydration_intake', '0');
          }
        } else {
          await AsyncStorage.removeItem('hydration_goal');
        }
      }
    } catch (e) {
      console.log('Error loading:', e);
    }
  };

  const saveGoal = async (goal) => {
    const g = parseInt(goal) || 2500;
    if (g >= 500 && g <= 10000) {
      setDailyGoal(g);
      setIsSetup(true);
      await AsyncStorage.setItem('hydration_goal', g.toString());
      await AsyncStorage.setItem('hydration_date', new Date().toDateString());
    }
  };

  const addWater = async (ml) => {
    const newIntake = currentIntake + ml;
    setCurrentIntake(newIntake);
    await AsyncStorage.setItem('hydration_intake', newIntake.toString());
  };

  const resetDay = async () => {
    setCurrentIntake(0);
    await AsyncStorage.setItem('hydration_intake', '0');
  };

  const safeGoal = dailyGoal > 0 ? dailyGoal : 2500;
  const percentage = Math.min(Math.round((currentIntake / safeGoal) * 100), 100);
  const bottles = calculateBottles(safeGoal);

  // Calculate fill for each bottle
  const getBottleFill = (bottleIndex) => {
    let consumed = currentIntake;
    for (let i = 0; i < bottleIndex; i++) {
      consumed -= bottles[i];
    }
    if (consumed <= 0) return 0;
    if (consumed >= bottles[bottleIndex]) return 100;
    return (consumed / bottles[bottleIndex]) * 100;
  };

  // Setup Screen
  if (!isSetup) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.setupContainer}>
          <View style={styles.setupHeader}>
            <Text style={styles.setupEmoji}>💧</Text>
            <Text style={styles.setupTitle}>Set Your Daily Goal</Text>
            <Text style={styles.setupSubtitle}>Choose or enter your water intake goal</Text>
          </View>

          <View style={styles.goalGrid}>
            {['1500', '2000', '2500', '3000', '3500', '4000'].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.goalBtn, selectedGoal === g && styles.goalBtnActive]}
                onPress={() => {
                  setSelectedGoal(g);
                  setCustomGoal('');
                }}
              >
                <Text style={[styles.goalBtnText, selectedGoal === g && styles.goalBtnTextActive]}>
                  {(parseInt(g) / 1000).toFixed(1)}L
                </Text>
                <Text style={[styles.goalBtnSub, selectedGoal === g && styles.goalBtnSubActive]}>
                  {g}ml
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.customGoalContainer}>
            <Text style={styles.customLabel}>Or enter custom goal (ml):</Text>
            <TextInput
              style={styles.customInput}
              placeholder="e.g., 2750"
              placeholderTextColor="#555"
              keyboardType="numeric"
              value={customGoal}
              onChangeText={(text) => {
                setCustomGoal(text);
                if (text) setSelectedGoal(text);
              }}
            />
          </View>

          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => saveGoal(customGoal || selectedGoal)}
          >
            <Text style={styles.startBtnText}>Start Tracking</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Render a single sketched bottle
  const renderBottle = (capacity, index) => {
    const fill = getBottleFill(index);
    const isComplete = fill >= 100;
    const bottleHeight = getBottleHeight(capacity);
    const bottleWidth = getBottleWidth(capacity);
    const capWidth = Math.round(bottleWidth * 0.35);
    const neckWidth = Math.round(bottleWidth * 0.4);

    // Calculate measurement marks based on capacity
    const getMeasureMarks = () => {
      if (capacity >= 1000) return ['750', '500', '250'];
      if (capacity >= 500) return ['375', '250', '125'];
      if (capacity >= 250) return ['187', '125', '62'];
      return [];
    };

    return (
      <View key={index} style={[styles.sketchedBottleWrap, { width: bottleWidth + 30 }]}>
        <Text style={styles.bottleCapacity}>
          {capacity >= 1000 ? `${(capacity / 1000).toFixed(1)}L` : `${capacity}ml`}
        </Text>
        <View style={styles.sketchedBottle}>
          {/* Cap */}
          <View style={[styles.capTop, { width: capWidth }]} />
          <View style={[styles.capRing, { width: capWidth + 8 }]} />
          {/* Neck */}
          <View style={[styles.sketchedNeck, { width: neckWidth }]} />
          {/* Body */}
          <View style={[styles.sketchedBody, { width: bottleWidth, height: bottleHeight }]}>
            {/* Water Fill */}
            <View style={[styles.waterContainer, { height: `${fill}%` }]}>
              {fill > 0 && (
                <>
                  <View style={styles.waterSurface}>
                    <View style={styles.wave1} />
                    <View style={styles.wave2} />
                  </View>
                  <View style={styles.waterBody} />
                </>
              )}
            </View>
            {/* Measurement Marks */}
            <View style={styles.measureMarks}>
              {getMeasureMarks().map((mark, i) => (
                <View key={i} style={styles.measureMark}>
                  <View style={styles.measureLine} />
                  <Text style={styles.measureText}>{mark}</Text>
                </View>
              ))}
            </View>
            {/* Sketch Lines */}
            <View style={styles.sketchLines}>
              <View style={styles.sketchLine1} />
              <View style={styles.sketchLine2} />
            </View>
            {/* Completed Badge */}
            {isComplete && (
              <View style={styles.completedBadge}>
                <Text style={styles.completedCheck}>✓</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.bottleLabel}>
          {isComplete ? `${capacity}` : Math.round(fill * capacity / 100)}ml
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hydration</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={resetDay}>
          <Text style={styles.resetIcon}>↺</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Progress Circle */}
        <View style={styles.progressContainer}>
          <View style={styles.progressOuter}>
            <View style={styles.progressCircle}>
              <View style={[styles.progressFill, { height: `${percentage}%` }]} />
              <View style={styles.progressContent}>
                <Text style={styles.progressEmoji}>💧</Text>
                <Text style={styles.progressAmount}>{(currentIntake / 1000).toFixed(1)}L</Text>
                <Text style={styles.progressPercent}>{percentage}%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Goal</Text>
            <Text style={styles.statValue}>{(safeGoal / 1000).toFixed(1)}L</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Remaining</Text>
            <Text style={styles.statValue}>{(Math.max(0, safeGoal - currentIntake) / 1000).toFixed(1)}L</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Bottles</Text>
            <Text style={styles.statValue}>{bottles.length}</Text>
          </View>
        </View>

        {/* Sketched Bottles */}
        <Text style={styles.sectionLabel}>YOUR BOTTLES</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bottlesScroll}
          contentContainerStyle={styles.bottlesContent}
        >
          {bottles.map((capacity, index) => renderBottle(capacity, index))}
        </ScrollView>

        {/* Quick Add */}
        <Text style={styles.sectionLabel}>ADD WATER</Text>
        <View style={styles.quickBtns}>
          {[100, 200, 250, 500].map((ml) => (
            <TouchableOpacity key={ml} style={styles.quickBtn} onPress={() => addWater(ml)}>
              <Text style={styles.quickBtnAmount}>{ml}</Text>
              <Text style={styles.quickBtnUnit}>ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => setIsSetup(false)}
          >
            <Text style={styles.actionIcon}>🎯</Text>
            <Text style={styles.actionText}>Change Goal</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => addWater(1000)}>
            <Text style={styles.actionIcon}>🍶</Text>
            <Text style={styles.actionText}>+1 Liter</Text>
          </TouchableOpacity>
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
          <View style={styles.hydrationNavButton}>
            <Text style={styles.hydrationNavIcon}>💧</Text>
          </View>
          <View style={styles.navActiveIndicator} />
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
  // Setup
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  setupHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  setupEmoji: {
    fontSize: 70,
    marginBottom: 16,
  },
  setupTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  setupSubtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
  },
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 24,
  },
  goalBtn: {
    width: (width - 80) / 3,
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: '#14141A',
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1F1F25',
  },
  goalBtnActive: {
    borderColor: '#1E90FF',
    backgroundColor: '#1E90FF15',
  },
  goalBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
  },
  goalBtnTextActive: {
    color: '#1E90FF',
  },
  goalBtnSub: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  goalBtnSubActive: {
    color: '#1E90FF80',
  },
  customGoalContainer: {
    marginBottom: 24,
  },
  customLabel: {
    fontSize: 13,
    color: '#888',
    marginBottom: 10,
    textAlign: 'center',
  },
  customInput: {
    backgroundColor: '#14141A',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: '#FFF',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: '#1F1F25',
  },
  startBtn: {
    backgroundColor: '#1E90FF',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  startBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFF',
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 22,
    color: '#FFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
  },
  resetBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetIcon: {
    fontSize: 22,
    color: '#FFF',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  // Progress
  progressContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  progressOuter: {
    padding: 6,
    borderRadius: 100,
    backgroundColor: '#14141A',
  },
  progressCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#0A0A0F',
    borderWidth: 4,
    borderColor: '#1E90FF',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1E90FF35',
  },
  progressContent: {
    alignItems: 'center',
  },
  progressEmoji: {
    fontSize: 32,
  },
  progressAmount: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFF',
    marginTop: 2,
  },
  progressPercent: {
    fontSize: 15,
    color: '#1E90FF',
    fontWeight: '600',
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#2A2A35',
    marginHorizontal: 8,
  },
  // Bottles Section
  sectionLabel: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 2,
    marginLeft: 20,
    marginBottom: 12,
    fontWeight: '600',
  },
  bottlesScroll: {
    marginBottom: 20,
  },
  bottlesContent: {
    paddingHorizontal: 16,
  },
  sketchedBottleWrap: {
    alignItems: 'center',
    marginHorizontal: 6,
  },
  bottleCapacity: {
    fontSize: 12,
    color: '#1E90FF',
    fontWeight: '700',
    marginBottom: 6,
  },
  sketchedBottle: {
    alignItems: 'center',
  },
  capTop: {
    height: 8,
    backgroundColor: '#3A3A45',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderColor: '#555',
  },
  capRing: {
    height: 6,
    backgroundColor: '#2A2A35',
    borderWidth: 1.5,
    borderColor: '#555',
  },
  sketchedNeck: {
    height: 10,
    backgroundColor: 'transparent',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: '#555',
  },
  sketchedBody: {
    backgroundColor: '#0D0D12',
    borderWidth: 2,
    borderColor: '#555',
    borderRadius: 12,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  waterContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  waterSurface: {
    height: 8,
    backgroundColor: '#1E90FF',
    position: 'relative',
    overflow: 'hidden',
  },
  wave1: {
    position: 'absolute',
    top: -4,
    left: -10,
    width: '150%',
    height: 12,
    backgroundColor: '#1E90FF',
    borderRadius: 50,
    opacity: 0.9,
  },
  wave2: {
    position: 'absolute',
    top: -2,
    left: 5,
    width: '150%',
    height: 10,
    backgroundColor: '#4DA6FF',
    borderRadius: 50,
    opacity: 0.6,
  },
  waterBody: {
    flex: 1,
    backgroundColor: '#1E90FF70',
  },
  measureMarks: {
    position: 'absolute',
    right: 3,
    top: 8,
    bottom: 8,
    justifyContent: 'space-between',
  },
  measureMark: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  measureLine: {
    width: 6,
    height: 1,
    backgroundColor: '#444',
    marginRight: 2,
  },
  measureText: {
    fontSize: 6,
    color: '#555',
    fontWeight: '500',
  },
  sketchLines: {
    position: 'absolute',
    left: 5,
    top: 12,
  },
  sketchLine1: {
    width: 10,
    height: 1,
    backgroundColor: '#3A3A45',
    marginBottom: 3,
    transform: [{ rotate: '-15deg' }],
  },
  sketchLine2: {
    width: 7,
    height: 1,
    backgroundColor: '#3A3A45',
    marginLeft: 2,
    transform: [{ rotate: '-15deg' }],
  },
  completedBadge: {
    position: 'absolute',
    top: '35%',
    left: '50%',
    marginLeft: -13,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 6,
  },
  completedCheck: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  bottleLabel: {
    fontSize: 11,
    color: '#AAA',
    marginTop: 6,
    fontWeight: '600',
  },
  // Quick Add
  quickBtns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  quickBtn: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 14,
    paddingVertical: 14,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#1E90FF25',
  },
  quickBtnAmount: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E90FF',
  },
  quickBtnUnit: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  // Actions
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#AAA',
    fontWeight: '500',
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
  navIcon: {
    fontSize: 22,
    color: '#555',
  },
  navLabel: {
    fontSize: 10,
    color: '#555',
    marginTop: 4,
    fontWeight: '500',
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
  navActiveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E90FF',
    marginTop: 8,
  },
});
