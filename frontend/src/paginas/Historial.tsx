import { api } from '../api/endpoints';
import { Aviso, Cargando, useDatos, useTitulo } from '../componentes/Comunes';
import { fechaHora, NOMBRE_TIPO, pesos } from '../utils/formato';

export default function Historial() {
  const historial = useDatos(() => api.miHistorial());
  useTitulo('Historial');

  if (historial.cargando && !historial.datos) return <Cargando />;
  if (historial.error) return <Aviso tipo="error">{historial.error}</Aviso>;
  const { viajes, pagos, deuda, totalViajes, totalPagos } = historial.datos!;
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
      {totalViajes > viajes.length && <p className="nota">Se muestran los últimos {viajes.length} de {totalViajes} viajes. Los anteriores también cuentan para la deuda.</p>}

      <h2>Pagos</h2>
      {pagos.length === 0 ? <p className="tarjeta">No registraste pagos.</p> : (
        <div className="tabla-desplazable">
          <table>
            <thead><tr><th>Fecha</th><th>Monto</th></tr></thead>
            <tbody>{pagos.map((p) => <tr key={p.id}><td>{fechaHora(p.creadoEn)}</td><td>{pesos(p.monto)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      {totalPagos > pagos.length && <p className="nota">Se muestran los últimos {pagos.length} de {totalPagos} pagos. Los anteriores también cuentan para la deuda.</p>}
    </section>
  );
}
