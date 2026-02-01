import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VEG_MODE_KEY = '@hydro_veg_mode';

export default function ProfileScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [userName, setUserName] = useState('User');
  const [showEditModal, setShowEditModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [calorieGoal, setCalorieGoal] = useState('2000');
  const [waterGoal, setWaterGoal] = useState('2500');
  const [isVegMode, setIsVegMode] = useState(false);

  useEffect(() => {
    loadUserData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadUserData = async () => {
    try {
      const name = await AsyncStorage.getItem('user_name');
      const calGoal = await AsyncStorage.getItem('calorie_goal');
      const hydGoal = await AsyncStorage.getItem('hydration_goal');
      const vegMode = await AsyncStorage.getItem(VEG_MODE_KEY);
      if (name) setUserName(name);
      if (calGoal) setCalorieGoal(calGoal);
      if (hydGoal) setWaterGoal(hydGoal);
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

  const saveUserData = async () => {
    try {
      if (newName.trim()) {
        await AsyncStorage.setItem('user_name', newName.trim());
        setUserName(newName.trim());
      }
      await AsyncStorage.setItem('calorie_goal', calorieGoal);
      await AsyncStorage.setItem('hydration_goal', waterGoal);
      setShowEditModal(false);
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const menuItems = [
    { icon: '🎯', title: 'Daily Goals', subtitle: `${calorieGoal} kcal / ${(parseInt(waterGoal) / 1000).toFixed(1)}L water` },
    { icon: isVegMode ? '🌿' : '🍗', title: 'Diet Preference', subtitle: isVegMode ? 'Vegetarian Mode' : 'Non-Vegetarian Mode', action: 'toggleVeg' },
    { icon: '📊', title: 'Analytics', subtitle: 'View detailed stats', screen: 'Favorites' },
    { icon: '🍽️', title: 'Food Log', subtitle: 'View meal history', screen: 'Categories' },
    { icon: '💧', title: 'Hydration', subtitle: 'Track water intake', screen: 'Hydration' },
    { icon: '💪', title: 'Body Transform', subtitle: 'Get your dream physique', screen: 'Transform' },
    { icon: '🔔', title: 'Reminders', subtitle: 'Water & meal reminders' },
    { icon: '❓', title: 'Help & Support', subtitle: 'FAQ & contact us' },
  ];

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
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setNewName(userName);
            setShowEditModal(true);
          }}
        >
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <Animated.View style={[styles.profileCard, { opacity: fadeAnim }]}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumText}>★</Text>
            </View>
          </View>
          <Text style={styles.userName}>{userName}</Text>
          <Text style={styles.userEmail}>Health Enthusiast</Text>
          <View style={styles.membershipRow}>
            <View style={styles.goldAccent} />
            <Text style={styles.membershipText}>HYDRO MEMBER</Text>
            <View style={styles.goldAccent} />
          </View>
        </Animated.View>

        {/* Stats */}
        <Animated.View style={[styles.statsContainer, { opacity: fadeAnim }]}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>15</Text>
            <Text style={styles.statLabel}>Days Active</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>87%</Text>
            <Text style={styles.statLabel}>Goal Avg</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </Animated.View>

        {/* Quick Goals */}
        <Animated.View style={[styles.goalsSection, { opacity: fadeAnim }]}>
          <Text style={styles.sectionTitle}>DAILY TARGETS</Text>
          <View style={styles.goalsRow}>
            <View style={styles.goalCard}>
              <Text style={styles.goalIcon}>🔥</Text>
              <Text style={styles.goalValue}>{calorieGoal}</Text>
              <Text style={styles.goalLabel}>kcal</Text>
            </View>
            <View style={styles.goalCard}>
              <Text style={styles.goalIcon}>💧</Text>
              <Text style={styles.goalValue}>{(parseInt(waterGoal) / 1000).toFixed(1)}L</Text>
              <Text style={styles.goalLabel}>water</Text>
            </View>
            <View style={styles.goalCard}>
              <Text style={styles.goalIcon}>🥩</Text>
              <Text style={styles.goalValue}>120</Text>
              <Text style={styles.goalLabel}>g protein</Text>
            </View>
          </View>
        </Animated.View>

        {/* Menu Items */}
        <Animated.View style={[styles.menuContainer, { opacity: fadeAnim }]}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, item.action === 'toggleVeg' && isVegMode && styles.vegMenuItem]}
              onPress={() => {
                if (item.action === 'toggleVeg') {
                  toggleVegMode();
                } else if (item.screen) {
                  navigation.navigate(item.screen);
                }
              }}
            >
              <View style={[styles.menuIconContainer, item.action === 'toggleVeg' && isVegMode && styles.vegIconContainer]}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={[styles.menuSubtitle, item.action === 'toggleVeg' && isVegMode && styles.vegSubtitle]}>
                  {item.subtitle}
                </Text>
              </View>
              {item.action === 'toggleVeg' ? (
                <View style={[styles.toggleSwitch, isVegMode && styles.toggleSwitchActive]}>
                  <View style={[styles.toggleKnob, isVegMode && styles.toggleKnobActive]} />
                </View>
              ) : (
                <Text style={styles.menuArrow}>›</Text>
              )}
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>HYDRO v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.textInput}
                value={newName}
                onChangeText={setNewName}
                placeholder="Enter your name"
                placeholderTextColor="#666"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Daily Calorie Goal (kcal)</Text>
              <TextInput
                style={styles.textInput}
                value={calorieGoal}
                onChangeText={setCalorieGoal}
                placeholder="2000"
                placeholderTextColor="#666"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Daily Water Goal (ml)</Text>
              <TextInput
                style={styles.textInput}
                value={waterGoal}
                onChangeText={setWaterGoal}
                placeholder="2500"
                placeholderTextColor="#666"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={saveUserData}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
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
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editText: {
    fontSize: 14,
    color: '#C9A962',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 30,
    marginHorizontal: 20,
    backgroundColor: '#14141A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1F1F25',
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#1E90FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '300',
    color: '#FFFFFF',
  },
  premiumBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C9A962',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#14141A',
  },
  premiumText: {
    fontSize: 14,
    color: '#0A0A0F',
  },
  userName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  membershipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goldAccent: {
    width: 20,
    height: 1,
    backgroundColor: '#C9A962',
  },
  membershipText: {
    fontSize: 10,
    color: '#C9A962',
    letterSpacing: 2,
    marginHorizontal: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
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
  },
  statDivider: {
    width: 1,
    backgroundColor: '#1F1F25',
  },
  goalsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 12,
  },
  goalsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  goalCard: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  goalIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  goalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  goalLabel: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
  },
  menuContainer: {
    marginHorizontal: 20,
    backgroundColor: '#14141A',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1F1F25',
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F25',
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuIcon: {
    fontSize: 20,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  menuArrow: {
    fontSize: 24,
    color: '#444',
  },
  vegMenuItem: {
    backgroundColor: '#4CAF5008',
  },
  vegIconContainer: {
    backgroundColor: '#4CAF5020',
  },
  vegSubtitle: {
    color: '#4CAF50',
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    padding: 3,
  },
  toggleSwitchActive: {
    backgroundColor: '#4CAF5040',
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#444',
  },
  toggleKnobActive: {
    backgroundColor: '#4CAF50',
    alignSelf: 'flex-end',
  },
  signOutButton: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    marginBottom: 20,
  },
  signOutText: {
    fontSize: 14,
    color: '#888',
    letterSpacing: 1,
  },
  versionContainer: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  versionText: {
    fontSize: 11,
    color: '#444',
    letterSpacing: 2,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#14141A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
    letterSpacing: 1,
  },
  textInput: {
    backgroundColor: '#0A0A0F',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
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
    borderRadius: 14,
    backgroundColor: '#1E90FF',
    alignItems: 'center',
  },
  saveText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
