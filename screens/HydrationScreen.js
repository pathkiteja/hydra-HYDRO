import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  TextInput,
  ScrollView,
  FlatList,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const { width, height } = Dimensions.get('window');
const BOTTLE_WIDTH = 100;
const BOTTLE_HEIGHT = 180;

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HydrationScreen({ navigation }) {
  const [dailyGoal, setDailyGoal] = useState(null);
  const [currentIntake, setCurrentIntake] = useState(0);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showFirstTimeSetup, setShowFirstTimeSetup] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [todayLogs, setTodayLogs] = useState([]);
  const [goalInput, setGoalInput] = useState('2500');
  const [isLoading, setIsLoading] = useState(true);
  const [reminders, setReminders] = useState([]);
  const [newReminderHour, setNewReminderHour] = useState('08');
  const [newReminderMinute, setNewReminderMinute] = useState('00');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadData();
    requestNotificationPermissions();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permissions not granted');
    }
  };

  const loadData = async () => {
    try {
      const savedGoal = await AsyncStorage.getItem('hydration_goal');
      const savedIntake = await AsyncStorage.getItem('hydration_intake');
      const savedLogs = await AsyncStorage.getItem('hydration_logs');
      const savedDate = await AsyncStorage.getItem('hydration_date');
      const savedReminders = await AsyncStorage.getItem('hydration_reminders');
      const hasSetup = await AsyncStorage.getItem('hydration_setup_complete');

      const today = new Date().toDateString();

      if (!hasSetup || !savedGoal) {
        setShowFirstTimeSetup(true);
        setIsLoading(false);
        return;
      }

      if (savedGoal) setDailyGoal(parseInt(savedGoal));
      if (savedReminders) setReminders(JSON.parse(savedReminders));

      if (savedDate !== today) {
        setCurrentIntake(0);
        setTodayLogs([]);
        await AsyncStorage.setItem('hydration_date', today);
        await AsyncStorage.setItem('hydration_intake', '0');
        await AsyncStorage.setItem('hydration_logs', JSON.stringify([]));
      } else {
        if (savedIntake) setCurrentIntake(parseInt(savedIntake));
        if (savedLogs) setTodayLogs(JSON.parse(savedLogs));
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setIsLoading(false);
    }
  };

  const saveData = async (intake, logs) => {
    try {
      await AsyncStorage.setItem('hydration_intake', intake.toString());
      await AsyncStorage.setItem('hydration_logs', JSON.stringify(logs));
      await AsyncStorage.setItem('hydration_date', new Date().toDateString());
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const completeSetup = async (selectedGoal) => {
    const goal = parseInt(selectedGoal) || 2500;
    setDailyGoal(goal);
    setGoalInput(goal.toString());
    await AsyncStorage.setItem('hydration_goal', goal.toString());
    await AsyncStorage.setItem('hydration_setup_complete', 'true');
    await AsyncStorage.setItem('hydration_date', new Date().toDateString());
    setShowFirstTimeSetup(false);
  };

  const addWater = async (amount) => {
    const newIntake = currentIntake + amount;
    const now = new Date();
    const newLog = {
      id: Date.now(),
      amount,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
    };
    const newLogs = [newLog, ...todayLogs];

    setCurrentIntake(newIntake);
    setTodayLogs(newLogs);
    await saveData(newIntake, newLogs);

    // Save to family sync - auto-send update
    await saveToFamilySync(amount, newIntake, newLog.time);

    // Scroll to show latest bottle
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 300);
  };

  const saveToFamilySync = async (amount, total, time) => {
    try {
      // Get user name
      const userName = await AsyncStorage.getItem('user_name') || 'You';

      // Save to family chat as auto-message
      const chatKey = '@hydro_family_chat';
      const savedChat = await AsyncStorage.getItem(chatKey);
      const messages = savedChat ? JSON.parse(savedChat) : [];

      const autoMessage = {
        id: Date.now().toString(),
        sender: 'System',
        avatar: '💧',
        text: `Name = ${userName}\nWater Consumed = ${amount} ml\nTime = ${time}`,
        timestamp: new Date().toISOString(),
        isSystem: true,
        isWaterUpdate: true,
      };

      messages.push(autoMessage);
      await AsyncStorage.setItem(chatKey, JSON.stringify(messages));

      // Also save to family sync data
      const familyData = await AsyncStorage.getItem('family_sync_data');
      const data = familyData ? JSON.parse(familyData) : { updates: [] };

      data.updates.push({
        id: Date.now(),
        amount,
        total,
        time: new Date().toISOString(),
        type: 'water_intake',
        userName,
      });

      await AsyncStorage.setItem('family_sync_data', JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to family sync:', error);
    }
  };

  const resetToday = async () => {
    setCurrentIntake(0);
    setTodayLogs([]);
    await saveData(0, []);
    setShowResetModal(false);
  };

  const changeGoal = async () => {
    const goal = parseInt(goalInput) || 2500;
    setDailyGoal(goal);
    await AsyncStorage.setItem('hydration_goal', goal.toString());
    setShowGoalModal(false);
  };

  // Reminder functions
  const addReminder = async () => {
    const hour = parseInt(newReminderHour) || 8;
    const minute = parseInt(newReminderMinute) || 0;

    const newReminder = {
      id: Date.now().toString(),
      hour,
      minute,
      enabled: true,
    };

    const updatedReminders = [...reminders, newReminder];
    setReminders(updatedReminders);
    await AsyncStorage.setItem('hydration_reminders', JSON.stringify(updatedReminders));

    // Schedule notification
    await scheduleReminder(newReminder);

    setNewReminderHour('08');
    setNewReminderMinute('00');
  };

  const scheduleReminder = async (reminder) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Time to Drink Water!',
          body: 'Stay hydrated! Take a moment to drink some water.',
          sound: true,
        },
        trigger: {
          hour: reminder.hour,
          minute: reminder.minute,
          repeats: true,
        },
        identifier: reminder.id,
      });
    } catch (error) {
      console.error('Error scheduling reminder:', error);
    }
  };

  const deleteReminder = async (id) => {
    const updatedReminders = reminders.filter(r => r.id !== id);
    setReminders(updatedReminders);
    await AsyncStorage.setItem('hydration_reminders', JSON.stringify(updatedReminders));

    // Cancel notification
    await Notifications.cancelScheduledNotificationAsync(id);
  };

  const toggleReminder = async (id) => {
    const updatedReminders = reminders.map(r => {
      if (r.id === id) {
        return { ...r, enabled: !r.enabled };
      }
      return r;
    });
    setReminders(updatedReminders);
    await AsyncStorage.setItem('hydration_reminders', JSON.stringify(updatedReminders));

    const reminder = updatedReminders.find(r => r.id === id);
    if (reminder.enabled) {
      await scheduleReminder(reminder);
    } else {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
  };

  // Calculate bottles
  const getBottlesData = () => {
    const totalBottles = Math.ceil(dailyGoal / 1000);
    const fullBottlesDrunk = Math.floor(currentIntake / 1000);
    const currentBottleAmount = currentIntake % 1000;

    const bottles = [];
    for (let i = 0; i < totalBottles; i++) {
      let fillAmount = 0;
      let status = 'empty';

      if (i < fullBottlesDrunk) {
        fillAmount = 1000;
        status = 'completed';
      } else if (i === fullBottlesDrunk) {
        fillAmount = currentBottleAmount;
        status = 'current';
      }

      // Check if this is a partial bottle (for goals like 2500ml)
      const isLastBottle = i === totalBottles - 1;
      const lastBottleMax = dailyGoal % 1000 || 1000;

      bottles.push({
        id: i,
        fillAmount,
        maxAmount: isLastBottle ? lastBottleMax : 1000,
        status,
        isPartial: isLastBottle && dailyGoal % 1000 !== 0,
      });
    }

    return bottles;
  };

  // Sketched Bottle Component
  const SketchedBottle = ({ bottle, index }) => {
    const fillPercentage = (bottle.fillAmount / bottle.maxAmount) * 100;
    const waterAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(waterAnim, {
        toValue: fillPercentage,
        duration: 800,
        useNativeDriver: false,
      }).start();
    }, [fillPercentage]);

    return (
      <View style={styles.bottleContainer}>
        <Text style={styles.bottleNumber}>#{index + 1}</Text>

        {/* Sketched Bottle */}
        <View style={[
          styles.sketchedBottle,
          bottle.status === 'completed' && styles.completedBottle,
          bottle.isPartial && { height: BOTTLE_HEIGHT * (bottle.maxAmount / 1000) }
        ]}>
          {/* Bottle Cap - Sketched Style */}
          <View style={styles.sketchedCap}>
            <View style={styles.capTop} />
            <View style={styles.capRing} />
          </View>

          {/* Bottle Neck */}
          <View style={styles.sketchedNeck} />

          {/* Bottle Body */}
          <View style={[
            styles.sketchedBody,
            bottle.isPartial && { height: (BOTTLE_HEIGHT - 50) * (bottle.maxAmount / 1000) }
          ]}>
            {/* Water Fill */}
            <Animated.View
              style={[
                styles.waterFill,
                {
                  height: waterAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            >
              {/* Water Surface Wave */}
              <View style={styles.waterSurface}>
                <View style={styles.wave1} />
                <View style={styles.wave2} />
              </View>

              {/* Water Body */}
              <View style={styles.waterBody} />
            </Animated.View>

            {/* Measurement marks */}
            <View style={styles.measureMarks}>
              {[250, 500, 750].map(mark => (
                mark <= bottle.maxAmount && (
                  <View
                    key={mark}
                    style={[styles.mark, { bottom: `${(mark / bottle.maxAmount) * 100}%` }]}
                  >
                    <View style={styles.markLine} />
                    <Text style={styles.markText}>{mark}</Text>
                  </View>
                )
              ))}
            </View>

            {/* Sketch lines for illustration effect */}
            <View style={styles.sketchLines}>
              <View style={styles.sketchLine1} />
              <View style={styles.sketchLine2} />
            </View>
          </View>

          {/* Completed checkmark */}
          {bottle.status === 'completed' && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedCheck}>✓</Text>
            </View>
          )}
        </View>

        {/* Bottle label */}
        <Text style={styles.bottleLabel}>
          {bottle.fillAmount}/{bottle.maxAmount}ml
        </Text>
        {bottle.isPartial && (
          <Text style={styles.partialLabel}>Half</Text>
        )}
      </View>
    );
  };

  // First time setup screen
  if (showFirstTimeSetup) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.setupContainer}>
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.setupIcon}>💧</Text>
            <Text style={styles.setupTitle}>Set Your Daily Goal</Text>
            <Text style={styles.setupSubtitle}>
              How much water do you want to drink today?
            </Text>

            <View style={styles.goalOptions}>
              {[2000, 2500, 3000, 3500, 4000, 5000].map((goal) => (
                <TouchableOpacity
                  key={goal}
                  style={[
                    styles.goalOption,
                    goalInput === goal.toString() && styles.goalOptionActive,
                  ]}
                  onPress={() => setGoalInput(goal.toString())}
                >
                  <Text style={styles.goalOptionBottles}>
                    {Math.ceil(goal / 1000)} bottles
                  </Text>
                  <Text
                    style={[
                      styles.goalOptionText,
                      goalInput === goal.toString() && styles.goalOptionTextActive,
                    ]}
                  >
                    {(goal / 1000).toFixed(1)}L
                  </Text>
                  <Text style={styles.goalOptionMl}>{goal}ml</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.customGoalContainer}>
              <Text style={styles.customGoalLabel}>Or enter custom (ml):</Text>
              <View style={styles.customGoalInput}>
                <TextInput
                  style={styles.customGoalTextInput}
                  value={goalInput}
                  onChangeText={setGoalInput}
                  keyboardType="numeric"
                  placeholder="2500"
                  placeholderTextColor="#666"
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => completeSetup(goalInput)}
            >
              <Text style={styles.startButtonText}>Start Tracking</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading || !dailyGoal) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingIcon}>💧</Text>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const bottles = getBottlesData();
  const percentage = Math.round((currentIntake / dailyGoal) * 100);
  const remaining = Math.max(0, dailyGoal - currentIntake);

  const quickAmounts = [50, 100, 150, 200, 250, 300, 500];

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.mainContainer, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>Hydration</Text>
          </View>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => setShowResetModal(true)}
          >
            <Text style={styles.resetIcon}>↺</Text>
          </TouchableOpacity>
        </View>

        {/* Goal & Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              {(currentIntake / 1000).toFixed(1)}L / {(dailyGoal / 1000).toFixed(1)}L
            </Text>
            <Text style={styles.progressPercentage}>{percentage}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(percentage, 100)}%` }]} />
          </View>
          <Text style={styles.remainingText}>
            {remaining > 0 ? `${remaining}ml remaining` : '🎉 Goal Complete!'}
          </Text>
        </View>

        {/* Bottles Section - Horizontal Scroll */}
        <View style={styles.bottlesSection}>
          <Text style={styles.sectionTitle}>YOUR BOTTLES TODAY</Text>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bottlesScroll}
            decelerationRate="fast"
            snapToInterval={BOTTLE_WIDTH + 20}
          >
            {bottles.map((bottle, index) => (
              <SketchedBottle key={bottle.id} bottle={bottle} index={index} />
            ))}
          </ScrollView>
        </View>

        {/* Quick Add Section */}
        <View style={styles.quickAddSection}>
          <Text style={styles.sectionTitle}>ADD WATER</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickButtonsScroll}
          >
            {quickAmounts.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={styles.quickButton}
                onPress={() => addWater(amount)}
              >
                <Text style={styles.quickButtonAmount}>{amount}</Text>
                <Text style={styles.quickButtonUnit}>ml</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowGoalModal(true)}
          >
            <Text style={styles.actionIcon}>🎯</Text>
            <Text style={styles.actionText}>Change Goal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowReminderModal(true)}
          >
            <Text style={styles.actionIcon}>⏰</Text>
            <Text style={styles.actionText}>Reminders</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Family')}
          >
            <Text style={styles.actionIcon}>👨‍👩‍👧</Text>
            <Text style={styles.actionText}>Family</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Summary */}
        <View style={styles.summarySection}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>📊</Text>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryTitle}>Today's Summary</Text>
              <Text style={styles.summaryValue}>
                {todayLogs.length} drinks • {currentIntake}ml total
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Change Goal Modal */}
      <Modal visible={showGoalModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Daily Goal</Text>

            <View style={styles.goalPresets}>
              {[2000, 2500, 3000, 3500, 4000].map((goal) => (
                <TouchableOpacity
                  key={goal}
                  style={[
                    styles.presetButton,
                    goalInput === goal.toString() && styles.presetButtonActive,
                  ]}
                  onPress={() => setGoalInput(goal.toString())}
                >
                  <Text style={[
                    styles.presetText,
                    goalInput === goal.toString() && styles.presetTextActive,
                  ]}>
                    {(goal / 1000).toFixed(1)}L
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.modalInput}
                value={goalInput}
                onChangeText={setGoalInput}
                keyboardType="numeric"
                placeholder="2500"
                placeholderTextColor="#666"
              />
              <Text style={styles.inputUnit}>ml</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowGoalModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={changeGoal}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reset Modal */}
      <Modal visible={showResetModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reset Today's Progress?</Text>
            <Text style={styles.modalSubtitle}>
              This will clear all water intake logged today.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowResetModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, styles.resetConfirmButton]}
                onPress={resetToday}
              >
                <Text style={styles.saveText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reminder Modal */}
      <Modal visible={showReminderModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.reminderModalContent]}>
            <View style={styles.reminderHeader}>
              <Text style={styles.modalTitle}>Water Reminders</Text>
              <TouchableOpacity onPress={() => setShowReminderModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.reminderSubtitle}>
              Set alarms to remind you to drink water
            </Text>

            {/* Add New Reminder */}
            <View style={styles.addReminderSection}>
              <Text style={styles.addReminderLabel}>Add New Reminder</Text>
              <View style={styles.timeInputRow}>
                <TextInput
                  style={styles.timeInput}
                  value={newReminderHour}
                  onChangeText={(t) => setNewReminderHour(t.slice(0, 2))}
                  keyboardType="numeric"
                  maxLength={2}
                  placeholder="08"
                  placeholderTextColor="#666"
                />
                <Text style={styles.timeSeparator}>:</Text>
                <TextInput
                  style={styles.timeInput}
                  value={newReminderMinute}
                  onChangeText={(t) => setNewReminderMinute(t.slice(0, 2))}
                  keyboardType="numeric"
                  maxLength={2}
                  placeholder="00"
                  placeholderTextColor="#666"
                />
                <TouchableOpacity style={styles.addReminderButton} onPress={addReminder}>
                  <Text style={styles.addReminderButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Reminders List */}
            <ScrollView style={styles.remindersList}>
              {reminders.length === 0 ? (
                <View style={styles.noReminders}>
                  <Text style={styles.noRemindersIcon}>⏰</Text>
                  <Text style={styles.noRemindersText}>No reminders set</Text>
                </View>
              ) : (
                reminders.map((reminder) => (
                  <View key={reminder.id} style={styles.reminderItem}>
                    <View style={styles.reminderTime}>
                      <Text style={styles.reminderTimeText}>
                        {String(reminder.hour).padStart(2, '0')}:
                        {String(reminder.minute).padStart(2, '0')}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.reminderToggle,
                        reminder.enabled && styles.reminderToggleActive,
                      ]}
                      onPress={() => toggleReminder(reminder.id)}
                    >
                      <View style={[
                        styles.toggleKnob,
                        reminder.enabled && styles.toggleKnobActive,
                      ]} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteReminderButton}
                      onPress={() => deleteReminder(reminder.id)}
                    >
                      <Text style={styles.deleteReminderText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  mainContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#888',
  },
  // Setup Screen
  setupContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  setupIcon: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 24,
  },
  setupTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  setupSubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 32,
  },
  goalOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  goalOption: {
    width: (width - 72) / 3,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1F1F25',
  },
  goalOptionActive: {
    borderColor: '#1E90FF',
    backgroundColor: '#1E90FF15',
  },
  goalOptionBottles: {
    fontSize: 10,
    color: '#888',
    marginBottom: 4,
  },
  goalOptionText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  goalOptionTextActive: {
    color: '#1E90FF',
  },
  goalOptionMl: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  customGoalContainer: {
    marginBottom: 32,
  },
  customGoalLabel: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 12,
  },
  customGoalInput: {
    backgroundColor: '#14141A',
    borderRadius: 12,
    paddingHorizontal: 20,
  },
  customGoalTextInput: {
    fontSize: 24,
    color: '#FFFFFF',
    paddingVertical: 16,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#1E90FF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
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
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resetButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  // Progress Section
  progressSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E90FF',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#1A1A20',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E90FF',
    borderRadius: 5,
  },
  remainingText: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
    textAlign: 'center',
  },
  // Bottles Section
  bottlesSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  bottlesScroll: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bottleContainer: {
    alignItems: 'center',
    marginHorizontal: 10,
    width: BOTTLE_WIDTH,
  },
  bottleNumber: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
  },
  sketchedBottle: {
    alignItems: 'center',
    position: 'relative',
  },
  completedBottle: {
    opacity: 0.9,
  },
  sketchedCap: {
    alignItems: 'center',
    zIndex: 2,
  },
  capTop: {
    width: 24,
    height: 12,
    backgroundColor: '#3A3A45',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 2,
    borderColor: '#4A4A55',
    borderBottomWidth: 0,
  },
  capRing: {
    width: 30,
    height: 6,
    backgroundColor: '#4A4A55',
    borderWidth: 2,
    borderColor: '#5A5A65',
  },
  sketchedNeck: {
    width: 26,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  sketchedBody: {
    width: BOTTLE_WIDTH - 20,
    height: BOTTLE_HEIGHT - 50,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
    borderStyle: 'dashed',
    overflow: 'hidden',
    position: 'relative',
  },
  waterFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  waterSurface: {
    height: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  wave1: {
    position: 'absolute',
    top: 4,
    left: -10,
    right: -10,
    height: 8,
    backgroundColor: 'rgba(100, 200, 255, 0.4)',
    borderRadius: 50,
  },
  wave2: {
    position: 'absolute',
    top: 6,
    left: -5,
    right: -5,
    height: 6,
    backgroundColor: 'rgba(80, 180, 255, 0.3)',
    borderRadius: 50,
  },
  waterBody: {
    flex: 1,
    backgroundColor: 'rgba(30, 144, 255, 0.6)',
  },
  measureMarks: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  mark: {
    position: 'absolute',
    left: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  markLine: {
    width: 8,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  markText: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.4)',
    marginLeft: 2,
  },
  sketchLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sketchLine1: {
    position: 'absolute',
    top: 10,
    left: 6,
    width: 3,
    height: '80%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
  },
  sketchLine2: {
    position: 'absolute',
    top: 20,
    left: 12,
    width: 2,
    height: '60%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 1,
  },
  completedBadge: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -15 }, { translateY: -15 }],
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedCheck: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  bottleLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    marginTop: 8,
    fontWeight: '500',
  },
  partialLabel: {
    fontSize: 10,
    color: '#C9A962',
    marginTop: 2,
  },
  // Quick Add Section
  quickAddSection: {
    marginBottom: 16,
  },
  quickButtonsScroll: {
    paddingHorizontal: 16,
  },
  quickButton: {
    backgroundColor: '#14141A',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E90FF30',
  },
  quickButtonAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E90FF',
  },
  quickButtonUnit: {
    fontSize: 10,
    color: '#888',
  },
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 11,
    color: '#FFFFFF',
  },
  // Summary Section
  summarySection: {
    paddingHorizontal: 20,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  summaryIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  summaryContent: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#14141A',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 20,
  },
  goalPresets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  presetButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#0A0A0F',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  presetButtonActive: {
    backgroundColor: '#1E90FF',
    borderColor: '#1E90FF',
  },
  presetText: {
    fontSize: 14,
    color: '#888',
  },
  presetTextActive: {
    color: '#FFFFFF',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0F',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  modalInput: {
    flex: 1,
    fontSize: 24,
    color: '#FFFFFF',
    paddingVertical: 14,
    textAlign: 'center',
  },
  inputUnit: {
    fontSize: 16,
    color: '#888',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#0A0A0F',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: '#888',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#1E90FF',
    alignItems: 'center',
  },
  saveText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  resetConfirmButton: {
    backgroundColor: '#FF6B6B',
  },
  // Reminder Modal
  reminderModalContent: {
    maxHeight: height * 0.7,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  closeButton: {
    fontSize: 24,
    color: '#888',
  },
  reminderSubtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 20,
  },
  addReminderSection: {
    backgroundColor: '#0A0A0F',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  addReminderLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
  },
  timeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeInput: {
    width: 60,
    backgroundColor: '#14141A',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 24,
    color: '#FFFFFF',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  timeSeparator: {
    fontSize: 24,
    color: '#FFFFFF',
    marginHorizontal: 8,
  },
  addReminderButton: {
    flex: 1,
    marginLeft: 16,
    backgroundColor: '#1E90FF',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addReminderButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  remindersList: {
    maxHeight: 250,
  },
  noReminders: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  noRemindersIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  noRemindersText: {
    fontSize: 14,
    color: '#666',
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0F',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  reminderTime: {
    flex: 1,
  },
  reminderTimeText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  reminderToggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2A2A35',
    padding: 2,
    marginRight: 12,
  },
  reminderToggleActive: {
    backgroundColor: '#1E90FF',
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#666',
  },
  toggleKnobActive: {
    backgroundColor: '#FFFFFF',
    marginLeft: 22,
  },
  deleteReminderButton: {
    padding: 8,
  },
  deleteReminderText: {
    fontSize: 18,
  },
});
