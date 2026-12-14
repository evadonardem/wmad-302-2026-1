import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import {
  Avatar,
  Button,
  Card,
  Dialog,
  Divider,
  IconButton,
  List,
  Portal,
  Switch,
  TextInput,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { productApi } from '@/services/productApi';
import { Cart, Product } from '@/types/product';
import { favoritesStorage, profileStorage } from '@/utils/storage';
import { styles } from './profileStyles';
import { showAlert } from '@/utils/alerts';

type ProfileDialog = 'edit' | 'orders' | 'addresses' | 'payments' | 'settings' | 'wishlist' | null;
type ProfileSettings = { notifications: boolean; darkMode: boolean };

export default function ProfileScreen() {
  const { user, logout, isAuthenticated, updateProfile } = useAuth();
  const [dialog, setDialog] = useState<ProfileDialog>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [entry, setEntry] = useState('');
  const [addresses, setAddresses] = useState<string[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
  const [settings, setSettings] = useState<ProfileSettings>({ notifications: true, darkMode: false });
  const [orders, setOrders] = useState<Cart[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      profileStorage.getAddresses(),
      profileStorage.getPaymentMethods(),
      profileStorage.getSettings(),
    ]).then(([savedAddresses, savedPayments, savedSettings]) => {
      setAddresses(savedAddresses);
      setPaymentMethods(savedPayments);
      setSettings(savedSettings);
    }).catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load profile settings');
    });
  }, []);

  useEffect(() => {
    if (error) {
      showAlert('Profile', error);
      setError(null);
    }
  }, [error]);

  const handleLogout = () => {
    showAlert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => { void logout(); } },
    ]);
  };

  const handleEditProfile = () => {
    setFirstName(user?.firstName ?? '');
    setLastName(user?.lastName ?? '');
    setEmail(user?.email ?? '');
    setDialog('edit');
  };

  const saveProfile = async () => {
    if (!firstName.trim() || !lastName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showAlert('Invalid profile', 'Enter your first name, last name, and a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      });
      setDialog(null);
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Could not update your profile');
    } finally {
      setLoading(false);
    }
  };

  const handleOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      setOrders(await productApi.getUserCarts(user.id));
      setDialog('orders');
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load your order history');
    } finally {
      setLoading(false);
    }
  };

  const handleWishlist = async () => {
    setLoading(true);
    try {
      const ids = await favoritesStorage.getIds();
      const products = await Promise.all(ids.map((id) => productApi.getProductById(id)));
      setWishlist(products);
      setDialog('wishlist');
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load your wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeWishlistProduct = async (productId: number) => {
    try {
      await favoritesStorage.removeId(productId);
      setWishlist((current) => current.filter((product) => product.id !== productId));
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Could not update your wishlist');
    }
  };

  const addEntry = async (type: 'address' | 'payment') => {
    const value = entry.trim();
    if (!value) {
      showAlert('Required', type === 'address' ? 'Enter a delivery address.' : 'Enter a payment method name.');
      return;
    }
    try {
      if (type === 'address') {
        const next = [...addresses, value];
        await profileStorage.setAddresses(next);
        setAddresses(next);
      } else {
        const next = [...paymentMethods, value];
        await profileStorage.setPaymentMethods(next);
        setPaymentMethods(next);
      }
      setEntry('');
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this item');
    }
  };

  const removeEntry = async (type: 'address' | 'payment', index: number) => {
    try {
      if (type === 'address') {
        const next = addresses.filter((_, itemIndex) => itemIndex !== index);
        await profileStorage.setAddresses(next);
        setAddresses(next);
      } else {
        const next = paymentMethods.filter((_, itemIndex) => itemIndex !== index);
        await profileStorage.setPaymentMethods(next);
        setPaymentMethods(next);
      }
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Could not remove this item');
    }
  };

  const saveSettings = async (next: ProfileSettings) => {
    setSettings(next);
    try {
      await profileStorage.setSettings(next);
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save settings');
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.notLoggedIn}>Please log in to view profile</Text>
      </View>
    );
  }

  const orderTotal = orders.reduce((sum, order) => sum + order.discountedTotal, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar.Image
          size={88}
          source={{ uri: user?.image || 'https://via.placeholder.com/150' }}
          style={styles.avatar}
        />
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
          <Text style={styles.username}>@{user?.username}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{orders.length}</Text>
          <Text style={styles.statLabel}>Orders loaded</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>${orderTotal.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Order total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{wishlist.length}</Text>
          <Text style={styles.statLabel}>Wishlist</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Card style={styles.menuCard} elevation={1}>
          <List.Section>
            <List.Item
              title="My Orders"
              description="Track and manage orders"
              left={(props) => <MaterialCommunityIcons name="package-variant" size={24} color="#214C3D" style={props.style} />}
              right={(props) => <MaterialCommunityIcons name="chevron-right" size={24} color="#717970" style={props.style} />}
              onPress={() => { void handleOrders(); }}
            />
            <Divider style={styles.divider} />
            <List.Item
              title="Wishlist"
              description="Saved items for later"
              left={(props) => <MaterialCommunityIcons name="heart" size={24} color="#C96545" style={props.style} />}
              right={(props) => <MaterialCommunityIcons name="chevron-right" size={24} color="#717970" style={props.style} />}
              onPress={() => { void handleWishlist(); }}
            />
            <Divider style={styles.divider} />
            <List.Item
              title="Addresses"
              description="Manage delivery addresses"
              left={(props) => <MaterialCommunityIcons name="map-marker" size={24} color="#214C3D" style={props.style} />}
              right={(props) => <MaterialCommunityIcons name="chevron-right" size={24} color="#717970" style={props.style} />}
              onPress={() => setDialog('addresses')}
            />
            <Divider style={styles.divider} />
            <List.Item
              title="Payment Methods"
              description="Manage payment options"
              left={(props) => <MaterialCommunityIcons name="credit-card" size={24} color="#214C3D" style={props.style} />}
              right={(props) => <MaterialCommunityIcons name="chevron-right" size={24} color="#717970" style={props.style} />}
              onPress={() => setDialog('payments')}
            />
          </List.Section>
        </Card>
      </View>

      <View style={styles.section}>
        <Card style={styles.menuCard} elevation={1}>
          <List.Section>
            <List.Item
              title="Edit Profile"
              description="Update your information"
              left={(props) => <MaterialCommunityIcons name="account-edit" size={24} color="#214C3D" style={props.style} />}
              right={(props) => <MaterialCommunityIcons name="chevron-right" size={24} color="#717970" style={props.style} />}
              onPress={handleEditProfile}
            />
            <Divider style={styles.divider} />
            <List.Item
              title="Settings"
              description="Notifications and display"
              left={(props) => <MaterialCommunityIcons name="cog" size={24} color="#214C3D" style={props.style} />}
              right={(props) => <MaterialCommunityIcons name="chevron-right" size={24} color="#717970" style={props.style} />}
              onPress={() => setDialog('settings')}
            />
          </List.Section>
        </Card>
      </View>

      <View style={styles.logoutContainer}>
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={styles.logoutButton}
          contentStyle={styles.logoutButtonContent}
          icon="logout"
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </Button>
      </View>

      <View style={styles.version}>
        <Text style={styles.versionText}>Marketplace v1.0.0</Text>
      </View>

      <Portal>
        <Dialog visible={dialog !== null} onDismiss={() => setDialog(null)}>
          <Dialog.Title>
            {dialog === 'edit' ? 'Edit Profile'
              : dialog === 'orders' ? 'Order History'
                : dialog === 'addresses' ? 'Delivery Addresses'
                  : dialog === 'payments' ? 'Payment Options'
                    : dialog === 'settings' ? 'Settings'
                      : 'Wishlist'}
          </Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 24 }}>
              {dialog === 'edit' && (
                <>
                  <TextInput label="First name" value={firstName} onChangeText={setFirstName} mode="outlined" />
                  <TextInput label="Last name" value={lastName} onChangeText={setLastName} mode="outlined" style={{ marginTop: 12 }} />
                  <TextInput label="Email" value={email} onChangeText={setEmail} mode="outlined" keyboardType="email-address" autoCapitalize="none" style={{ marginTop: 12 }} />
                </>
              )}
              {dialog === 'orders' && (orders.length ? orders.map((order) => (
                <List.Item
                  key={order.id}
                  title={`Order #${order.id}`}
                  description={`${order.totalQuantity} items · ${order.totalProducts} products`}
                  right={() => <Text style={{ alignSelf: 'center', color: '#214C3D' }}>${order.discountedTotal.toFixed(2)}</Text>}
                />
              )) : <Text style={{ paddingVertical: 16 }}>No orders found.</Text>)}
              {(dialog === 'addresses' || dialog === 'payments') && (
                <>
                  {(dialog === 'addresses' ? addresses : paymentMethods).map((value, index) => (
                    <List.Item
                      key={`${value}-${index}`}
                      title={value}
                      right={() => (
                        <IconButton
                          icon="delete-outline"
                          accessibilityLabel="Remove"
                          onPress={() => { void removeEntry(dialog === 'addresses' ? 'address' : 'payment', index); }}
                        />
                      )}
                    />
                  ))}
                  {(dialog === 'addresses' ? addresses : paymentMethods).length === 0 && (
                    <Text style={{ paddingVertical: 12 }}>Nothing saved yet.</Text>
                  )}
                  <TextInput
                    label={dialog === 'addresses' ? 'New delivery address' : 'Payment option name'}
                    value={entry}
                    onChangeText={setEntry}
                    mode="outlined"
                    multiline={dialog === 'addresses'}
                    style={{ marginTop: 12 }}
                  />
                  {dialog === 'payments' && (
                    <Text style={{ marginTop: 8, color: '#717970' }}>
                      Save payment option names only. Do not enter card numbers or security codes.
                    </Text>
                  )}
                  <Button
                    mode="contained"
                    onPress={() => { void addEntry(dialog === 'addresses' ? 'address' : 'payment'); }}
                    style={{ marginTop: 12 }}
                  >
                    Add
                  </Button>
                </>
              )}
              {dialog === 'settings' && (
                <>
                  <List.Item
                    title="Notifications"
                    description="Receive order and deal updates"
                    right={() => <Switch value={settings.notifications} onValueChange={(value) => { void saveSettings({ ...settings, notifications: value }); }} />}
                  />
                  <List.Item
                    title="Dark mode preference"
                    description="Save preference for a future theme update"
                    right={() => <Switch value={settings.darkMode} onValueChange={(value) => { void saveSettings({ ...settings, darkMode: value }); }} />}
                  />
                </>
              )}
              {dialog === 'wishlist' && (wishlist.length ? wishlist.map((product) => (
                <List.Item
                  key={product.id}
                  title={product.title}
                  description={`$${product.price.toFixed(2)}`}
                  left={() => <Avatar.Image size={40} source={{ uri: product.thumbnail }} />}
                  right={() => (
                    <IconButton
                      icon="delete-outline"
                      accessibilityLabel="Remove from wishlist"
                      onPress={() => { void removeWishlistProduct(product.id); }}
                    />
                  )}
                />
              )) : <Text style={{ paddingVertical: 16 }}>Your wishlist is empty.</Text>)}
            </ScrollView>
          </Dialog.ScrollArea>
          {dialog === 'edit' && (
            <Dialog.Actions>
              <Button onPress={() => setDialog(null)}>Cancel</Button>
              <Button onPress={() => { void saveProfile(); }} loading={loading} disabled={loading}>Save</Button>
            </Dialog.Actions>
          )}
          {dialog !== 'edit' && <Dialog.Actions><Button onPress={() => setDialog(null)}>Done</Button></Dialog.Actions>}
        </Dialog>
      </Portal>
    </ScrollView>
  );
}
