import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

// Body Types Data
const bodyTypes = [
  {
    id: 'rail',
    name: 'The Rail',
    category: 'Slim Range',
    subtitle: 'Pure Ectomorph',
    description: 'Very skinny, bony, narrow shoulders. Can eat anything and never gains weight.',
    color: '#4DA6FF',
    icon: '🦴',
  },
  {
    id: 'skinny-fat',
    name: 'Skinny-Fat',
    category: 'Slim Range',
    subtitle: 'Ecto-Endomorph',
    description: 'Thin arms/legs but soft belly. Weak muscles with stubborn fat.',
    color: '#FF9500',
    icon: '🫃',
  },
  {
    id: 'wiry',
    name: 'Wiry Athlete',
    category: 'Athletic Range',
    subtitle: 'Ecto-Mesomorph',
    description: 'Lean, defined muscles, ripped abs but not big. Like Bruce Lee.',
    color: '#34C759',
    icon: '🏃',
  },
  {
    id: 'classic',
    name: 'Classic Physique',
    category: 'Athletic Range',
    subtitle: 'Pure Mesomorph',
    description: 'Golden genetics. Broad shoulders, narrow waist, muscular arms.',
    color: '#C9A962',
    icon: '💪',
  },
  {
    id: 'power',
    name: 'Power Build',
    category: 'Athletic Range',
    subtitle: 'Meso-Endomorph',
    description: 'Bear Mode. Big chest, arms, thick neck. Strong but no visible abs.',
    color: '#FF3B30',
    icon: '🐻',
  },
  {
    id: 'soft-round',
    name: 'Soft Round',
    category: 'Solid Range',
    subtitle: 'Pure Endomorph',
    description: 'Round shape, carries fat evenly. Slowest metabolism.',
    color: '#AF52DE',
    icon: '🔴',
  },
  {
    id: 'heavy-frame',
    name: 'Heavy Frame',
    category: 'Solid Range',
    subtitle: 'Endo-Meso',
    description: 'Thick bones, wide hips, tree trunk legs. Naturally heavy structure.',
    color: '#5856D6',
    icon: '🏋️',
  },
];

// Dream Physiques Data
const dreamPhysiques = [
  {
    id: 'ottermode',
    name: 'Lean & Ripped',
    subtitle: 'Ottermode',
    description: 'Very low body fat, defined 6-pack, visible veins. Think Gymnast or Bruce Lee.',
    strategy: 'High Protein / Maintenance Calories (Recomp)',
    color: '#1E90FF',
    icon: '🎯',
  },
  {
    id: 'beach',
    name: 'Beach Aesthetic',
    subtitle: 'Fitness Model',
    description: 'Broad shoulders, visible abs, balanced healthy look. Surfer or Hollister Model.',
    strategy: 'Slight Calorie Deficit (Cut) or Lean Bulk',
    color: '#FF9500',
    icon: '🏖️',
  },
  {
    id: 'superhero',
    name: 'Superhero',
    subtitle: 'Classic V-Taper',
    description: 'Wide back, round shoulders, big chest, tight waist. Captain America look.',
    strategy: 'Moderate Calorie Surplus (Clean Bulk)',
    color: '#FF3B30',
    icon: '🦸',
  },
  {
    id: 'powerhouse',
    name: 'Powerhouse',
    subtitle: 'Bear Mode',
    description: 'Intimidating size. Massive neck, thick traps, thick arms. The Rock or Bane.',
    strategy: 'High Calorie / High Carb (Dirty Bulk)',
    color: '#34C759',
    icon: '🐻‍❄️',
  },
  {
    id: 'olympian',
    name: 'Olympian',
    subtitle: 'Mass Monster',
    description: 'Maximum muscle size. Huge legs, arms, vascularity everywhere. Bodybuilder.',
    strategy: 'Very High Calorie Surplus + Strict Macros',
    color: '#C9A962',
    icon: '🏆',
  },
];

// Duration Plans Data
const durationPlans = [
  {
    id: '3months',
    duration: '3 Months',
    label: 'Extreme Flow',
    difficulty: 'Hard',
    description: 'Very strict portions. Zero sugar.',
    color: '#FF3B30',
    icon: '🔥',
  },
  {
    id: '6months',
    duration: '6 Months',
    label: 'Focused Flow',
    difficulty: 'Moderate',
    description: 'Controlled portions. High discipline.',
    color: '#FF9500',
    icon: '⚡',
  },
  {
    id: '9months',
    duration: '9 Months',
    label: 'Balanced Flow',
    difficulty: 'Easy',
    description: 'Flexible meals. Sustainable.',
    color: '#34C759',
    icon: '🌿',
  },
  {
    id: '12months',
    duration: '12 Months',
    label: 'Lifestyle Flow',
    difficulty: 'Very Easy',
    description: 'Small changes. Natural habits.',
    color: '#1E90FF',
    icon: '🌊',
  },
];

