import { gql } from '@apollo/client';

export const SEARCH_ACCOMMODATIONS = gql`
  query SearchAccommodations(
    $fechaInicio: DateTime
    $fechaFin: DateTime
    $numAdultos: Int
    $numNinos: Int
    $pagina: Int
    $limite: Int
  ) {
    searchAccommodations(
      fechaInicio: $fechaInicio
      fechaFin: $fechaFin
      numAdultos: $numAdultos
      numNinos: $numNinos
      pagina: $pagina
      limite: $limite
    ) {
      items {
        sucursalGuid
        nombre
        ciudad
        pais
        precioDesde
        moneda
        imagenPrincipalUrl
        estrellas
        tipoAlojamiento
      }
      totalResultados
    }
  }
`;

export const ACCOMMODATION_DETAIL = gql`
  query AccommodationDetail(
    $sucursalGuid: UUID!
    $fechaInicio: DateTime
    $fechaFin: DateTime
  ) {
    accommodationDetail(
      sucursalGuid: $sucursalGuid
      fechaInicio: $fechaInicio
      fechaFin: $fechaFin
    ) {
      sucursalGuid
      nombre
      ciudad
      pais
      direccion
      descripcionCompleta
      precioDesde
      moneda
      imagenPrincipalUrl
      imagenes
      estrellas
      tipoAlojamiento
      horaCheckIn
      horaCheckOut
      tiposHabitacion {
        tipoHabitacionGuid
        nombre
        tipoCama
        capacidadAdultos
        capacidadNinos
        precioBase
        imagenes
        disponiblesEnRango
      }
    }
  }
`;

export const ROOM_AVAILABILITY = gql`
  query RoomAvailability(
    $sucursalGuid: UUID!
    $fechaInicio: DateTime!
    $fechaFin: DateTime!
  ) {
    roomAvailability(
      sucursalGuid: $sucursalGuid
      fechaInicio: $fechaInicio
      fechaFin: $fechaFin
    ) {
      tipoHabitacionGuid
      tipoNombre
      precioBase
      moneda
      capacidadAdultos
      capacidadNinos
      disponibles
    }
  }
`;

export const CREAR_RESERVA = gql`
  mutation CrearReservaMarketplace($input: CrearReservaInput!) {
    crearReservaMarketplace(input: $input) {
      errorMessage
      reserva {
        reservaGuid
        codigoReserva
        estadoReserva
        totalReserva
        fechaInicio
        fechaFin
        habitaciones {
          reservaHabitacionGuid
          totalLinea
        }
      }
    }
  }
`;
