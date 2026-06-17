export interface AccommodationSummary {
  sucursalGuid: string;
  nombre: string;
  ciudad?: string | null;
  pais?: string | null;
  precioDesde?: number | null;
  moneda?: string | null;
  imagenPrincipalUrl?: string | null;
  estrellas?: number | null;
  tipoAlojamiento?: string | null;
}

export interface AccommodationRoomType {
  tipoHabitacionGuid: string;
  nombre: string;
  tipoCama?: string | null;
  capacidadAdultos: number;
  capacidadNinos: number;
  precioBase: number;
  imagenes?: string[] | null;
  disponiblesEnRango?: number | null;
}

export interface AccommodationDetail extends AccommodationSummary {
  descripcionCompleta?: string | null;
  direccion?: string | null;
  imagenes?: string[] | null;
  tiposHabitacion?: AccommodationRoomType[] | null;
  horaCheckIn?: string | null;
  horaCheckOut?: string | null;
}

export interface RoomAvailability {
  tipoHabitacionGuid: string;
  tipoNombre: string;
  precioBase: number;
  moneda: string;
  capacidadAdultos: number;
  capacidadNinos: number;
  disponibles: number;
}

export interface CartContext {
  sucursalGuid: string;
  sucursalNombre: string;
  sucursalImagen: string | null;
  moneda: string;
  fechaInicio: string;
  fechaFin: string;
  numAdultos: number;
  numNinos: number;
}

export interface CartItem {
  tipoHabitacionGuid: string;
  tipoNombre: string;
  precioBase: number;
  capacidadAdultos: number;
  capacidadNinos: number;
  cantidad: number;
  maxDisponibles: number;
}

export interface ClientePublicRequest {
  tipoIdentificacion: string;
  numeroIdentificacion: string;
  nombres: string;
  apellidos?: string | null;
  correo: string;
  telefono: string;
  direccion: string;
}

export interface ReservaHabitacionPublicRequest {
  tipoHabitacionGuid: string;
  numHabitaciones: number;
  numAdultos: number;
  numNinos: number;
}

export interface CrearReservaPublicRequest {
  sucursalGuid: string;
  fechaInicio: string;
  fechaFin: string;
  origenCanalReserva: string;
  observaciones?: string | null;
  cliente: ClientePublicRequest;
  habitaciones: ReservaHabitacionPublicRequest[];
}

export interface ReservaPublicDto {
  reservaGuid: string;
  codigoReserva: string;
  estadoReserva: string;
  totalReserva: number;
  fechaInicio: string;
  fechaFin: string;
  habitaciones: {
    reservaHabitacionGuid: string;
    totalLinea: number;
  }[];
}

export type RootStackParamList = {
  Home: undefined;
  Detail: {
    sucursalGuid: string;
    fechaInicio: string;
    fechaFin: string;
    numAdultos: number;
    numNinos: number;
  };
  Checkout: undefined;
  Confirmation: { reserva: ReservaPublicDto };
};
