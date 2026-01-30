import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Animated,
  Modal,
  Share,
  Alert,
  Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAMILY_DATA_KEY = '@hydro_family_data';
const FAMILY_CODE_KEY = '@hydro_family_code';

// Generate random family code
const generateFamilyCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'HYDRO-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Demo family members (in real app, this would come from backend)
const demoFamilyMembers = [
  {
    id: '1',
    name: 'You',
    role: 'Host',
    avatar: '👤',
    dailyGoal: 3000,
    currentIntake: 1500,
    lastLogged: new Date().toISOString(),
    isYou: true,
  },
];

export default function FamilyScreen({ navigation }) {
  const [familyCode, setFamilyCode] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  const [familyMembers, setFamilyMembers] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [familyName, setFamilyName] = useState('');
  const [memberName, setMemberName] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    loadFamilyData();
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

  const loadFamilyData = async () => {
    try {
      const savedData = await AsyncStorage.getItem(FAMILY_DATA_KEY);
      const savedCode = await AsyncStorage.getItem(FAMILY_CODE_KEY);

      if (savedData) {
        const data = JSON.parse(savedData);
        setFamilyMembers(data.members || []);
        setIsHost(data.isHost || false);
        setFamilyName(data.familyName || '');
      }

      if (savedCode) {
        setFamilyCode(savedCode);
      }
    } catch (error) {
      console.error('Error loading family data:', error);
    }
  };

  const saveFamilyData = async (data) => {
    try {
      await AsyncStorage.setItem(FAMILY_DATA_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving family data:', error);
    }
  };

  const createFamily = async () => {
    if (!familyName.trim()) {
      Alert.alert('Error', 'Please enter a family name');
      return;
    }

    const code = generateFamilyCode();
    const newFamily = {
      familyName: familyName.trim(),
      isHost: true,
      members: [
        {
          id: '1',
          name: 'You (Host)',
          role: 'Host',
          avatar: '👑',
          dailyGoal: 3000,
          currentIntake: 0,
          lastLogged: null,
          isYou: true,
        },
      ],
    };

    setFamilyCode(code);
    setFamilyMembers(newFamily.members);
    setIsHost(true);
    setShowCreateModal(false);

    await AsyncStorage.setItem(FAMILY_CODE_KEY, code);
    await saveFamilyData(newFamily);

    // Show code to share
    Alert.alert(
      '🎉 Family Created!',
      `Your family code is:\n\n${code}\n\nShare this code with your family members so they can join!`,
      [
        {
          text: 'Copy Code',
          onPress: () => {
            Clipboard.setString(code);
            Alert.alert('Copied!', 'Code copied to clipboard');
          },
        },
        { text: 'OK' },
      ]
    );
  };

  const joinFamily = async () => {
    if (!joinCode.trim()) {
      Alert.alert('Error', 'Please enter a family code');
      return;
    }

    if (!memberName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    // Simulate joining (in real app, this would validate with backend)
    const newFamily = {
      familyName: 'Family Group',
      isHost: false,
      members: [
        {
          id: '1',
          name: memberName.trim(),
          role: 'Member',
          avatar: '👤',
          dailyGoal: 3000,
          currentIntake: 0,
          lastLogged: null,
          isYou: true,
        },
        // Demo: Add some fake family members
        {
          id: '2',
          name: 'Mom',
          role: 'Member',
          avatar: '👩',
          dailyGoal: 2500,
          currentIntake: 1200,
          lastLogged: new Date(Date.now() - 3600000).toISOString(),
          isYou: false,
        },
        {
          id: '3',
          name: 'Dad',
          role: 'Host',
          avatar: '👨',
          dailyGoal: 3000,
          currentIntake: 2100,
          lastLogged: new Date(Date.now() - 1800000).toISOString(),
          isYou: false,
        },
        {
          id: '4',
          name: 'Sister',
          role: 'Member',
          avatar: '👧',
          dailyGoal: 2000,
          currentIntake: 500,
          lastLogged: new Date(Date.now() - 7200000).toISOString(),
          isYou: false,
        },
      ],
    };

    setFamilyCode(joinCode.trim());
    setFamilyMembers(newFamily.members);
    setIsHost(false);
    setShowJoinModal(false);
    setJoinCode('');
    setMemberName('');

    await AsyncStorage.setItem(FAMILY_CODE_KEY, joinCode.trim());
    await saveFamilyData(newFamily);

    Alert.alert('🎉 Welcome!', 'You have successfully joined the family!');
  };

  const shareCode = async () => {
    try {
      await Share.share({
        message: `Join my HYDRO family! Use this code: ${familyCode}\n\nDownload HYDRO app and paste this code to track our family's hydration together! 💧`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const copyCode = () => {
    Clipboard.setString(familyCode);
    Alert.alert('Copied!', 'Family code copied to clipboard');
  };

  const leaveFamily = () => {
    Alert.alert(
      'Leave Family',
      'Are you sure you want to leave this family group?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            setFamilyCode(null);
            setFamilyMembers([]);
            setIsHost(false);
            setFamilyName('');
            await AsyncStorage.removeItem(FAMILY_DATA_KEY);
            await AsyncStorage.removeItem(FAMILY_CODE_KEY);
          },
        },
      ]
    );
  };

  const getHydrationStatus = (member) => {
    const percentage = (member.currentIntake / member.dailyGoal) * 100;
    if (percentage >= 100) return { text: 'Goal Complete! 🎉', color: '#4CAF50' };
    if (percentage >= 70) return { text: 'Good Progress 💪', color: '#1E90FF' };
    if (percentage >= 40) return { text: 'Keep Going 💧', color: '#FFA500' };
    return { text: 'Needs Water 💦', color: '#FF6B6B' };
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Not logged yet';
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return 'Over a day ago';
  };

  const renderMemberCard = ({ item }) => {
    const status = getHydrationStatus(item);
    const percentage = Math.min((item.currentIntake / item.dailyGoal) * 100, 100);
    const needsReminder = percentage < 30 && !item.isYou;

    return (
      <TouchableOpacity
        style={[styles.memberCard, needsReminder && styles.memberCardAlert]}
        activeOpacity={0.9}
      >
        <View style={styles.memberHeader}>
          <View style={styles.memberAvatar}>
            <Text style={styles.avatarText}>{item.avatar}</Text>
          </View>
          <View style={styles.memberInfo}>
            <View style={styles.memberNameRow}>
              <Text style={styles.memberName}>{item.name}</Text>
              {item.role === 'Host' && (
                <View style={styles.hostBadge}>
                  <Text style={styles.hostBadgeText}>HOST</Text>
                </View>
              )}
            </View>
            <Text style={styles.lastLogged}>Last logged: {getTimeAgo(item.lastLogged)}</Text>
          </View>
        </View>

        <View style={styles.hydrationBar}>
          <View style={[styles.hydrationFill, { width: `${percentage}%` }]} />
        </View>

        <View style={styles.memberStats}>
          <Text style={styles.intakeText}>
            {item.currentIntake}ml / {item.dailyGoal}ml
          </Text>
          <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
        </View>

        {needsReminder && (
          <View style={styles.reminderBanner}>
            <Text style={styles.reminderText}>❤️ {item.name} needs a water reminder!</Text>
            <TouchableOpacity style={styles.nudgeButton}>
              <Text style={styles.nudgeButtonText}>Send Nudge</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // No family joined yet
  if (!familyCode) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Family Mode</Text>
          <View style={styles.placeholder} />
        </View>

        <Animated.View
          style={[
            styles.welcomeContainer,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.welcomeIcon}>👨‍👩‍👧‍👦</Text>
          <Text style={styles.welcomeTitle}>Family Hydration</Text>
          <Text style={styles.welcomeText}>
            Track your family's water intake together! Create a family group or join an existing one.
          </Text>

          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.createButtonIcon}>👑</Text>
            <View>
              <Text style={styles.createButtonText}>Create Family</Text>
              <Text style={styles.createButtonSubtext}>Become the host</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.joinButton}
            onPress={() => setShowJoinModal(true)}
          >
            <Text style={styles.joinButtonIcon}>🔗</Text>
            <View>
              <Text style={styles.joinButtonText}>Join Family</Text>
              <Text style={styles.joinButtonSubtext}>Enter a code to join</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Create Family Modal */}
        <Modal
          visible={showCreateModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowCreateModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Create Family Group</Text>
              <Text style={styles.modalSubtitle}>
                Give your family group a name
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Family Name (e.g., The Sharmas)"
                placeholderTextColor="#666"
                value={familyName}
                onChangeText={setFamilyName}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => setShowCreateModal(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalConfirmButton} onPress={createFamily}>
                  <Text style={styles.modalConfirmText}>Create</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Join Family Modal */}
        <Modal
          visible={showJoinModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowJoinModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Join Family Group</Text>
              <Text style={styles.modalSubtitle}>
                Enter the code shared by your family host
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Your Name"
                placeholderTextColor="#666"
                value={memberName}
                onChangeText={setMemberName}
              />

              <TextInput
                style={styles.input}
                placeholder="Family Code (e.g., HYDRO-ABC123)"
                placeholderTextColor="#666"
                value={joinCode}
                onChangeText={setJoinCode}
                autoCapitalize="characters"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => setShowJoinModal(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalConfirmButton} onPress={joinFamily}>
                  <Text style={styles.modalConfirmText}>Join</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // Family view
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Family Mode</Text>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => navigation.navigate('FamilyChat', { familyCode })}
        >
          <Text style={styles.chatIcon}>💬</Text>
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        showsVerticalScrollIndicator={false}
      >
        {/* Family Code Card */}
        <View style={styles.codeCard}>
          <View style={styles.codeHeader}>
            <Text style={styles.codeLabel}>Family Code</Text>
            {isHost && <Text style={styles.hostLabel}>👑 Host</Text>}
          </View>
          <Text style={styles.codeText}>{familyCode}</Text>
          <View style={styles.codeActions}>
            <TouchableOpacity style={styles.codeActionButton} onPress={copyCode}>
              <Text style={styles.codeActionIcon}>📋</Text>
              <Text style={styles.codeActionText}>Copy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.codeActionButton} onPress={shareCode}>
              <Text style={styles.codeActionIcon}>📤</Text>
              <Text style={styles.codeActionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Family Members */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>FAMILY MEMBERS</Text>
          <Text style={styles.memberCount}>{familyMembers.length} members</Text>
        </View>

        <FlatList
          data={familyMembers}
          renderItem={renderMemberCard}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.membersList}
        />

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Hydration')}
          >
            <Text style={styles.quickActionIcon}>💧</Text>
            <Text style={styles.quickActionText}>Log Water</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('FamilyChat', { familyCode })}
          >
            <Text style={styles.quickActionIcon}>💬</Text>
            <Text style={styles.quickActionText}>Family Chat</Text>
          </TouchableOpacity>
        </View>

        {/* Leave Family */}
        <TouchableOpacity style={styles.leaveButton} onPress={leaveFamily}>
          <Text style={styles.leaveButtonText}>Leave Family</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>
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
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 44,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatIcon: {
    fontSize: 20,
  },
  welcomeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  welcomeIcon: {
    fontSize: 80,
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E90FF',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    width: '100%',
    marginBottom: 16,
  },
  createButtonIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  createButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  createButtonSubtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  joinButtonIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  joinButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  joinButtonSubtext: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#14141A',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#1A1A20',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalCancelButton: {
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
  modalConfirmButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#1E90FF',
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  codeCard: {
    margin: 20,
    backgroundColor: '#14141A',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  codeLabel: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  hostLabel: {
    fontSize: 12,
    color: '#C9A962',
  },
  codeText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E90FF',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 16,
  },
  codeActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  codeActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A20',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    gap: 8,
  },
  codeActionIcon: {
    fontSize: 16,
  },
  codeActionText: {
    fontSize: 14,
    color: '#FFFFFF',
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
  memberCount: {
    fontSize: 12,
    color: '#C9A962',
  },
  membersList: {
    paddingHorizontal: 20,
  },
  memberCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  memberCardAlert: {
    borderColor: '#FF6B6B40',
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  memberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 24,
  },
  memberInfo: {
    flex: 1,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  hostBadge: {
    backgroundColor: '#C9A96220',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hostBadgeText: {
    fontSize: 9,
    color: '#C9A962',
    fontWeight: '600',
    letterSpacing: 1,
  },
  lastLogged: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  hydrationBar: {
    height: 8,
    backgroundColor: '#1A1A20',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  hydrationFill: {
    height: '100%',
    backgroundColor: '#1E90FF',
    borderRadius: 4,
  },
  memberStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  intakeText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FF6B6B15',
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
  },
  reminderText: {
    fontSize: 12,
    color: '#FF6B6B',
    flex: 1,
  },
  nudgeButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  nudgeButtonText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginTop: 20,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  quickActionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  leaveButton: {
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF6B6B40',
    alignItems: 'center',
  },
  leaveButtonText: {
    fontSize: 14,
    color: '#FF6B6B',
  },
});
