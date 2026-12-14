import AsyncStorage from '@react-native-async-storage/async-storage';
import { cartStorage, favoritesStorage, clearAllStorage } from '@/utils/storage';

describe('Storage Utilities', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('adds, updates, and removes items in cartStorage', async () => {
    await cartStorage.addItem({
      productId: 1,
      title: 'Phone',
      thumbnail: 'img.png',
      price: 299,
      discountPercentage: 5,
      quantity: 1,
      stock: 10,
    });

    let items = await cartStorage.getCart();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);

    await cartStorage.updateQuantity(1, 3);
    items = await cartStorage.getCart();
    expect(items[0].quantity).toBe(3);

    await cartStorage.removeItem(1);
    items = await cartStorage.getCart();
    expect(items).toHaveLength(0);
  });

  it('toggles wishlist IDs in favoritesStorage', async () => {
    await favoritesStorage.setIds([5]);
    const added = await favoritesStorage.toggleId(9);
    expect(added).toBe(true);

    const ids = await favoritesStorage.getIds();
    expect(ids).toEqual([5, 9]);

    const removed = await favoritesStorage.toggleId(5);
    expect(removed).toBe(false);
    expect(await favoritesStorage.getIds()).toEqual([9]);
  });

  it('clears all storage keys', async () => {
    await favoritesStorage.setIds([1, 2]);
    await clearAllStorage();
    expect(await favoritesStorage.getIds()).toEqual([]);
  });
});
