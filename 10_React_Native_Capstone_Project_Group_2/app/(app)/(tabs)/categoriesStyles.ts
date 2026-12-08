/**
 * Categories Screen Styles
 */
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5EF',
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 100,
  },
  heading: {
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 18,
  },
  eyebrow: {
    color: '#9A745E',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  pageTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1E2A25',
    marginBottom: 2,
  },
  pageSubtitle: {
    fontSize: 13,
    color: '#717970',
    marginBottom: 20,
  },
  gridWrapper: {
    justifyContent: 'space-between',
    maxWidth: 1000,
    alignSelf: 'center',
  },
  gridContent: {
    paddingBottom: 20,
  },
  categoryCard: {
    width: '48.5%',
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    backgroundColor: '#FFFEFA',
    height: '100%',
    borderWidth: 1,
    borderColor: '#ECE9E0',
  },
  cardContent: {
    padding: 17,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E3E9D9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#24352D',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 12,
    color: '#798078',
  },
  separator: {
    height: 8,
    width: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#717970',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#B94A3B',
    textAlign: 'center',
  },
});