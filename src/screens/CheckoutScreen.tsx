import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, Text, TextInput } from 'react-native-paper';
import { crearReserva } from '../api/marketplace';
import { useCart } from '../context/CartContext';
import type { CrearReservaPublicRequest, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export function CheckoutScreen({ navigation }: Props) {
  const cart = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tipoIdentificacion, setTipoIdentificacion] = useState('CED');
  const [numeroIdentificacion, setNumeroIdentificacion] = useState('');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [tarjeta, setTarjeta] = useState('');
  const [expiracion, setExpiracion] = useState('');

  if (!cart.context || cart.isEmpty) {
    return (
      <View style={styles.center}>
        <Text>Tu carrito está vacío.</Text>
        <Button onPress={() => navigation.navigate('Home')}>Volver al inicio</Button>
      </View>
    );
  }

  const validate = (): string | null => {
    if (!numeroIdentificacion.trim()) return 'Ingresa el número de identificación';
    if (!nombres.trim()) return 'Ingresa tus nombres';
    if (!apellidos.trim()) return 'Ingresa tus apellidos';
    if (!correo.includes('@')) return 'Ingresa un correo válido';
    if (!telefono.trim()) return 'Ingresa tu teléfono';
    if (!direccion.trim()) return 'Ingresa tu dirección';
    if (tarjeta.replace(/\s/g, '').length < 13) return 'Ingresa los datos de tarjeta (simulado)';
    if (!/^\d{2}\/\d{2}$/.test(expiracion.trim())) return 'Expiración MM/AA';
    return null;
  };

  const submit = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);

    const ctx = cart.context!;
    const body: CrearReservaPublicRequest = {
      sucursalGuid: ctx.sucursalGuid,
      fechaInicio: ctx.fechaInicio,
      fechaFin: ctx.fechaFin,
      origenCanalReserva: 'APP_MOVIL',
      cliente: {
        tipoIdentificacion,
        numeroIdentificacion: numeroIdentificacion.trim(),
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        correo: correo.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
      },
      habitaciones: cart.items.map((i) => ({
        tipoHabitacionGuid: i.tipoHabitacionGuid,
        numHabitaciones: i.cantidad,
        numAdultos: ctx.numAdultos,
        numNinos: ctx.numNinos,
      })),
    };

    try {
      const reserva = await crearReserva(body);
      cart.clear();
      navigation.replace('Confirmation', { reserva });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar la reserva');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        Confirma tu reserva
      </Text>
      <Text variant="bodyMedium" style={styles.muted}>
        {cart.context.sucursalNombre} · {cart.noches} noche(s)
      </Text>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">Resumen</Text>
          {cart.items.map((i) => (
            <Text key={i.tipoHabitacionGuid} variant="bodyMedium">
              {i.cantidad}× {i.tipoNombre} — {cart.context!.moneda}{' '}
              {(i.precioBase * i.cantidad * cart.noches).toFixed(2)}
            </Text>
          ))}
          <Divider style={styles.divider} />
          <Text variant="titleMedium">
            Total: {cart.context.moneda} {cart.subtotal.toFixed(2)}
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">Datos del huésped</Text>
          <TextInput
            label="Tipo ID (CED / PAS / RUC)"
            value={tipoIdentificacion}
            onChangeText={setTipoIdentificacion}
            style={styles.input}
          />
          <TextInput
            label="Número de identificación"
            value={numeroIdentificacion}
            onChangeText={setNumeroIdentificacion}
            style={styles.input}
          />
          <TextInput label="Nombres" value={nombres} onChangeText={setNombres} style={styles.input} />
          <TextInput
            label="Apellidos"
            value={apellidos}
            onChangeText={setApellidos}
            style={styles.input}
          />
          <TextInput
            label="Correo"
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          <TextInput
            label="Teléfono"
            value={telefono}
            onChangeText={setTelefono}
            keyboardType="phone-pad"
            style={styles.input}
          />
          <TextInput
            label="Dirección"
            value={direccion}
            onChangeText={setDireccion}
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">Pago (simulado)</Text>
          <TextInput
            label="Número de tarjeta"
            value={tarjeta}
            onChangeText={setTarjeta}
            keyboardType="number-pad"
            style={styles.input}
          />
          <TextInput
            label="Expiración MM/AA"
            value={expiracion}
            onChangeText={setExpiracion}
            placeholder="12/28"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        mode="contained"
        onPress={submit}
        loading={submitting}
        disabled={submitting}
        style={styles.submit}
      >
        Confirmar reserva
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontWeight: '700' },
  muted: { color: '#666', marginBottom: 16 },
  card: { marginBottom: 12, borderRadius: 12 },
  divider: { marginVertical: 8 },
  input: { marginBottom: 8, backgroundColor: '#fff' },
  error: { color: '#B00020', marginBottom: 8 },
  submit: { marginTop: 8 },
});
