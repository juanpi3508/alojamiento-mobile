import { apolloClient } from '../graphql/client';
import {
  ACCOMMODATION_DETAIL,
  CREAR_RESERVA,
  ROOM_AVAILABILITY,
  SEARCH_ACCOMMODATIONS,
} from '../graphql/operations';
import { env } from '../config/env';
import type {
  AccommodationDetail,
  AccommodationSummary,
  CrearReservaPublicRequest,
  ReservaPublicDto,
  RoomAvailability,
} from '../types';
import * as rest from './restMarketplace';

/** Capa unificada: GraphQL cuando esté desplegado, REST en producción actual. */
export async function searchAccommodations(params: {
  pagina?: number;
  limite?: number;
  fechaInicio?: string;
  fechaFin?: string;
  numAdultos?: number;
  numNinos?: number;
}): Promise<AccommodationSummary[]> {
  if (!env.useGraphQL) {
    return rest.searchAccommodations(params);
  }

  const { data } = await apolloClient.query<{
    searchAccommodations?: { items: AccommodationSummary[] };
  }>({
    query: SEARCH_ACCOMMODATIONS,
    variables: {
      fechaInicio: params.fechaInicio,
      fechaFin: params.fechaFin,
      numAdultos: params.numAdultos,
      numNinos: params.numNinos,
      pagina: params.pagina ?? 1,
      limite: params.limite ?? 50,
    },
    fetchPolicy: 'network-only',
  });

  return data?.searchAccommodations?.items ?? [];
}

export async function getAccommodationDetail(
  sucursalGuid: string,
  fechaInicio?: string,
  fechaFin?: string,
): Promise<AccommodationDetail> {
  if (!env.useGraphQL) {
    return rest.getAccommodationDetail(sucursalGuid, fechaInicio, fechaFin);
  }

  const { data } = await apolloClient.query<{
    accommodationDetail?: AccommodationDetail;
  }>({
    query: ACCOMMODATION_DETAIL,
    variables: { sucursalGuid, fechaInicio, fechaFin },
    fetchPolicy: 'network-only',
  });

  if (!data?.accommodationDetail) throw new Error('Alojamiento no encontrado');
  return data.accommodationDetail;
}

export async function getRoomAvailability(
  sucursalGuid: string,
  fechaInicio: string,
  fechaFin: string,
): Promise<RoomAvailability[]> {
  if (!env.useGraphQL) {
    return rest.getRoomAvailability(sucursalGuid, fechaInicio, fechaFin);
  }

  const { data } = await apolloClient.query<{
    roomAvailability?: RoomAvailability[];
  }>({
    query: ROOM_AVAILABILITY,
    variables: { sucursalGuid, fechaInicio, fechaFin },
    fetchPolicy: 'network-only',
  });

  return data?.roomAvailability ?? [];
}

export async function crearReserva(
  body: CrearReservaPublicRequest,
): Promise<ReservaPublicDto> {
  if (!env.useGraphQL) {
    return rest.crearReserva(body);
  }

  const { data } = await apolloClient.mutate<{
    crearReservaMarketplace?: {
      errorMessage?: string | null;
      reserva?: ReservaPublicDto;
    };
  }>({
    mutation: CREAR_RESERVA,
    variables: {
      input: {
        sucursalGuid: body.sucursalGuid,
        fechaInicio: body.fechaInicio,
        fechaFin: body.fechaFin,
        observaciones: body.observaciones,
        cliente: body.cliente,
        habitaciones: body.habitaciones,
      },
    },
  });

  const payload = data?.crearReservaMarketplace;
  if (payload?.errorMessage) throw new Error(payload.errorMessage);
  if (!payload?.reserva) throw new Error('No se pudo crear la reserva');
  return payload.reserva;
}
