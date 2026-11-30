/**
 * Profile Screen - Marketplace
 * Edit profile (PUT /users/{id}), Interactive Order Tracker & Receipts (GET /carts/user/{id}), Addresses, Dark Mode, Logout
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Card,
  Button,
  List,
  Avatar,
  Divider,
  Switch,
  Modal,
  Portal,
  TextInput as PaperTextInput,
  Chip,
  useTheme,
} from 'react-native-paper';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace, LocalOrder } from '@/context/MarketplaceContext';
import { productApi } from '@/services/productApi';
import { Cart } from '@/types/product';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { user, logout, updateProfile } = useAuth();
  const {
    wishlistIds,
    addresses,
    addAddress,
    removeAddress,
    setDefaultAddress,
    localOrders,
    isDarkMode,
    toggleDarkMode,
  } = useMarketplace();

  // Edit Profile Modal
  const [editVisible, setEditVisible] = useState<boolean>(false);
  const [firstName, setFirstName] = useState<string>(user?.firstName || '');
  const [lastName, setLastName] = useState<string>(user?.lastName || '');
  const [email, setEmail] = useState<string>(user?.email || '');
  const [savingProfile, setSavingProfile] = useState<boolean>(false);

  // Order History Modal
  const [ordersVisible, setOrdersVisible] = useState<boolean>(false);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(false);
  const [apiOrders, setApiOrders] = useState<Cart[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Cart | LocalOrder | null>(null);

  // Addresses Modal
  const [addressesVisible, setAddressesVisible] = useState<boolean>(false);
  const [newLabel, setNewLabel] = useState<string>('Office');
  const [newStreet, setNewStreet] = useState<string>('');
  const [newCity, setNewCity] = useState<string>('');
  const [newPostal, setNewPostal] = useState<string>('');

  const handleOpenEdit = () => {
    setFirstName(user?.firstName || '');
    setLastName(user?.lastName || '');
    setEmail(user?.email || '');
    setEditVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      Alert.alert('Validation Error', 'First name, last name, and email are required.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      });
      setEditVisible(false);
      Alert.alert('Profile Updated', 'Your profile details have been saved.');
    } catch (err) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Unable to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleOpenOrders = useCallback(async () => {
    setOrdersVisible(true);
    setSelectedOrder(null);
    setLoadingOrders(true);
    try {
      const apiUserId = user?.id && user.id <= 208 ? user.id : 1;
      const response = (await productApi.getUserCart(apiUserId)) as unknown as {
        carts?: Cart[];
      };
      setApiOrders(Array.isArray(response?.carts) ? response.carts : []);
    } catch {
      setApiOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [user?.id]);

  const handleAddAddress = () => {
    if (!newStreet.trim() || !newCity.trim()) {
      Alert.alert('Validation Error', 'Street and city are required.');
      return;
    }
    addAddress({
      label: newLabel.trim() || 'Other',
      recipientName: user ? `${user.firstName} ${user.lastName}` : 'Customer',
      phone: '+63 917 555 0199',
      street: newStreet.trim(),
      city: newCity.trim(),
      postalCode: newPostal.trim() || '2500',
      isDefault: false,
    });
    setNewStreet('');
    setNewCity('');
    setNewPostal('');
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const allOrders: (Cart | LocalOrder)[] = [...localOrders, ...apiOrders];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Top Banner */}
      <View
        style={{
          backgroundColor: theme.colors.primary,
          paddingTop: 48,
          paddingBottom: 24,
          paddingHorizontal: 16,
          alignItems: 'center',
        }}
      >
        <Avatar.Image
          size={76}
          source={{
            uri: user?.image || 'https://dummyjson.com/icon/emilys/128',
          }}
        />
        <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginTop: 10 }}>
          {user ? `${user.firstName} ${user.lastName}` : 'Marketplace Shopper'}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>
          @{user?.username || 'guest'} • {user?.email || 'shopper@marketplace.app'}
        </Text>
        <Button
          mode="contained-tonal"
          icon="account-edit"
          compact
          onPress={handleOpenEdit}
          style={{ marginTop: 12 }}
        >
          Edit Profile
        </Button>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {/* Quick Stats Row */}
        <Card
          style={{
            marginBottom: 16,
            backgroundColor: theme.colors.surface,
            borderRadius: 12,
            paddingVertical: 14,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.primary }}>
                {localOrders.length}
              </Text>
              <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>New Orders</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.primary }}>
                {wishlistIds.length}
              </Text>
              <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>Wishlist</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.primary }}>
                {addresses.length}
              </Text>
              <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>Addresses</Text>
            </View>
          </View>
        </Card>

        {/* Account Menu */}
        <Card style={{ backgroundColor: theme.colors.surface, borderRadius: 12, marginBottom: 16 }}>
          <List.Item
            title="Order History"
            description="Track past purchases and order receipts"
            left={(props) => <List.Icon {...props} icon="package-variant-closed" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={handleOpenOrders}
          />
          <Divider />
          <List.Item
            title="Shipping Addresses"
            description={`${addresses.length} saved delivery locations`}
            left={(props) => <List.Icon {...props} icon="map-marker-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => setAddressesVisible(true)}
          />
          <Divider />
          <List.Item
            title="Dark Mode"
            description={isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => <Switch value={isDarkMode} onValueChange={toggleDarkMode} />}
          />
        </Card>

        <Button
          mode="outlined"
          icon="logout"
          textColor={theme.colors.error}
          onPress={handleLogout}
          style={{ borderColor: theme.colors.error }}
        >
          Sign Out
        </Button>
      </ScrollView>

      {/* Modals */}
      <Portal>
        {/* Edit Profile Modal */}
        <Modal
          visible={editVisible}
          onDismiss={() => setEditVisible(false)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            margin: 20,
            padding: 20,
            borderRadius: 16,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Edit Profile</Text>
          <PaperTextInput
            mode="outlined"
            label="First Name"
            value={firstName}
            onChangeText={setFirstName}
            style={{ marginBottom: 10 }}
          />
          <PaperTextInput
            mode="outlined"
            label="Last Name"
            value={lastName}
            onChangeText={setLastName}
            style={{ marginBottom: 10 }}
          />
          <PaperTextInput
            mode="outlined"
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{ marginBottom: 14 }}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Button onPress={() => setEditVisible(false)}>Cancel</Button>
            <Button mode="contained" loading={savingProfile} onPress={handleSaveProfile}>
              Save Changes
            </Button>
          </View>
        </Modal>

        {/* Order History Modal */}
        <Modal
          visible={ordersVisible}
          onDismiss={() => setOrdersVisible(false)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            margin: 16,
            padding: 18,
            borderRadius: 16,
            maxHeight: '80%',
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 12 }}>
            {selectedOrder ? `Order #${selectedOrder.id} Details` : 'Order History'}
          </Text>
          {loadingOrders ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ margin: 24 }} />
          ) : selectedOrder ? (
            <ScrollView>
              {'status' in selectedOrder && (
                <Chip icon="truck-delivery" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>
                  {selectedOrder.status}
                </Chip>
              )}
              {selectedOrder.products.map((prod, idx) => (
                <View
                  key={`${prod.id}-${idx}`}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingVertical: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.colors.outlineVariant,
                  }}
                >
                  <Text style={{ flex: 1, marginRight: 8 }}>
                    {prod.quantity} × {prod.title}
                  </Text>
                  <Text style={{ fontWeight: '700' }}>
                    ${(prod.discountedTotal || prod.total).toFixed(2)}
                  </Text>
                </View>
              ))}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: 12,
                }}
              >
                <Text style={{ fontWeight: '700' }}>Order Total</Text>
                <Text style={{ fontWeight: '800', color: theme.colors.primary }}>
                  ${selectedOrder.discountedTotal.toFixed(2)}
                </Text>
              </View>
              <Button mode="text" onPress={() => setSelectedOrder(null)} style={{ marginTop: 12 }}>
                ← Back to All Orders
              </Button>
            </ScrollView>
          ) : allOrders.length === 0 ? (
            <Text style={{ color: theme.colors.onSurfaceVariant, marginVertical: 16 }}>
              No orders found yet.
            </Text>
          ) : (
            <ScrollView>
              {allOrders.map((ord, idx) => (
                <Card
                  key={`ord-${ord.id}-${idx}`}
                  style={{ marginBottom: 10, padding: 12 }}
                  onPress={() => setSelectedOrder(ord)}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontWeight: '700' }}>Order #{ord.id}</Text>
                    <Text style={{ fontWeight: '700', color: theme.colors.primary }}>
                      ${ord.discountedTotal.toFixed(2)}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                    {ord.totalProducts} products ({ord.totalQuantity} items) • Tap for details
                  </Text>
                </Card>
              ))}
            </ScrollView>
          )}
          <Button onPress={() => setOrdersVisible(false)} style={{ marginTop: 8 }}>
            Close
          </Button>
        </Modal>

        {/* Shipping Addresses Modal */}
        <Modal
          visible={addressesVisible}
          onDismiss={() => setAddressesVisible(false)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            margin: 16,
            padding: 18,
            borderRadius: 16,
            maxHeight: '85%',
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 10 }}>
            Saved Addresses
          </Text>
          <ScrollView>
            {addresses.map((addr) => (
              <Card key={addr.id} style={{ marginBottom: 10, padding: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '700' }}>
                    {addr.label} {addr.isDefault ? '(Default)' : ''}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {!addr.isDefault && (
                      <Button compact onPress={() => setDefaultAddress(addr.id)}>
                        Set Default
                      </Button>
                    )}
                    <Button compact textColor={theme.colors.error} onPress={() => removeAddress(addr.id)}>
                      Delete
                    </Button>
                  </View>
                </View>
                <Text style={{ fontSize: 13, marginTop: 4 }}>
                  {addr.street}, {addr.city} {addr.postalCode}
                </Text>
              </Card>
            ))}

            <Divider style={{ marginVertical: 12 }} />
            <Text style={{ fontWeight: '700', marginBottom: 8 }}>Add New Address</Text>
            <PaperTextInput
              mode="outlined"
              label="Label (e.g. Home, Office)"
              value={newLabel}
              onChangeText={setNewLabel}
              style={{ marginBottom: 8 }}
            />
            <PaperTextInput
              mode="outlined"
              label="Street / Barangay"
              value={newStreet}
              onChangeText={setNewStreet}
              style={{ marginBottom: 8 }}
            />
            <PaperTextInput
              mode="outlined"
              label="City / Province"
              value={newCity}
              onChangeText={setNewCity}
              style={{ marginBottom: 8 }}
            />
            <PaperTextInput
              mode="outlined"
              label="Postal Code"
              value={newPostal}
              onChangeText={setNewPostal}
              style={{ marginBottom: 10 }}
            />
            <Button mode="contained-tonal" onPress={handleAddAddress}>
              Add Address
            </Button>
          </ScrollView>
          <Button onPress={() => setAddressesVisible(false)} style={{ marginTop: 8 }}>
            Close
          </Button>
        </Modal>
      </Portal>
    </View>
  );
}
