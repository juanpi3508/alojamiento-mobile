import { NativeStackScreenProps } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { searchAccommodations } from '../api/marketplace';
import { env } from '../config/env';
import { addDays, formatDateISO, useCart } from '../context/CartContext';
import type { AccommodationSummary, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const [hoteles, setHoteles] = useState<AccommodationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [sucursalGuid, setSucursalGuid] = useState('');
  const [fechaEntrada, setFechaEntrada] = useState(addDays(new Date(), 1));
  const [fechaSalida, setFechaSalida] = useState(addDays(new Date(), 2));
  const [adultos, setAdultos] = useState(2);
  const [ninos, setNinos] = useState(0);
  const [showEntrada, setShowEntrada] = useState(false);
  const [showSalida, setShowSalida] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHoteles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await searchAccommodations({ pagina: 1, limite: 50 });
      setHoteles(items);
      if (items.length > 0 && !sucursalGuid) {
        setSucursalGuid(items[0].sucursalGuid);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar hoteles');
    } finally {
      setLoading(false);
    }
  }, [sucursalGuid]);

  useEffect(() => {
    loadHoteles();
  }, [loadHoteles]);

  const onSearch = () => {
    if (!sucursalGuid) {
      setError('Selecciona un hotel');
      return;
    }
    if (fechaSalida <= fechaEntrada) {
      setError('La fecha de salida debe ser posterior a la entrada');
      return;
    }
    navigation.navigate('Detail', {
      sucursalGuid,
      fechaInicio: formatDateISO(fechaEntrada),
      fechaFin: formatDateISO(fechaSalida),
      numAdultos: adultos,
      numNinos: ninos,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Image source={{ uri: env.hotelLogoUrl }} style={styles.logo} resizeMode="contain" />
        <Text variant="headlineMedium" style={styles.title}>
          Hotel Las Velas
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Encuentra la sucursal perfecta y reserva en minutos.
        </Text>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          {loading ? (
            <ActivityIndicator />
          ) : (
            <>
              <Text variant="labelLarge" style={styles.label}>
                Hotel / Sucursal
              </Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={sucursalGuid}
                  onValueChange={(v) => setSucursalGuid(String(v))}
                >
                  {hoteles.map((h) => (
                    <Picker.Item
                      key={h.sucursalGuid}
                      label={`${h.nombre}${h.ciudad ? ` — ${h.ciudad}` : ''}`}
                      value={h.sucursalGuid}
                    />
                  ))}
                </Picker>
              </View>

              <Button mode="outlined" onPress={() => setShowEntrada(true)} style={styles.dateBtn}>
                Entrada: {formatDateISO(fechaEntrada)}
              </Button>
              {showEntrada && (
                <DateTimePicker
                  value={fechaEntrada}
                  mode="date"
                  minimumDate={new Date()}
                  onChange={(_, d) => {
                    setShowEntrada(Platform.OS === 'ios');
                    if (d) {
                      setFechaEntrada(d);
                      if (d >= fechaSalida) setFechaSalida(addDays(d, 1));
                    }
                  }}
                />
              )}

              <Button mode="outlined" onPress={() => setShowSalida(true)} style={styles.dateBtn}>
                Salida: {formatDateISO(fechaSalida)}
              </Button>
              {showSalida && (
                <DateTimePicker
                  value={fechaSalida}
                  mode="date"
                  minimumDate={addDays(fechaEntrada, 1)}
                  onChange={(_, d) => {
                    setShowSalida(Platform.OS === 'ios');
                    if (d) setFechaSalida(d);
                  }}
                />
              )}

              <View style={styles.row}>
                <View style={styles.half}>
                  <Text variant="labelLarge">Adultos</Text>
                  <View style={styles.pickerWrap}>
                    <Picker selectedValue={adultos} onValueChange={(v) => setAdultos(Number(v))}>
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <Picker.Item key={n} label={String(n)} value={n} />
                      ))}
                    </Picker>
                  </View>
                </View>
                <View style={styles.half}>
                  <Text variant="labelLarge">Niños</Text>
                  <View style={styles.pickerWrap}>
                    <Picker selectedValue={ninos} onValueChange={(v) => setNinos(Number(v))}>
                      {[0, 1, 2, 3, 4].map((n) => (
                        <Picker.Item key={n} label={String(n)} value={n} />
                      ))}
                    </Picker>
                  </View>
                </View>
              </View>

              {error ? (
                <Text style={styles.error}>{error}</Text>
              ) : null}

              <Button mode="contained" onPress={onSearch} style={styles.searchBtn}>
                Buscar disponibilidad
              </Button>
            </>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16, paddingBottom: 32 },
  hero: { alignItems: 'center', marginBottom: 20 },
  logo: { width: 120, height: 80, marginBottom: 8 },
  title: { fontWeight: '700', color: '#0078D4' },
  subtitle: { textAlign: 'center', color: '#555', marginTop: 4 },
  card: { borderRadius: 12 },
  label: { marginBottom: 4 },
  pickerWrap: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
  },
  dateBtn: { marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  searchBtn: { marginTop: 12 },
  error: { color: '#B00020', marginTop: 8 },
});
