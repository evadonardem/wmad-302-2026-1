/**
 * Providers - All global context providers wrapped here
 */
import React, { ReactNode } from 'react';
import { PaperProvider } from 'react-native-paper';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { MarketplaceProvider, useMarketplace } from '@/context/MarketplaceContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { theme, darkTheme } from '@/constants/theme';

function ThemedShell({ children }: { children: ReactNode }) {
  const { isDarkMode } = useMarketplace();
  const activeTheme = isDarkMode ? darkTheme : theme;

  return (
    <PaperProvider theme={activeTheme}>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <MarketplaceProvider>
        <ThemedShell>{children}</ThemedShell>
      </MarketplaceProvider>
    </ErrorBoundary>
  );
}
