import { env } from '../config/env';
import type {
  AccommodationDetail,
  AccommodationSummary,
  CrearReservaPublicRequest,
  ReservaPublicDto,
  RoomAvailability,
} from '../types';

interface PagedResponse<T> {
  items: T[];
  pagina: number;
  limite: number;
  totalResultados: number;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || `Error HTTP ${res.status}`);
  return JSON.parse(text) as T;
}

export async function searchAccommodations(params: {
  pagina?: number;
  limite?: number;
  fechaInicio?: string;
  fechaFin?: string;
  numAdultos?: number;
  numNinos?: number;
}): Promise<AccommodationSummary[]> {
  const q = new URLSearchParams();
  q.set('pagina', String(params.pagina ?? 1));
  q.set('limite', String(params.limite ?? 50));
  if (params.fechaInicio) q.set('fechaInicio', params.fechaInicio);
  if (params.fechaFin) q.set('fechaFin', params.fechaFin);
  if (params.numAdultos != null) q.set('numAdultos', String(params.numAdultos));
  if (params.numNinos != null) q.set('numNinos', String(params.numNinos));

  const data = await getJson<PagedResponse<AccommodationSummary>>(
    `/v1/accommodations/search?${q}`,
  );
  return data.items ?? [];
}

export async function getAccommodationDetail(
  sucursalGuid: string,
  fechaInicio?: string,
  fechaFin?: string,
): Promise<AccommodationDetail> {
  const q = new URLSearchParams();
  if (fechaInicio) q.set('fechaInicio', fechaInicio);
  if (fechaFin) q.set('fechaFin', fechaFin);
  const qs = q.toString();
  return getJson<AccommodationDetail>(
    `/v1/accommodations/${sucursalGuid}${qs ? `?${qs}` : ''}`,
  );
}

interface HabitacionPublic {
  tipoHabitacionGuid: string;
  tipoNombre: string;
  precioBase: number;
  moneda: string;
  capacidadAdultos: number;
  capacidadNinos: number;
  disponibleEnRango?: boolean | null;
}

export async function getRoomAvailability(
  sucursalGuid: string,
  fechaInicio: string,
  fechaFin: string,
): Promise<RoomAvailability[]> {
  const q = new URLSearchParams({
    fechaInicio: `${fechaInicio}T00:00:00Z`,
    fechaFin: `${fechaFin}T00:00:00Z`,
  });

  try {
    const rooms = await getJson<HabitacionPublic[]>(
      `/v1/accommodations/sucursales/${sucursalGuid}/habitaciones?${q}`,
    );
    return groupRooms(rooms);
  } catch {
    // El endpoint de habitaciones puede no estar disponible; el detalle trae disponiblesEnRango.
    return [];
  }
}

function groupRooms(rooms: HabitacionPublic[]): RoomAvailability[] {
  const available = rooms.filter((r) => r.disponibleEnRango !== false);
  const grouped = new Map<string, RoomAvailability>();

  for (const r of available) {
    const key = r.tipoHabitacionGuid;
    const existing = grouped.get(key);
    if (existing) {
      existing.disponibles += 1;
    } else {
      grouped.set(key, {
        tipoHabitacionGuid: r.tipoHabitacionGuid,
        tipoNombre: r.tipoNombre,
        precioBase: r.precioBase,
        moneda: r.moneda,
        capacidadAdultos: r.capacidadAdultos,
        capacidadNinos: r.capacidadNinos,
        disponibles: 1,
      });
    }
  }
  return [...grouped.values()];
}

export async function crearReserva(
  body: CrearReservaPublicRequest,
): Promise<ReservaPublicDto> {
  return postJson<ReservaPublicDto>('/v1/accommodations/reservas', body);
}
