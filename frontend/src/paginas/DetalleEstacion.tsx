import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/endpoints';
import { Aviso, Cargando, mensajeDe, useDatos, useTitulo } from '../componentes/Comunes';
import { useSesion } from '../sesion';
import { NOMBRE_TIPO } from '../utils/formato';

export default function DetalleEstacion() {
  const { id } = useParams();
  const { sesion } = useSesion();
  const navegar = useNavigate();
  const estacion = useDatos(() => api.estacion(Number(id)), [id]);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const esVecino = sesion?.usuario.rol === 'vecino';
  useTitulo(estacion.datos?.nombre ?? 'Estación');

  async function accion(vehiculoId: number, tipo: 'reservar' | 'retirar') {
    setError(null);
    setOcupado(vehiculoId);
    try {
      if (tipo === 'reservar') await api.reservar(vehiculoId);
      else await api.retirar(vehiculoId);
      navegar('/mi-actividad');
    } catch (err) {
      setError(mensajeDe(err));
      estacion.recargar();
    } finally {
      setOcupado(null);
    }
  }

  if (estacion.cargando && !estacion.datos) return <Cargando />;
  if (estacion.error) return <Aviso tipo="error">{estacion.error}</Aviso>;
  const e = estacion.datos!;

  return (
    <section>
      <p><Link to="/estaciones">← Todas las estaciones</Link></p>
      <div className="titulo-con-accion">
        <h1>{e.nombre}</h1>
        <button className="secundario" onClick={estacion.recargar}>Actualizar</button>
      </div>
      <p className="direccion">{e.direccion} · {e.anclajesLibres} anclajes libres de {e.capacidad}</p>

      {!sesion && <Aviso tipo="info"><Link to="/entrar">Entrá</Link> o <Link to="/registro">creá una cuenta</Link> para reservar o retirar.</Aviso>}
      {error && <Aviso tipo="error">{error}</Aviso>}

      {e.vehiculosDisponibles.length === 0 ? (
        <p className="tarjeta">No hay vehículos disponibles en esta estación ahora.</p>
      ) : (
        <ul className="lista-vehiculos">
          {e.vehiculosDisponibles.map((v) => (
            <li key={v.id} className="tarjeta vehiculo">
              <div>
                <strong>{v.codigo}</strong>
                <span className={`etiqueta ${v.tipo}`}>{NOMBRE_TIPO[v.tipo]}</span>
              </div>
              {esVecino && (
                <div className="acciones">
                  <button className="secundario" disabled={ocupado !== null} onClick={() => accion(v.id, 'reservar')}>Reservar 10 min</button>
                  <button disabled={ocupado !== null} onClick={() => accion(v.id, 'retirar')}>Retirar ahora</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
