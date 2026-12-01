// Error de negocio: lo lanzan los servicios y el manejador central lo traduce a HTTP.
export class ErrorNegocio extends Error {
  constructor(
    public readonly status: 400 | 401 | 403 | 404 | 409 | 429,
    public readonly codigo: string,
    mensaje: string,
    public readonly detalle?: Record<string, unknown>,
  ) {
    super(mensaje);
  }
}

export const datosInvalidos = (errores: Record<string, string>) =>
  new ErrorNegocio(400, 'DATOS_INVALIDOS', 'Revisá los datos ingresados.', { errores });
export const noEncontrado = (que: string) => new ErrorNegocio(404, 'NO_ENCONTRADO', `${que} no existe.`);
export const conflicto = (codigo: string, mensaje: string, detalle?: Record<string, unknown>) =>
  new ErrorNegocio(409, codigo, mensaje, detalle);
