import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5EF',
  },
  content: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 100,
  },
  pageHeading: {
    marginBottom: 18,
  },
  eyebrow: {
    color: '#9A745E',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  pageTitle: {
    color: '#1E2A25',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  pageSubtitle: {
    color: '#717970',
    fontSize: 13,
    marginTop: 4,
  },
  searchBarContainer: {
    marginBottom: 22,
  },
  searchInput: {
    height: 56,
    backgroundColor: '#FFFEFA',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E5E2D9',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#1E2A25',
  },
  clearButton: {
    padding: 8,
  },
  filterSection: {
    marginBottom: 19,
  },
  sortSection: {
    marginBottom: 21,
  },
  priceRange: {
    flexDirection: 'row',
    gap: 12,
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#FFFEFA',
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#34433A',
    marginBottom: 10,
  },
  filterList: {
    paddingRight: 4,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E3E0D7',
    backgroundColor: '#FFFEFA',
  },
  filterChipSelected: {
    backgroundColor: '#214C3D',
    borderColor: '#214C3D',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5D6A61',
    textTransform: 'capitalize',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E3E0D7',
    backgroundColor: '#FFFEFA',
  },
  sortChipSelected: {
    backgroundColor: '#E3E9D9',
    borderColor: '#C6D4C1',
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667269',
  },
  sortChipTextSelected: {
    color: '#214C3D',
  },
  resultsSection: {
    marginTop: 7,
  },
  resultsTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1E2A25',
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  resultsList: {
    paddingBottom: 20,
  },
  resultCard: {
    marginBottom: 10,
  },
  card: {
    borderRadius: 18,
    backgroundColor: '#FFFEFA',
    borderWidth: 1,
    borderColor: '#ECE9E0',
    overflow: 'hidden',
  },
  resultContent: {
    flexDirection: 'row',
    padding: 13,
  },
  resultImage: {
    width: 92,
    height: 92,
    borderRadius: 13,
    marginRight: 14,
    backgroundColor: '#F1F0E9',
  },
  resultInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  resultCategory: {
    fontSize: 9,
    color: '#9A745E',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#24352D',
    marginBottom: 4,
  },
  resultPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#214C3D',
  },
  originalPrice: {
    fontSize: 12,
    color: '#9E9E9E',
    textDecorationLine: 'line-through',
  },
  resultDetails: {
    fontSize: 11,
    color: '#798078',
  },
  loadingCenter: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyState: {
    paddingVertical: 50,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#34433A',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#798078',
    marginTop: 5,
  },
  separator: {
    height: 8,
  },
});
