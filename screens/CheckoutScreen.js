import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CheckoutScreen({ route, navigation }) {
  const { total = 219.98, items = 2 } = route.params || {};
  const [selectedPayment, setSelectedPayment] = useState('card');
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

  const handlePlaceOrder = () => {
    navigation.navigate('OrderSuccess');
  };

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
        <Text style={styles.title}>Checkout</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Shipping Address */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>SHIPPING ADDRESS</Text>
            <TouchableOpacity>
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addressCard}>
            <View style={styles.addressIcon}>
              <Text style={styles.addressIconText}>📍</Text>
            </View>
            <View style={styles.addressContent}>
              <Text style={styles.addressName}>John Doe</Text>
              <Text style={styles.addressText}>
                123 Premium Avenue, Suite 456
              </Text>
              <Text style={styles.addressText}>New York, NY 10001</Text>
            </View>
          </View>
        </Animated.View>

        {/* Payment Method */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.sectionTitle}>PAYMENT METHOD</Text>
          <View style={styles.paymentOptions}>
            <TouchableOpacity
              style={[
                styles.paymentOption,
                selectedPayment === 'card' && styles.paymentOptionActive,
              ]}
              onPress={() => setSelectedPayment('card')}
            >
              <Text style={styles.paymentIcon}>💳</Text>
              <View style={styles.paymentContent}>
                <Text style={styles.paymentTitle}>Credit Card</Text>
                <Text style={styles.paymentSubtitle}>****4582</Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  selectedPayment === 'card' && styles.radioOuterActive,
                ]}
              >
                {selectedPayment === 'card' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                selectedPayment === 'apple' && styles.paymentOptionActive,
              ]}
              onPress={() => setSelectedPayment('apple')}
            >
              <Text style={styles.paymentIcon}>🍎</Text>
              <View style={styles.paymentContent}>
                <Text style={styles.paymentTitle}>Apple Pay</Text>
                <Text style={styles.paymentSubtitle}>Express checkout</Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  selectedPayment === 'apple' && styles.radioOuterActive,
                ]}
              >
                {selectedPayment === 'apple' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Promo Code */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.sectionTitle}>PROMO CODE</Text>
          <View style={styles.promoRow}>
            <TextInput
              style={styles.promoInput}
              placeholder="Enter code"
              placeholderTextColor="#555"
            />
            <TouchableOpacity style={styles.applyButton}>
              <Text style={styles.applyText}>APPLY</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Order Summary */}
        <Animated.View
          style={[
            styles.summarySection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.sectionTitle}>ORDER SUMMARY</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal ({items} items)</Text>
              <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValueFree}>FREE</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>${(total * 0.08).toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <View style={styles.totalPriceContainer}>
                <Text style={styles.totalCurrency}>$</Text>
                <Text style={styles.totalPrice}>
                  {(total * 1.08).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.placeOrderButton} onPress={handlePlaceOrder}>
          <Text style={styles.placeOrderText}>PLACE ORDER</Text>
        </TouchableOpacity>
        <View style={styles.secureRow}>
          <Text style={styles.secureIcon}>🔒</Text>
          <Text style={styles.secureText}>Secure checkout powered by Stripe</Text>
        </View>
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
  placeholder: {
    width: 44,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 14,
  },
  changeText: {
    fontSize: 12,
    color: '#C9A962',
  },
  addressCard: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  addressIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1A1A20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  addressIconText: {
    fontSize: 18,
  },
  addressContent: {
    flex: 1,
  },
  addressName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    color: '#888',
    lineHeight: 20,
  },
  paymentOptions: {
    gap: 12,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  paymentOptionActive: {
    borderColor: '#1E90FF',
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  paymentContent: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  paymentSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterActive: {
    borderColor: '#1E90FF',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1E90FF',
  },
  promoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  promoInput: {
    flex: 1,
    backgroundColor: '#14141A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  applyButton: {
    backgroundColor: '#C9A962',
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
  },
  applyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A0A0F',
    letterSpacing: 1,
  },
  summarySection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1F1F25',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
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
  footer: {
    padding: 20,
    paddingBottom: 30,
    backgroundColor: '#0A0A0F',
    borderTopWidth: 1,
    borderTopColor: '#1A1A1F',
  },
  placeOrderButton: {
    backgroundColor: '#1E90FF',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#1E90FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 14,
  },
  placeOrderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  secureRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secureIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  secureText: {
    fontSize: 11,
    color: '#666',
  },
});
