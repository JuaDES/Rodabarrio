import { api } from '../api/endpoints';
import { Aviso, Cargando, useDatos } from '../componentes/Comunes';
import { fechaHora, NOMBRE_TIPO, pesos } from '../utils/formato';

export default function Historial() {
  const historial = useDatos(() => api.miHistorial());

  if (historial.cargando && !historial.datos) return <Cargando />;
  if (historial.error) return <Aviso tipo="error">{historial.error}</Aviso>;
  const { viajes, pagos, deuda } = historial.datos!;
  const terminados = viajes.filter((v) => v.estado === 'finalizado');

  return (
    <section>
      <h1>Historial</h1>
      <p>Deuda actual: <strong>{pesos(deuda)}</strong></p>

      <h2>Viajes</h2>
      {terminados.length === 0 ? <p className="tarjeta">Todavía no hiciste viajes.</p> : (
        <div className="tabla-desplazable">
          <table>
            <thead>
              <tr><th>Inicio</th><th>Vehículo</th><th>Desde</th><th>Hasta</th><th>Costo</th></tr>
            </thead>
            <tbody>
              {terminados.map((v) => (
                <tr key={v.id}>
                  <td>{fechaHora(v.inicio)}</td>
                  <td>{v.vehiculoCodigo} <span className="nota">{NOMBRE_TIPO[v.vehiculoTipo]}</span></td>
                  <td>{v.estacionOrigenNombre}</td>
                  <td>{v.estacionDestinoNombre}{v.fallaInformada && <span className="etiqueta falla">Falla informada</span>}</td>
                  <td>{v.costo === 0 ? 'Sin cargo' : pesos(v.costo ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Pagos</h2>
      {pagos.length === 0 ? <p className="tarjeta">No registraste pagos.</p> : (
        <div className="tabla-desplazable">
          <table>
            <thead><tr><th>Fecha</th><th>Monto</th></tr></thead>
            <tbody>{pagos.map((p) => <tr key={p.id}><td>{fechaHora(p.creadoEn)}</td><td>{pesos(p.monto)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
