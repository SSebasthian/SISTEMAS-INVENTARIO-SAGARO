export interface BackupRegistro {
  codigo?: number;
  nombre: string;
  frecuencia: 'DIARIO' | 'SEMANAL' | 'MENSUAL' | '';
  dia: number | null;
  hora: string | null;
  ubicaciones: string[];
  ubicacionesExcluidas: string[];
  softwareCodigo: number | null;
  tipo: 'EQUIPO' | 'CORREO';
  activo: boolean;
}