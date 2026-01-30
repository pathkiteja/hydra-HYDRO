import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const initialCartItems = [
  {
    id: '1',
    name: 'Obsidian Elite',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
    material: 'Titanium',
    size: '750ml',
    quantity: 1,
  },
  {
    id: '4',
    name: 'Midnight Gold',
    price: 149.99,
    image: 'https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=400',
    material: 'Premium Alloy',
    size: '1000ml',
    quantity: 1,
  },
];

export default function CartScreen({ navigation, route }) {
  const [cartItems, setCartItems] = useState(initialCartItems);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const updateQuantity = (id, change) => {
    setCartItems(
      cartItems.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );
  };

  const removeItem = (id) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const renderCartItem = (item, index) => (
    <Animated.View
      key={item.id}
      style={[
        styles.cartItem,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.itemImageContainer}>
        <Image source={{ uri: item.image }} style={styles.itemImage} />
      </View>
      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <View>
            <Text style={styles.itemMaterial}>{item.material}</Text>
            <Text style={styles.itemName}>{item.name}</Text>
          </View>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeItem(item.id)}
          >
            <Text style={styles.removeIcon}>×</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.itemSize}>{item.size}</Text>
        <View style={styles.itemFooter}>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, -1)}
            >
              <Text style={styles.quantityButtonText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.quantityText}>{item.quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, 1)}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.currency}>$</Text>
            <Text style={styles.price}>
              {(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );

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
        <Text style={styles.title}>Shopping Cart</Text>
        <View style={styles.itemCount}>
          <Text style={styles.itemCountText}>{cartItems.length}</Text>
        </View>
      </View>

      {cartItems.length > 0 ? (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {cartItems.map((item, index) => renderCartItem(item, index))}

            {/* Promo Banner */}
            <Animated.View
              style={[styles.promoBanner, { opacity: fadeAnim }]}
            >
              <Text style={styles.promoIcon}>✨</Text>
              <View style={styles.promoContent}>
                <Text style={styles.promoTitle}>Premium Member Benefit</Text>
                <Text style={styles.promoText}>Free shipping on all orders</Text>
              </View>
            </Animated.View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.summaryValueFree}>FREE</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <View style={styles.totalPriceContainer}>
                  <Text style={styles.totalCurrency}>$</Text>
                  <Text style={styles.totalPrice}>{subtotal.toFixed(2)}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity
              style={styles.checkoutButton}
              onPress={() =>
                navigation.navigate('Checkout', {
                  total: subtotal,
                  items: cartItems.length,
                })
              }
            >
              <Text style={styles.checkoutText}>PROCEED TO CHECKOUT</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Text style={styles.emptyIcon}>⬡</Text>
          </View>
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptyText}>
            Discover our premium collection and add your favorites
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.shopButtonText}>EXPLORE COLLECTION</Text>
          </TouchableOpacity>
        </View>
      )}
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
  itemCount: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C9A962',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0A0A0F',
  },
  scrollContent: {
    padding: 20,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  itemImageContainer: {
    width: 120,
    height: 140,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemImage: {
    width: '80%',
    height: '80%',
    resizeMode: 'contain',
  },
  itemContent: {
    flex: 1,
    padding: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemMaterial: {
    fontSize: 9,
    color: '#C9A962',
    letterSpacing: 2,
    marginBottom: 2,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeIcon: {
    fontSize: 18,
    color: '#666',
  },
  itemSize: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    marginBottom: 12,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A20',
    borderRadius: 8,
    padding: 2,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  quantityText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
    marginHorizontal: 12,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currency: {
    fontSize: 12,
    color: '#C9A962',
    marginTop: 2,
  },
  price: {
    fontSize: 18,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#C9A96230',
  },
  promoIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  promoContent: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C9A962',
    marginBottom: 2,
  },
  promoText: {
    fontSize: 12,
    color: '#888',
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
    backgroundColor: '#0A0A0F',
    borderTopWidth: 1,
    borderTopColor: '#1A1A1F',
  },
  summaryCard: {
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#888',
  },
  summaryValue: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  summaryValueFree: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#1F1F25',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  totalPriceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  totalCurrency: {
    fontSize: 14,
    color: '#C9A962',
    marginTop: 2,
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  checkoutButton: {
    backgroundColor: '#1E90FF',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  checkoutText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#14141A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyIcon: {
    fontSize: 40,
    color: '#333',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  shopButton: {
    backgroundColor: '#1E90FF',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
  },
  shopButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
});
