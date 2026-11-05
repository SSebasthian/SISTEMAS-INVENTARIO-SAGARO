export interface EmpleadoRegistro{
    cedula: string;             
    nombre: string;             
    apellido: string;           
    areaCodigo: number;               
    cargoCodigo: number;             
    fechaIngreso: string; 
    fechaRetiro?: string | null;
    activo?: boolean;
}