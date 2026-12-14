import { Alert, Platform, type AlertButton } from 'react-native';

export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const alertMessage = message ? `${title}\n\n${message}` : title;
  const cancelButton = buttons?.find((button) => button.style === 'cancel');
  const actionButtons = buttons?.filter((button) => button.onPress) ?? [];

  if (cancelButton && actionButtons.length > 0) {
    if (window.confirm(alertMessage)) {
      actionButtons[actionButtons.length - 1].onPress?.();
    }
    return;
  }

  window.alert(alertMessage);
  actionButtons[0]?.onPress?.();
}
