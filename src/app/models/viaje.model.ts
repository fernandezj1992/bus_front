import { Bus } from './bus.model';

export interface Viaje {
  id?: number;
  busId: number;
  fechaIda: string;
  fechaVuelta?: string | null;
  estado: string;
  bus?: Bus;
}

export const ESTADOS_VIAJE = ['PROGRAMADO', 'EN_PROCESO', 'FINALIZADO', 'CANCELADO'];
