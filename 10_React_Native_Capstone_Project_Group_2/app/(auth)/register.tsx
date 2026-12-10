import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from './styles';

export default function RegisterScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <View style={styles.logoMark}>
            <MaterialCommunityIcons name="leaf" size={32} color="#F7F5EF" />
          </View>
          <Text style={styles.appName}>morrow</Text>
          <Text style={styles.tagline}>Good finds, daily.</Text>
        </View>

        <Card style={styles.card} elevation={3}>
          <Card.Content style={styles.cardContent}>
            <Text style={styles.title}>Account creation unavailable</Text>
            <Text style={styles.subtitle}>
              The demo service does not support creating accounts. Sign in with the demo account instead.
            </Text>
            <Button
              mode="contained"
              onPress={() => router.replace('/(auth)/login')}
              style={styles.loginButton}
              contentStyle={styles.buttonContent}
            >
              Back to sign in
            </Button>
          </Card.Content>
        </Card>
      </View>
    </View>
  );
}
