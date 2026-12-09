// Indica que un usuario ha marcado un aviso como leído
export interface AvisoLeido {
  idUsuario: number;
  idAviso: number;
  fechaLectura: string; // formato AAAA-MM-DD
}
