import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Card, IconButton, Text } from 'react-native-paper';
import {
  getAccommodationDetail,
  getRoomAvailability,
} from '../api/marketplace';
import { useCart } from '../context/CartContext';
import type { AccommodationDetail, RootStackParamList, RoomAvailability } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

interface RoomRow {
  tipoHabitacionGuid: string;
  tipoNombre: string;
  precioBase: number;
  moneda: string;
  capacidadAdultos: number;
  capacidadNinos: number;
  disponibles: number;
  imagen?: string | null;
}

export function DetailScreen({ route, navigation }: Props) {
  const { sucursalGuid, fechaInicio, fechaFin, numAdultos, numNinos } = route.params;
  const cart = useCart();
  const [detail, setDetail] = useState<AccommodationDetail | null>(null);
  const [availability, setAvailability] = useState<RoomAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [d, av] = await Promise.all([
        getAccommodationDetail(sucursalGuid, fechaInicio, fechaFin),
        getRoomAvailability(sucursalGuid, fechaInicio, fechaFin),
      ]);
      setDetail(d);
      setAvailability(av);

      try {
        cart.setContext({
          sucursalGuid,
          sucursalNombre: d.nombre,
          sucursalImagen: d.imagenPrincipalUrl ?? null,
          moneda: d.moneda ?? 'USD',
          fechaInicio,
          fechaFin,
          numAdultos,
          numNinos,
        });
      } catch {
        // carrito con otra sucursal/fechas — el usuario puede vaciarlo en checkout
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar el alojamiento');
    } finally {
      setLoading(false);
    }
  }, [sucursalGuid, fechaInicio, fechaFin, numAdultos, numNinos]);

  useEffect(() => {
    load();
  }, [load]);

  const rows: RoomRow[] = useMemo(() => {
    if (!detail?.tiposHabitacion) return [];
    const avMap = new Map(availability.map((a) => [a.tipoHabitacionGuid, a]));

    return detail.tiposHabitacion.map((t) => {
      const av = avMap.get(t.tipoHabitacionGuid);
      return {
        tipoHabitacionGuid: t.tipoHabitacionGuid,
        tipoNombre: t.nombre,
        precioBase: av?.precioBase ?? t.precioBase,
        moneda: detail.moneda ?? 'USD',
        capacidadAdultos: t.capacidadAdultos,
        capacidadNinos: t.capacidadNinos,
        disponibles: av?.disponibles ?? t.disponiblesEnRango ?? 0,
        imagen: t.imagenes?.[0] ?? null,
      };
    });
  }, [detail, availability]);

  const getQty = (guid: string) =>
    cart.items.find((i) => i.tipoHabitacionGuid === guid)?.cantidad ?? 0;

  const goCheckout = () => {
    if (cart.isEmpty) return;
    navigation.navigate('Checkout');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !detail) {
    return (
      <View style={styles.center}>
        <Text>{error ?? 'No se pudo cargar el alojamiento'}</Text>
        <Button onPress={load}>Reintentar</Button>
      </View>
    );
  }

  const hero = detail.imagenPrincipalUrl ?? detail.imagenes?.[0];

  return (
    <View style={styles.flex}>
      <ScrollView style={styles.container}>
        {hero ? (
          <Image source={{ uri: hero }} style={styles.hero} resizeMode="cover" />
        ) : (
          <View style={[styles.hero, styles.heroPlaceholder]} />
        )}

        <View style={styles.body}>
          <Text variant="labelMedium" style={styles.badge}>
            {detail.tipoAlojamiento ?? 'Alojamiento'}
          </Text>
          <Text variant="headlineSmall" style={styles.name}>
            {detail.nombre}
          </Text>
          {detail.ciudad ? (
            <Text variant="bodyMedium" style={styles.muted}>
              {detail.ciudad}
              {detail.pais ? `, ${detail.pais}` : ''}
            </Text>
          ) : null}
          <Text variant="bodySmall" style={styles.dates}>
            {fechaInicio} → {fechaFin} · {numAdultos} adultos
            {numNinos > 0 ? `, ${numNinos} niños` : ''}
          </Text>

          {detail.descripcionCompleta ? (
            <Text variant="bodyMedium" style={styles.desc}>
              {detail.descripcionCompleta}
            </Text>
          ) : null}

          <Text variant="titleMedium" style={styles.section}>
            Tipos de habitación
          </Text>

          {rows.map((row) => {
            const qty = getQty(row.tipoHabitacionGuid);
            const disabled = row.disponibles <= 0;
            return (
              <Card key={row.tipoHabitacionGuid} style={styles.roomCard}>
                <Card.Content>
                  <Text variant="titleSmall">{row.tipoNombre}</Text>
                  <Text variant="bodySmall" style={styles.muted}>
                    Hasta {row.capacidadAdultos} adultos · {row.disponibles} disponibles
                  </Text>
                  <Text variant="titleMedium" style={styles.price}>
                    {row.moneda} {row.precioBase.toFixed(2)} / noche
                  </Text>
                  <View style={styles.qtyRow}>
                    <IconButton
                      icon="minus"
                      disabled={disabled || qty <= 0}
                      onPress={() => cart.updateQuantity(row.tipoHabitacionGuid, qty - 1)}
                    />
                    <Text variant="titleMedium">{qty}</Text>
                    <IconButton
                      icon="plus"
                      disabled={disabled || qty >= row.disponibles}
                      onPress={() => {
                        if (qty === 0) {
                          cart.addItem({
                            tipoHabitacionGuid: row.tipoHabitacionGuid,
                            tipoNombre: row.tipoNombre,
                            precioBase: row.precioBase,
                            capacidadAdultos: row.capacidadAdultos,
                            capacidadNinos: row.capacidadNinos,
                            maxDisponibles: row.disponibles,
                            cantidad: 1,
                          });
                        } else {
                          cart.updateQuantity(row.tipoHabitacionGuid, qty + 1);
                        }
                      }}
                    />
                  </View>
                </Card.Content>
              </Card>
            );
          })}
        </View>
      </ScrollView>

      {!cart.isEmpty && (
        <View style={styles.footer}>
          <Text variant="bodyMedium">
            {cart.count} habitación(es) · {cart.context?.moneda}{' '}
            {cart.subtotal.toFixed(2)}
          </Text>
          <Button mode="contained" onPress={goCheckout}>
            Ir al checkout
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  hero: { width: '100%', height: 220 },
  heroPlaceholder: { backgroundColor: '#0078D4' },
  body: { padding: 16 },
  badge: { color: '#0078D4', marginBottom: 4 },
  name: { fontWeight: '700' },
  muted: { color: '#666' },
  dates: { marginTop: 8, color: '#444' },
  desc: { marginTop: 12, lineHeight: 22 },
  section: { marginTop: 20, marginBottom: 8, fontWeight: '600' },
  roomCard: { marginBottom: 12, borderRadius: 12 },
  price: { color: '#0078D4', marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 8,
  },
});
