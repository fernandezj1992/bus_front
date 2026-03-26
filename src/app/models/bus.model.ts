export interface Bus {
  id?: number;
  placa: string;
  cantidadAsientos: number;
  tipoBus: string;
}

export const TIPOS_BUS = ['EJECUTIVO', 'LUJO', 'NORMAL', 'MICROBUS', 'OTRO'];
