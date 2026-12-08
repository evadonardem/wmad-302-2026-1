import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5EF',
  },
  content: {
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    color: '#B94A3B',
    fontSize: 16,
    textAlign: 'center',
  },
  heroImage: {
    width: '100%',
    height: 320,
    backgroundColor: '#FFFEFA',
  },
  gallery: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  productHeader: {
    padding: 20,
  },
  category: {
    color: '#214C3D',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  title: {
    color: '#1E2A25',
    fontSize: 24,
    lineHeight: 30,
    marginTop: 4,
  },
  brand: {
    color: '#717970',
    marginTop: 4,
  },
  rating: {
    color: '#717970',
    marginTop: 10,
  },
  priceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  price: {
    color: '#214C3D',
    fontSize: 24,
    fontWeight: '700',
  },
  originalPrice: {
    color: '#9BA198',
    fontSize: 16,
    textDecorationLine: 'line-through',
  },
  addButton: {
    marginTop: 16,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFEFA',
  },
  bodyText: {
    color: '#4C5B51',
    lineHeight: 22,
    marginTop: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  review: {
    marginTop: 16,
  },
  reviewHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  reviewer: {
    flex: 1,
  },
  reviewerName: {
    color: '#1E2A25',
    fontWeight: '600',
  },
  reviewRating: {
    color: '#717970',
    fontSize: 12,
    marginTop: 2,
  },
  reviewDivider: {
    marginTop: 16,
  },
});
