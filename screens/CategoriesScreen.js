import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// Demo food categories with items
const foodCategoriesData = [
  {
    id: '1',
    name: 'Fruits',
    icon: '🍎',
    color: '#FF6B6B',
    items: [
      { id: '1', name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, icon: '🍎' },
      { id: '2', name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, icon: '🍌' },
      { id: '3', name: 'Orange', calories: 62, protein: 1.2, carbs: 15, fat: 0.2, icon: '🍊' },
      { id: '4', name: 'Grapes', calories: 104, protein: 1.1, carbs: 27, fat: 0.2, icon: '🍇' },
      { id: '5', name: 'Mango', calories: 99, protein: 1.4, carbs: 25, fat: 0.6, icon: '🥭' },
      { id: '6', name: 'Watermelon', calories: 46, protein: 0.9, carbs: 12, fat: 0.2, icon: '🍉' },
    ],
  },
  {
    id: '2',
    name: 'Vegetables',
    icon: '🥬',
    color: '#4CAF50',
    items: [
      { id: '1', name: 'Broccoli', calories: 55, protein: 3.7, carbs: 11, fat: 0.6, icon: '🥦' },
      { id: '2', name: 'Carrot', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, icon: '🥕' },
      { id: '3', name: 'Spinach', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, icon: '🥬' },
      { id: '4', name: 'Tomato', calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2, icon: '🍅' },
      { id: '5', name: 'Cucumber', calories: 16, protein: 0.7, carbs: 3.6, fat: 0.1, icon: '🥒' },
      { id: '6', name: 'Bell Pepper', calories: 31, protein: 1, carbs: 6, fat: 0.3, icon: '🫑' },
    ],
  },
  {
    id: '3',
    name: 'Proteins',
    icon: '🍗',
    color: '#FF9800',
    items: [
      { id: '1', name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, icon: '🍗' },
      { id: '2', name: 'Eggs (2)', calories: 143, protein: 13, carbs: 0.7, fat: 9.5, icon: '🥚' },
      { id: '3', name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, icon: '🐟' },
      { id: '4', name: 'Beef Steak', calories: 271, protein: 26, carbs: 0, fat: 18, icon: '🥩' },
      { id: '5', name: 'Tofu', calories: 144, protein: 17, carbs: 3, fat: 9, icon: '🧈' },
      { id: '6', name: 'Lentils', calories: 230, protein: 18, carbs: 40, fat: 0.8, icon: '🫘' },
    ],
  },
  {
    id: '4',
    name: 'Dairy',
    icon: '🥛',
    color: '#E3F2FD',
    items: [
      { id: '1', name: 'Milk (1 cup)', calories: 149, protein: 8, carbs: 12, fat: 8, icon: '🥛' },
      { id: '2', name: 'Yogurt', calories: 100, protein: 17, carbs: 6, fat: 0.7, icon: '🫙' },
      { id: '3', name: 'Cheese (1 oz)', calories: 113, protein: 7, carbs: 0.4, fat: 9, icon: '🧀' },
      { id: '4', name: 'Butter (1 tbsp)', calories: 102, protein: 0.1, carbs: 0, fat: 12, icon: '🧈' },
      { id: '5', name: 'Paneer', calories: 265, protein: 18, carbs: 1.2, fat: 21, icon: '🧀' },
      { id: '6', name: 'Curd', calories: 98, protein: 11, carbs: 3.4, fat: 4.3, icon: '🥣' },
    ],
  },
  {
    id: '5',
    name: 'Grains',
    icon: '🌾',
    color: '#FFC107',
    items: [
      { id: '1', name: 'Rice (1 cup)', calories: 206, protein: 4.3, carbs: 45, fat: 0.4, icon: '🍚' },
      { id: '2', name: 'Bread (2 slices)', calories: 158, protein: 6, carbs: 30, fat: 2, icon: '🍞' },
      { id: '3', name: 'Oatmeal', calories: 154, protein: 6, carbs: 27, fat: 3, icon: '🥣' },
      { id: '4', name: 'Pasta (1 cup)', calories: 221, protein: 8, carbs: 43, fat: 1.3, icon: '🍝' },
      { id: '5', name: 'Roti (2)', calories: 200, protein: 6, carbs: 40, fat: 2, icon: '🫓' },
      { id: '6', name: 'Quinoa', calories: 222, protein: 8, carbs: 39, fat: 4, icon: '🌾' },
    ],
  },
  {
    id: '6',
    name: 'Beverages',
    icon: '🧃',
    color: '#9C27B0',
    items: [
      { id: '1', name: 'Coffee', calories: 2, protein: 0.3, carbs: 0, fat: 0, icon: '☕' },
      { id: '2', name: 'Green Tea', calories: 0, protein: 0, carbs: 0, fat: 0, icon: '🍵' },
      { id: '3', name: 'Orange Juice', calories: 112, protein: 1.7, carbs: 26, fat: 0.5, icon: '🧃' },
      { id: '4', name: 'Smoothie', calories: 180, protein: 4, carbs: 35, fat: 2, icon: '🥤' },
      { id: '5', name: 'Coconut Water', calories: 46, protein: 1.7, carbs: 9, fat: 0.5, icon: '🥥' },
      { id: '6', name: 'Lassi', calories: 150, protein: 8, carbs: 20, fat: 4, icon: '🥛' },
    ],
  },
  {
    id: '7',
    name: 'Indian Food',
    icon: '🍛',
    color: '#E65100',
    items: [
      { id: '1', name: 'Dal (1 cup)', calories: 198, protein: 12, carbs: 35, fat: 1, icon: '🥘' },
      { id: '2', name: 'Biryani', calories: 290, protein: 10, carbs: 40, fat: 10, icon: '🍛' },
      { id: '3', name: 'Samosa (2)', calories: 308, protein: 5, carbs: 32, fat: 18, icon: '🥟' },
      { id: '4', name: 'Idli (3)', calories: 150, protein: 4, carbs: 32, fat: 0.4, icon: '🥮' },
      { id: '5', name: 'Dosa', calories: 133, protein: 4, carbs: 25, fat: 2, icon: '🫓' },
      { id: '6', name: 'Chapati (2)', calories: 200, protein: 6, carbs: 40, fat: 2, icon: '🫓' },
    ],
  },
  {
    id: '8',
    name: 'Snacks',
    icon: '🍿',
    color: '#795548',
    items: [
      { id: '1', name: 'Almonds (1 oz)', calories: 164, protein: 6, carbs: 6, fat: 14, icon: '🥜' },
      { id: '2', name: 'Popcorn', calories: 93, protein: 3, carbs: 19, fat: 1.1, icon: '🍿' },
      { id: '3', name: 'Dark Chocolate', calories: 155, protein: 2, carbs: 17, fat: 9, icon: '🍫' },
      { id: '4', name: 'Chips', calories: 152, protein: 2, carbs: 15, fat: 10, icon: '🥔' },
      { id: '5', name: 'Biscuits (4)', calories: 180, protein: 2, carbs: 26, fat: 8, icon: '🍪' },
      { id: '6', name: 'Fruit Salad', calories: 74, protein: 1, carbs: 19, fat: 0.3, icon: '🥗' },
    ],
  },
  {
    id: '9',
    name: 'Fast Food',
    icon: '🍔',
    color: '#D32F2F',
    items: [
      { id: '1', name: 'Burger', calories: 354, protein: 17, carbs: 29, fat: 19, icon: '🍔' },
      { id: '2', name: 'Pizza (2 slices)', calories: 570, protein: 24, carbs: 70, fat: 22, icon: '🍕' },
      { id: '3', name: 'French Fries', calories: 365, protein: 4, carbs: 48, fat: 17, icon: '🍟' },
      { id: '4', name: 'Hot Dog', calories: 290, protein: 11, carbs: 24, fat: 17, icon: '🌭' },
      { id: '5', name: 'Fried Chicken', calories: 320, protein: 25, carbs: 12, fat: 20, icon: '🍗' },
      { id: '6', name: 'Nachos', calories: 346, protein: 9, carbs: 36, fat: 19, icon: '🌮' },
    ],
  },
  {
    id: '10',
    name: 'Desserts',
    icon: '🍰',
    color: '#EC407A',
    items: [
      { id: '1', name: 'Ice Cream', calories: 207, protein: 4, carbs: 24, fat: 11, icon: '🍨' },
      { id: '2', name: 'Cake (slice)', calories: 257, protein: 3, carbs: 38, fat: 11, icon: '🍰' },
      { id: '3', name: 'Gulab Jamun (2)', calories: 175, protein: 3, carbs: 30, fat: 6, icon: '🧁' },
      { id: '4', name: 'Kheer', calories: 180, protein: 5, carbs: 28, fat: 5, icon: '🍮' },
      { id: '5', name: 'Jalebi (3)', calories: 150, protein: 2, carbs: 30, fat: 3, icon: '🥨' },
      { id: '6', name: 'Rasgulla (2)', calories: 186, protein: 5, carbs: 35, fat: 3, icon: '⚪' },
    ],
  },
];

