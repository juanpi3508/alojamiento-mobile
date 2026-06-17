import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Confirmation'>;

export function ConfirmationScreen({ route, navigation }: Props) {
  const { reserva } = route.params;

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            ¡Reserva confirmada!
          </Text>
          <Text variant="displaySmall" style={styles.code}>
            {reserva.codigoReserva}
          </Text>
          <Text variant="bodyMedium" style={styles.muted}>
            Guarda este código. Estado: {reserva.estadoReserva}
          </Text>
          <Text variant="bodyMedium">
            {reserva.fechaInicio} → {reserva.fechaFin}
          </Text>
          <Text variant="titleMedium" style={styles.total}>
            Total: USD {reserva.totalReserva.toFixed(2)}
          </Text>
        </Card.Content>
      </Card>

      <Button mode="contained" onPress={() => navigation.popToTop()}>
        Volver al inicio
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 24,
    justifyContent: 'center',
    gap: 24,
  },
  card: { borderRadius: 12 },
  title: { fontWeight: '700', color: '#0078D4', marginBottom: 8 },
  code: { fontWeight: '700', letterSpacing: 2, marginVertical: 8 },
  muted: { color: '#666', marginBottom: 12 },
  total: { marginTop: 16, color: '#0078D4' },
});
