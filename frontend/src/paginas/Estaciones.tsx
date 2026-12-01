import { Link } from 'react-router-dom';
import { api } from '../api/endpoints';
import { Aviso, Cargando, useDatos, useTitulo } from '../componentes/Comunes';
import { NOMBRE_TIPO, pesos } from '../utils/formato';

export default function Estaciones() {
  const estaciones = useDatos(() => api.estaciones());
  const tarifas = useDatos(() => api.tarifas());
  useTitulo('Estaciones');

  return (
    <section>
      <div className="titulo-con-accion">
        <h1>Estaciones</h1>
        <button className="secundario" onClick={estaciones.recargar}>Actualizar</button>
      </div>

      {tarifas.datos && (
        <p className="tarifas">
          Tarifas por cada 15 minutos:{' '}
          {tarifas.datos.map((t) => `${NOMBRE_TIPO[t.tipo]} ${pesos(t.precioFraccion)}`).join(' · ')}. Desde las 2 horas, el doble.
        </p>
      )}

      {estaciones.cargando && !estaciones.datos && <Cargando />}
      {estaciones.error && <Aviso tipo="error">{estaciones.error}</Aviso>}

      <ul className="grilla-estaciones">
        {estaciones.datos?.map((e) => (
          <li key={e.id} className="tarjeta estacion">
            <h2><Link to={`/estaciones/${e.id}`}>{e.nombre}</Link></h2>
            <p className="direccion">{e.direccion}</p>
            <dl className="cifras">
              <div><dt>Bicicletas</dt><dd>{e.bicicletasDisponibles}</dd></div>
              <div><dt>Monopatines</dt><dd>{e.monopatinesDisponibles}</dd></div>
              <div><dt>Anclajes libres</dt><dd>{e.anclajesLibres} de {e.capacidad}</dd></div>
            </dl>
            <Link className="boton" to={`/estaciones/${e.id}`}>Ver vehículos</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
