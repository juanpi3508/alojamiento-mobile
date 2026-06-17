import { ApolloProvider } from '@apollo/client/react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { apolloClient } from './src/graphql/client';
import { CartProvider } from './src/context/CartContext';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { ConfirmationScreen } from './src/screens/ConfirmationScreen';
import { DetailScreen } from './src/screens/DetailScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { theme } from './src/theme';
import type { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <ApolloProvider client={apolloClient}>
        <PaperProvider theme={theme}>
          <CartProvider>
            <NavigationContainer>
              <Stack.Navigator
                screenOptions={{
                  headerStyle: { backgroundColor: '#0078D4' },
                  headerTintColor: '#fff',
                  headerTitleStyle: { fontWeight: '600' },
                }}
              >
                <Stack.Screen
                  name="Home"
                  component={HomeScreen}
                  options={{ title: 'Hotel Las Velas' }}
                />
                <Stack.Screen
                  name="Detail"
                  component={DetailScreen}
                  options={{ title: 'Detalle' }}
                />
                <Stack.Screen
                  name="Checkout"
                  component={CheckoutScreen}
                  options={{ title: 'Checkout' }}
                />
                <Stack.Screen
                  name="Confirmation"
                  component={ConfirmationScreen}
                  options={{ title: 'Confirmación', headerLeft: () => null }}
                />
              </Stack.Navigator>
            </NavigationContainer>
            <StatusBar style="light" />
          </CartProvider>
        </PaperProvider>
      </ApolloProvider>
    </SafeAreaProvider>
  );
}