// Non-Veg Diet Data
const nonVegDiet = {
  breakfast: {
    name: 'Power Breakfast',
    items: ['4 Egg Whites + 2 Whole Eggs', 'Oatmeal (50g)', 'Banana', 'Black Coffee'],
    calories: 450,
    protein: 35,
    time: '7:00 AM - 8:00 AM',
  },
  lunch: {
    name: 'Muscle Fuel',
    items: ['Grilled Chicken (200g)', 'Brown Rice (150g)', 'Mixed Vegetables', 'Olive Oil (1 tbsp)'],
    calories: 650,
    protein: 50,
    time: '12:00 PM - 1:00 PM',
  },
  snack: {
    name: 'Pre-Workout',
    items: ['Greek Yogurt (150g)', 'Almonds (30g)', 'Apple'],
    calories: 280,
    protein: 20,
    time: '4:00 PM - 5:00 PM',
  },
  dinner: {
    name: 'Recovery Meal',
    items: ['Salmon/Fish (180g)', 'Sweet Potato (150g)', 'Broccoli', 'Salad'],
    calories: 550,
    protein: 45,
    time: '7:00 PM - 8:00 PM',
  },
};

// Veg Diet Data
const vegDiet = {
  breakfast: {
    name: 'Power Breakfast',
    items: ['Paneer Bhurji (150g)', 'Oatmeal (50g)', 'Banana', 'Green Tea'],
    calories: 420,
    protein: 28,
    time: '7:00 AM - 8:00 AM',
  },
  lunch: {
    name: 'Muscle Fuel',
    items: ['Chickpea Curry (200g)', 'Brown Rice (150g)', 'Mixed Vegetables', 'Olive Oil (1 tbsp)'],
    calories: 620,
    protein: 35,
    time: '12:00 PM - 1:00 PM',
  },
  snack: {
    name: 'Pre-Workout',
    items: ['Greek Yogurt (150g)', 'Mixed Nuts (40g)', 'Apple'],
    calories: 300,
    protein: 18,
    time: '4:00 PM - 5:00 PM',
  },
  dinner: {
    name: 'Recovery Meal',
    items: ['Tofu Stir-fry (200g)', 'Quinoa (150g)', 'Broccoli', 'Dal (100g)'],
    calories: 520,
    protein: 38,
    time: '7:00 PM - 8:00 PM',
  },
};

const TRANSFORM_KEY = '@hydro_transform_data';
const VEG_MODE_KEY = '@hydro_veg_mode';