export default function CategoriesScreen({ navigation, route }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [todayMeals, setTodayMeals] = useState([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (route.params?.selectedCategory) {
      const cat = foodCategoriesData.find(c => c.id === route.params.selectedCategory.id);
      setSelectedCategory(cat);
    }

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const addFoodItem = async () => {
    if (!selectedItem) return;

    const qty = parseFloat(quantity) || 1;
    const meal = {
      id: Date.now().toString(),
      ...selectedItem,
      quantity: qty,
      totalCalories: Math.round(selectedItem.calories * qty),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Save to AsyncStorage (demo)
    try {
      const savedMeals = await AsyncStorage.getItem('today_meals');
      const meals = savedMeals ? JSON.parse(savedMeals) : [];
      meals.push(meal);
      await AsyncStorage.setItem('today_meals', JSON.stringify(meals));
    } catch (error) {
      console.error('Error saving meal:', error);
    }

    setShowAddModal(false);
    setSelectedItem(null);
    setQuantity('1');

    // Navigate back to home
    navigation.navigate('Home');
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        selectedCategory?.id === item.id && styles.categoryCardActive,
      ]}
      onPress={() => setSelectedCategory(item)}
      activeOpacity={0.8}
    >
      <View style={[styles.categoryIconBg, { backgroundColor: item.color + '20' }]}>
        <Text style={styles.categoryIcon}>{item.icon}</Text>
      </View>
      <Text style={[
        styles.categoryName,
        selectedCategory?.id === item.id && styles.categoryNameActive,
      ]}>
        {item.name}
      </Text>
      <Text style={styles.categoryCount}>{item.items.length} items</Text>
    </TouchableOpacity>
  );

  const renderFoodItem = ({ item }) => (
    <TouchableOpacity
      style={styles.foodCard}
      onPress={() => {
        setSelectedItem(item);
        setShowAddModal(true);
      }}
      activeOpacity={0.9}
    >
      <View style={styles.foodLeft}>
        <View style={styles.foodIconContainer}>
          <Text style={styles.foodIcon}>{item.icon}</Text>
        </View>
        <View style={styles.foodInfo}>
          <Text style={styles.foodName}>{item.name}</Text>
          <View style={styles.macros}>
            <Text style={styles.macroItem}>P: {item.protein}g</Text>
            <Text style={styles.macroDot}>•</Text>
            <Text style={styles.macroItem}>C: {item.carbs}g</Text>
            <Text style={styles.macroDot}>•</Text>
            <Text style={styles.macroItem}>F: {item.fat}g</Text>
          </View>
        </View>
      </View>
      <View style={styles.foodRight}>
        <Text style={styles.foodCalories}>{item.calories}</Text>
        <Text style={styles.foodCaloriesLabel}>kcal</Text>
      </View>
    </TouchableOpacity>
  );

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
          <Text style={styles.title}>Food Categories</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Categories List */}
        <View style={styles.categoriesSection}>
          <FlatList
            data={foodCategoriesData}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Selected Category Items */}
        {selectedCategory ? (
          <View style={styles.itemsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>{selectedCategory.icon}</Text>
              <Text style={styles.sectionTitle}>{selectedCategory.name}</Text>
              <View style={[styles.itemCountBadge, { backgroundColor: selectedCategory.color + '20' }]}>
                <Text style={[styles.itemCountText, { color: selectedCategory.color }]}>
                  {selectedCategory.items.length}
                </Text>
              </View>
            </View>
            <FlatList
              data={selectedCategory.items}
              renderItem={renderFoodItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.foodList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🍽️</Text>
            <Text style={styles.emptyTitle}>Select a Category</Text>
            <Text style={styles.emptyText}>
              Choose a food category above to view items
            </Text>
          </View>
        )}
      </Animated.View>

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

        <TouchableOpacity style={styles.navItem}>
          <View style={[styles.navIconContainer, styles.navIconActive]}>
            <Text style={[styles.navIcon, styles.navActive]}>🍽️</Text>
          </View>
          <Text style={[styles.navLabel, styles.navLabelActive]}>Food</Text>
          <View style={styles.navIndicator} />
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

      {/* Add Food Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedItem && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalIcon}>{selectedItem.icon}</Text>
                  <Text style={styles.modalTitle}>{selectedItem.name}</Text>
                </View>

                <View style={styles.nutritionGrid}>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{selectedItem.calories}</Text>
                    <Text style={styles.nutritionLabel}>Calories</Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{selectedItem.protein}g</Text>
                    <Text style={styles.nutritionLabel}>Protein</Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{selectedItem.carbs}g</Text>
                    <Text style={styles.nutritionLabel}>Carbs</Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Text style={styles.nutritionValue}>{selectedItem.fat}g</Text>
                    <Text style={styles.nutritionLabel}>Fat</Text>
                  </View>
                </View>

                <View style={styles.quantitySection}>
                  <Text style={styles.quantityLabel}>Servings</Text>
                  <View style={styles.quantityControls}>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => setQuantity(Math.max(0.5, parseFloat(quantity) - 0.5).toString())}
                    >
                      <Text style={styles.quantityButtonText}>-</Text>
                    </TouchableOpacity>
                    <TextInput
                      style={styles.quantityInput}
                      value={quantity}
                      onChangeText={setQuantity}
                      keyboardType="numeric"
                    />
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => setQuantity((parseFloat(quantity) + 0.5).toString())}
                    >
                      <Text style={styles.quantityButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.totalSection}>
                  <Text style={styles.totalLabel}>Total Calories</Text>
                  <Text style={styles.totalValue}>
                    {Math.round(selectedItem.calories * (parseFloat(quantity) || 1))} kcal
                  </Text>
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setShowAddModal(false);
                      setSelectedItem(null);
                    }}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.addButton} onPress={addFoodItem}>
                    <Text style={styles.addText}>Add to Log</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
  categoriesSection: {
    marginBottom: 20,
  },
  categoriesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryCard: {
    alignItems: 'center',
    marginHorizontal: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#14141A',
    borderWidth: 1,
    borderColor: '#1F1F25',
    width: 90,
  },
  categoryCardActive: {
    borderColor: '#1E90FF',
    backgroundColor: '#1E90FF10',
  },
  categoryIconBg: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
    textAlign: 'center',
  },
  categoryNameActive: {
    color: '#1E90FF',
  },
  categoryCount: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  itemsSection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  itemCountBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  itemCountText: {
    fontSize: 12,
    fontWeight: '600',
  },
  foodList: {
    paddingBottom: 100,
  },
  foodCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  foodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  foodIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  foodIcon: {
    fontSize: 24,
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  macros: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroItem: {
    fontSize: 11,
    color: '#888',
  },
  macroDot: {
    fontSize: 11,
    color: '#444',
    marginHorizontal: 4,
  },
  foodRight: {
    alignItems: 'flex-end',
  },
  foodCalories: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  foodCaloriesLabel: {
    fontSize: 10,
    color: '#888',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 100,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  // Modal Styles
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
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIcon: {
    fontSize: 50,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  nutritionGrid: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  nutritionItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#0A0A0F',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  nutritionLabel: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  quantityButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  quantityInput: {
    width: 80,
    fontSize: 28,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginHorizontal: 20,
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FF6B6B15',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FF6B6B30',
  },
  totalLabel: {
    fontSize: 14,
    color: '#FF6B6B',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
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
  addButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#1E90FF',
    alignItems: 'center',
  },
  addText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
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
