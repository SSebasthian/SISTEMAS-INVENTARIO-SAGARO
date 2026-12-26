export interface LineaTelefonicaLlamarDatos {
  codigo: number;
  numero: string;
  operador: string;
  activo?: boolean;
  ocupada?: boolean;
  configuradoMovil?: boolean;
}