export default function TransformScreen({ navigation }) {
  const [step, setStep] = useState(0); // 0: body type, 1: dream, 2: duration, 3: tracking
  const [selectedBodyType, setSelectedBodyType] = useState(null);
  const [selectedDream, setSelectedDream] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [setupComplete, setSetupComplete] = useState(false);
  const [mealStatus, setMealStatus] = useState({
    breakfast: false,
    lunch: false,
    snack: false,
    dinner: false,
  });
  const [currentDay, setCurrentDay] = useState(1);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isVegMode, setIsVegMode] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadData();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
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

  const loadData = async () => {
    try {
      const data = await AsyncStorage.getItem(TRANSFORM_KEY);
      const vegMode = await AsyncStorage.getItem(VEG_MODE_KEY);

      if (vegMode !== null) {
        setIsVegMode(vegMode === 'true');
      }

      if (data) {
        const parsed = JSON.parse(data);
        setSelectedBodyType(parsed.bodyType);
        setSelectedDream(parsed.dream);
        setSelectedDuration(parsed.duration);
        setSetupComplete(parsed.setupComplete || false);
        setCurrentDay(parsed.currentDay || 1);

        // Check if it's a new day
        const today = new Date().toDateString();
        if (parsed.lastDate !== today) {
          setMealStatus({ breakfast: false, lunch: false, snack: false, dinner: false });
        } else {
          setMealStatus(parsed.mealStatus || { breakfast: false, lunch: false, snack: false, dinner: false });
        }
      }
    } catch (e) {
      console.log('Error loading transform data:', e);
    }
  };

  const saveData = async (data) => {
    try {
      await AsyncStorage.setItem(TRANSFORM_KEY, JSON.stringify({
        ...data,
        lastDate: new Date().toDateString(),
      }));
    } catch (e) {
      console.log('Error saving transform data:', e);
    }
  };

  const handleNext = () => {
    if (step === 0 && selectedBodyType) {
      setStep(1);
    } else if (step === 1 && selectedDream) {
      setStep(2);
    } else if (step === 2 && selectedDuration) {
      setSetupComplete(true);
      saveData({
        bodyType: selectedBodyType,
        dream: selectedDream,
        duration: selectedDuration,
        setupComplete: true,
        currentDay: 1,
        mealStatus: { breakfast: false, lunch: false, snack: false, dinner: false },
      });
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const toggleMeal = async (meal) => {
    const newStatus = { ...mealStatus, [meal]: !mealStatus[meal] };
    setMealStatus(newStatus);

    // Check if all meals done - advance day
    const allDone = Object.values(newStatus).every(v => v);
    let newDay = currentDay;
    if (allDone) {
      newDay = currentDay + 1;
      setCurrentDay(newDay);
      // Reset for next day after a brief moment
      setTimeout(() => {
        setMealStatus({ breakfast: false, lunch: false, snack: false, dinner: false });
      }, 2000);
    }

    saveData({
      bodyType: selectedBodyType,
      dream: selectedDream,
      duration: selectedDuration,
      setupComplete: true,
      currentDay: newDay,
      mealStatus: allDone ? { breakfast: false, lunch: false, snack: false, dinner: false } : newStatus,
    });
  };

  const resetPlan = async () => {
    setSetupComplete(false);
    setStep(0);
    setSelectedBodyType(null);
    setSelectedDream(null);
    setSelectedDuration(null);
    setMealStatus({ breakfast: false, lunch: false, snack: false, dinner: false });
    setCurrentDay(1);
    setShowResetModal(false);
    await AsyncStorage.removeItem(TRANSFORM_KEY);
  };

  const getProgress = () => {
    const duration = selectedDuration ? parseInt(selectedDuration.duration) : 3;
    const totalDays = duration * 30;
    return Math.min((currentDay / totalDays) * 100, 100);
  };

  const getMealsCompleted = () => {
    return Object.values(mealStatus).filter(v => v).length;
  };

  // Render Body Type Selection
  const renderBodyTypeSelection = () => (
    <Animated.ScrollView
      style={{ opacity: fadeAnim }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.stepHeader}>
        <Text style={styles.stepNumber}>STEP 1 OF 3</Text>
        <Text style={styles.stepTitle}>What's Your Current Body Type?</Text>
        <Text style={styles.stepSubtitle}>Select the one that matches you best</Text>
      </View>

      <View style={styles.cardsGrid}>
        {bodyTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.bodyTypeCard,
              selectedBodyType?.id === type.id && styles.cardSelected,
              { borderColor: selectedBodyType?.id === type.id ? type.color : '#1F1F25' },
            ]}
            onPress={() => setSelectedBodyType(type)}
            activeOpacity={0.8}
          >
            <View style={[styles.cardImagePlaceholder, { backgroundColor: type.color + '20' }]}>
              <Text style={styles.cardIcon}>{type.icon}</Text>
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardCategory}>{type.category}</Text>
              <Text style={styles.cardName}>{type.name}</Text>
              <Text style={styles.cardSubtitle}>{type.subtitle}</Text>
              <Text style={styles.cardDescription} numberOfLines={2}>{type.description}</Text>
            </View>
            {selectedBodyType?.id === type.id && (
              <View style={[styles.selectedBadge, { backgroundColor: type.color }]}>
                <Text style={styles.selectedCheck}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.bottomSpacer} />
    </Animated.ScrollView>
  );

  // Render Dream Physique Selection
  const renderDreamSelection = () => (
    <Animated.ScrollView
      style={{ opacity: fadeAnim }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.stepHeader}>
        <Text style={styles.stepNumber}>STEP 2 OF 3</Text>
        <Text style={styles.stepTitle}>Your Dream Physique</Text>
        <Text style={styles.stepSubtitle}>What body do you want to achieve?</Text>
      </View>

      <View style={styles.dreamCards}>
        {dreamPhysiques.map((physique) => (
          <TouchableOpacity
            key={physique.id}
            style={[
              styles.dreamCard,
              selectedDream?.id === physique.id && styles.dreamCardSelected,
              { borderColor: selectedDream?.id === physique.id ? physique.color : '#1F1F25' },
            ]}
            onPress={() => setSelectedDream(physique)}
            activeOpacity={0.8}
          >
            <View style={[styles.dreamImagePlaceholder, { backgroundColor: physique.color + '20' }]}>
              <Text style={styles.dreamIcon}>{physique.icon}</Text>
            </View>
            <View style={styles.dreamContent}>
              <Text style={styles.dreamName}>{physique.name}</Text>
              <Text style={[styles.dreamSubtitle, { color: physique.color }]}>{physique.subtitle}</Text>
              <Text style={styles.dreamDescription}>{physique.description}</Text>
              <View style={styles.strategyBox}>
                <Text style={styles.strategyLabel}>Diet Strategy</Text>
                <Text style={styles.strategyText}>{physique.strategy}</Text>
              </View>
            </View>
            {selectedDream?.id === physique.id && (
              <View style={[styles.selectedBadgeLarge, { backgroundColor: physique.color }]}>
                <Text style={styles.selectedCheck}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.bottomSpacer} />
    </Animated.ScrollView>
  );

  // Render Duration Selection
  const renderDurationSelection = () => (
    <Animated.ScrollView
      style={{ opacity: fadeAnim }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.stepHeader}>
        <Text style={styles.stepNumber}>STEP 3 OF 3</Text>
        <Text style={styles.stepTitle}>Choose Your Journey</Text>
        <Text style={styles.stepSubtitle}>How fast do you want results?</Text>
      </View>

      <View style={styles.durationCards}>
        {durationPlans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[
              styles.durationCard,
              selectedDuration?.id === plan.id && styles.durationCardSelected,
              { borderColor: selectedDuration?.id === plan.id ? plan.color : '#1F1F25' },
            ]}
            onPress={() => setSelectedDuration(plan)}
            activeOpacity={0.8}
          >
            <View style={[styles.durationIconBox, { backgroundColor: plan.color + '20' }]}>
              <Text style={styles.durationIcon}>{plan.icon}</Text>
            </View>
            <View style={styles.durationContent}>
              <Text style={styles.durationTime}>{plan.duration}</Text>
              <Text style={[styles.durationLabel, { color: plan.color }]}>{plan.label}</Text>
              <Text style={styles.durationDescription}>{plan.description}</Text>
            </View>
            <View style={styles.difficultyBadge}>
              <Text style={[styles.difficultyText, { color: plan.color }]}>{plan.difficulty}</Text>
            </View>
            {selectedDuration?.id === plan.id && (
              <View style={[styles.radioSelected, { borderColor: plan.color }]}>
                <View style={[styles.radioInner, { backgroundColor: plan.color }]} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.bottomSpacer} />
    </Animated.ScrollView>
  );

  // Render Diet Tracking Dashboard
  const renderTrackingDashboard = () => {
    const progress = getProgress();
    const mealsCompleted = getMealsCompleted();
    const allMealsDone = mealsCompleted === 4;
    const currentDiet = isVegMode ? vegDiet : nonVegDiet;

    return (
      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Progress Header */}
        <View style={styles.dashboardHeader}>
          <View style={styles.dayBadge}>
            <Text style={styles.dayNumber}>Day {currentDay}</Text>
            <Text style={styles.dayOf}>of {selectedDuration ? parseInt(selectedDuration.duration) * 30 : 90}</Text>
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressTitle}>{selectedDuration?.label || 'Your Journey'}</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressPercent}>{Math.round(progress)}% Complete</Text>
          </View>
        </View>

        {/* Current Plan Card */}
        <View style={styles.planCard}>
          <View style={styles.planRow}>
            <View style={styles.planItem}>
              <Text style={styles.planLabel}>Current</Text>
              <Text style={styles.planValue}>{selectedBodyType?.name || '-'}</Text>
            </View>
            <View style={styles.planArrow}>
              <Text style={styles.planArrowText}>→</Text>
            </View>
            <View style={styles.planItem}>
              <Text style={styles.planLabel}>Goal</Text>
              <Text style={[styles.planValue, { color: '#C9A962' }]}>{selectedDream?.name || '-'}</Text>
            </View>
          </View>
        </View>

        {/* Today's Meals */}
        <View style={styles.mealsHeader}>
          <Text style={styles.sectionTitle}>TODAY'S DIET</Text>
          <Text style={styles.mealsCount}>{mealsCompleted}/4 Completed</Text>
        </View>

        {allMealsDone && (
          <View style={styles.congratsCard}>
            <Text style={styles.congratsIcon}>🎉</Text>
            <Text style={styles.congratsText}>Amazing! All meals completed for today!</Text>
          </View>
        )}

        {/* Meal Cards */}
        {Object.entries(currentDiet).map(([key, meal]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.mealCard,
              mealStatus[key] && styles.mealCardDone,
            ]}
            onPress={() => toggleMeal(key)}
            activeOpacity={0.8}
          >
            <View style={styles.mealLeft}>
              <View style={[styles.mealCheckbox, mealStatus[key] && styles.mealCheckboxDone]}>
                {mealStatus[key] && <Text style={styles.mealCheckIcon}>✓</Text>}
              </View>
              <View style={styles.mealInfo}>
                <Text style={[styles.mealName, mealStatus[key] && styles.mealNameDone]}>{meal.name}</Text>
                <Text style={styles.mealTime}>{meal.time}</Text>
                <View style={styles.mealItems}>
                  {meal.items.map((item, idx) => (
                    <Text key={idx} style={styles.mealItem}>• {item}</Text>
                  ))}
                </View>
              </View>
            </View>
            <View style={styles.mealRight}>
              <Text style={styles.mealCalories}>{meal.calories}</Text>
              <Text style={styles.mealCaloriesLabel}>kcal</Text>
              <Text style={styles.mealProtein}>{meal.protein}g protein</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Reset Button */}
        <TouchableOpacity
          style={styles.resetButton}
          onPress={() => setShowResetModal(true)}
        >
          <Text style={styles.resetButtonText}>Reset Plan</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </Animated.ScrollView>
    );
  };

  // Main Render
  if (setupComplete) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transform</Text>
          <View style={[styles.dietBadge, isVegMode && styles.dietBadgeVeg]}>
            <Text style={styles.dietBadgeIcon}>{isVegMode ? '🌿' : '🍗'}</Text>
            <Text style={[styles.dietBadgeText, isVegMode && styles.dietBadgeTextVeg]}>
              {isVegMode ? 'VEG' : 'NON-VEG'}
            </Text>
          </View>
        </View>

        {renderTrackingDashboard()}

        {/* Reset Confirmation Modal */}
        <Modal visible={showResetModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalIcon}>⚠️</Text>
              <Text style={styles.modalTitle}>Reset Your Plan?</Text>
              <Text style={styles.modalText}>This will clear all your progress and start fresh.</Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setShowResetModal(false)}
                >
                  <Text style={styles.modalCancelText}>Keep Plan</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalConfirmBtn} onPress={resetPlan}>
                  <Text style={styles.modalConfirmText}>Reset</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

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

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.navigate('Favorites')}
          >
            <View style={styles.navIconContainer}>
              <Text style={styles.navIcon}>📊</Text>
            </View>
            <Text style={styles.navLabel}>Analytics</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem}>
            <View style={[styles.navIconContainer, styles.navIconActive]}>
              <Text style={[styles.navIcon, styles.navActive]}>💪</Text>
            </View>
            <Text style={[styles.navLabel, styles.navLabelActive]}>Transform</Text>
            <View style={styles.navIndicator} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Setup Flow
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {step > 0 ? (
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>Transform</Text>
        <View style={styles.placeholder} />
      </View>

      {step === 0 && renderBodyTypeSelection()}
      {step === 1 && renderDreamSelection()}
      {step === 2 && renderDurationSelection()}

      {/* Continue Button */}
      <View style={styles.continueContainer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            ((step === 0 && !selectedBodyType) ||
              (step === 1 && !selectedDream) ||
              (step === 2 && !selectedDuration)) && styles.continueButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={
            (step === 0 && !selectedBodyType) ||
            (step === 1 && !selectedDream) ||
            (step === 2 && !selectedDuration)
          }
        >
          <Text style={styles.continueButtonText}>
            {step === 2 ? 'Start My Transformation' : 'Continue'}
          </Text>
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
  placeholder: {
    width: 44,
  },
  dietBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  dietBadgeVeg: {
    backgroundColor: '#4CAF5015',
    borderColor: '#4CAF5040',
  },
  dietBadgeIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  dietBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#888',
  },
  dietBadgeTextVeg: {
    color: '#4CAF50',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  stepHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  stepNumber: {
    fontSize: 11,
    color: '#C9A962',
    letterSpacing: 2,
    marginBottom: 8,
    fontWeight: '600',
  },
  stepTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
  },
  // Body Type Cards
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bodyTypeCard: {
    width: CARD_WIDTH,
    backgroundColor: '#14141A',
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#1F1F25',
    overflow: 'hidden',
  },
  cardSelected: {
    backgroundColor: '#1A1A24',
  },
  cardImagePlaceholder: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 40,
  },
  cardContent: {
    padding: 12,
  },
  cardCategory: {
    fontSize: 9,
    color: '#888',
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  cardName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 11,
    color: '#C9A962',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 11,
    color: '#666',
    lineHeight: 16,
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheck: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  // Dream Physique Cards
  dreamCards: {
    gap: 12,
  },
  dreamCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#1F1F25',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  dreamCardSelected: {
    backgroundColor: '#1A1A24',
  },
  dreamImagePlaceholder: {
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dreamIcon: {
    fontSize: 36,
  },
  dreamContent: {
    flex: 1,
    padding: 14,
  },
  dreamName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 2,
  },
  dreamSubtitle: {
    fontSize: 12,
    marginBottom: 6,
    fontWeight: '600',
  },
  dreamDescription: {
    fontSize: 12,
    color: '#888',
    lineHeight: 18,
    marginBottom: 10,
  },
  strategyBox: {
    backgroundColor: '#0A0A0F',
    borderRadius: 8,
    padding: 10,
  },
  strategyLabel: {
    fontSize: 9,
    color: '#666',
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  strategyText: {
    fontSize: 11,
    color: '#C9A962',
    fontWeight: '500',
  },
  selectedBadgeLarge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Duration Cards
  durationCards: {
    gap: 12,
  },
  durationCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#1F1F25',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  durationCardSelected: {
    backgroundColor: '#1A1A24',
  },
  durationIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  durationIcon: {
    fontSize: 26,
  },
  durationContent: {
    flex: 1,
  },
  durationTime: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 2,
  },
  durationLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  durationDescription: {
    fontSize: 12,
    color: '#888',
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#0A0A0F',
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  radioSelected: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  // Continue Button
  continueContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 30,
    backgroundColor: '#0A0A0F',
    borderTopWidth: 1,
    borderTopColor: '#1A1A20',
  },
  continueButton: {
    backgroundColor: '#C9A962',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#333',
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  // Dashboard Styles
  dashboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  dayBadge: {
    width: 70,
    height: 70,
    borderRadius: 16,
    backgroundColor: '#C9A962',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  dayOf: {
    fontSize: 11,
    color: '#00000080',
  },
  progressInfo: {
    flex: 1,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 8,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#1A1A20',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#C9A962',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    color: '#888',
  },
  planCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planItem: {
    flex: 1,
    alignItems: 'center',
  },
  planLabel: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  planValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
  planArrow: {
    paddingHorizontal: 16,
  },
  planArrowText: {
    fontSize: 24,
    color: '#C9A962',
  },
  mealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 2,
    fontWeight: '600',
  },
  mealsCount: {
    fontSize: 12,
    color: '#C9A962',
    fontWeight: '600',
  },
  congratsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF5015',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#4CAF5040',
  },
  congratsIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  congratsText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
    flex: 1,
  },
  mealCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  mealCardDone: {
    backgroundColor: '#1A1A24',
    borderColor: '#4CAF5040',
  },
  mealLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  mealCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    marginTop: 2,
  },
  mealCheckboxDone: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  mealCheckIcon: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  mealNameDone: {
    color: '#888',
    textDecorationLine: 'line-through',
  },
  mealTime: {
    fontSize: 11,
    color: '#C9A962',
    marginBottom: 8,
  },
  mealItems: {
    gap: 2,
  },
  mealItem: {
    fontSize: 11,
    color: '#666',
  },
  mealRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  mealCalories: {
    fontSize: 22,
    fontWeight: '700',
    color: '#C9A962',
  },
  mealCaloriesLabel: {
    fontSize: 10,
    color: '#888',
    marginBottom: 4,
  },
  mealProtein: {
    fontSize: 10,
    color: '#1E90FF',
  },
  resetButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF6B6B40',
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    color: '#FF6B6B',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#14141A',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  modalIcon: {
    fontSize: 50,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 8,
  },
  modalText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#1A1A20',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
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
