import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5EF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F5EF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: '#717970',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: '#1E2A25',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#717970',
    marginTop: 8,
    textAlign: 'center',
  },
  browseButton: {
    marginTop: 24,
    borderRadius: 15,
    height: 52,
  },
  buttonContent: {
    paddingHorizontal: 32,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  listContent: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 250,
  },
  header: {
    paddingHorizontal: 4,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: '#1E2A25',
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFEFA',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#ECE9E0',
    padding: 12,
    alignItems: 'center',
  },
  itemImage: {
    width: 82,
    height: 82,
    borderRadius: 13,
    marginRight: 12,
    backgroundColor: '#F1F0E9',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#24352D',
    marginBottom: 4,
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  itemCurrentPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#214C3D',
  },
  itemOriginalPrice: {
    fontSize: 12,
    color: '#9E9E9E',
    textDecorationLine: 'line-through',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E2A25',
    minWidth: 24,
    textAlign: 'center',
  },
  separator: {
    height: 10,
  },
  summaryContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFEFA',
    borderTopWidth: 1,
    borderTopColor: '#E8E5DC',
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 30,
    elevation: 5,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#717970',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#24352D',
  },
  discountValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#55724F',
  },
  summaryRowDivider: {
    height: 1,
    backgroundColor: '#E8E5DC',
    marginVertical: 10,
  },
  summaryRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summaryLabelTotal: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E2A25',
  },
  summaryValueTotal: {
    fontSize: 19,
    fontWeight: '800',
    color: '#214C3D',
  },
  checkoutButton: {
    borderRadius: 15,
    height: 52,
  },
});
