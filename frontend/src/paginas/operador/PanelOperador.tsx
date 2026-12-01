import { useState, type FormEvent, type ReactNode } from 'react';
import { api } from '../../api/endpoints';
import { ErrorApi } from '../../api/cliente';
import type { Deudor, EstadoSistema, TipoVehiculo } from '../../api/tipos';
import { Aviso, Cargando, mensajeDe, useDatos } from '../../componentes/Comunes';
import { fechaHora, NOMBRE_ESTADO, NOMBRE_TIPO, pesos } from '../../utils/formato';

type Pestania = 'estado' | 'estaciones' | 'vehiculos' | 'deudores' | 'tarifas';
const PESTANIAS: { id: Pestania; nombre: string }[] = [
  { id: 'estado', nombre: 'Estado' },
  { id: 'estaciones', nombre: 'Estaciones' },
  { id: 'vehiculos', nombre: 'Vehículos' },
  { id: 'deudores', nombre: 'Deudores y pagos' },
  { id: 'tarifas', nombre: 'Tarifas' },
];

type Mensaje = { tipo: 'error' | 'exito'; texto: string; errores?: Record<string, string> } | null;

/** Ejecuta una acción del operador y deja el resultado en un mensaje. */
function useAccion(alTerminar: () => void) {
  const [mensaje, setMensaje] = useState<Mensaje>(null);
  const [ocupado, setOcupado] = useState(false);
  async function ejecutar(accion: () => Promise<string>): Promise<boolean> {
    setOcupado(true);
    setMensaje(null);
    try {
      setMensaje({ tipo: 'exito', texto: await accion() });
      alTerminar();
      return true;
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeDe(err), errores: err instanceof ErrorApi ? err.erroresPorCampo : undefined });
      return false;
    } finally {
      setOcupado(false);
    }
  }
  const aviso: ReactNode = mensaje && (
    <Aviso tipo={mensaje.tipo}>
      {mensaje.texto}
      {mensaje.errores && Object.keys(mensaje.errores).length > 0 && <ul>{Object.values(mensaje.errores).map((e) => <li key={e}>{e}</li>)}</ul>}
    </Aviso>
  );
  return { ejecutar, ocupado, aviso };
}

export default function PanelOperador() {
  const [pestania, setPestania] = useState<Pestania>('estado');
  const estado = useDatos(() => api.estadoSistema());

  return (
    <section>
      <div className="titulo-con-accion">
        <h1>Panel del operador</h1>
        <button className="secundario" onClick={estado.recargar}>Actualizar</button>
      </div>
      <div className="pestanias" role="tablist">
        {PESTANIAS.map((p) => (
          <button key={p.id} role="tab" aria-selected={pestania === p.id} className={pestania === p.id ? 'pestania activa' : 'pestania'} onClick={() => setPestania(p.id)}>
            {p.nombre}
          </button>
        ))}
      </div>

      {estado.cargando && !estado.datos && <Cargando />}
      {estado.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado.datos && (
        <div role="tabpanel">
          {pestania === 'estado' && <Estado datos={estado.datos} recargar={estado.recargar} />}
          {pestania === 'estaciones' && <Estaciones datos={estado.datos} recargar={estado.recargar} />}
          {pestania === 'vehiculos' && <Vehiculos datos={estado.datos} recargar={estado.recargar} />}
          {pestania === 'deudores' && <Deudores recargar={estado.recargar} />}
          {pestania === 'tarifas' && <Tarifas datos={estado.datos} recargar={estado.recargar} />}
        </div>
      )}
    </section>
  );
}

function Estado({ datos, recargar }: { datos: EstadoSistema; recargar: () => void }) {
  const { ejecutar, ocupado, aviso } = useAccion(recargar);
  const [filtro, setFiltro] = useState<string>('todos');
  const vehiculos = datos.vehiculos.filter((v) => filtro === 'todos' || v.estado === filtro);

  return (
    <>
      {aviso}
      <h2>Estaciones</h2>
      <div className="tabla-desplazable">
        <table>
          <thead><tr><th>Estación</th><th>Bicicletas</th><th>Monopatines</th><th>Reservados</th><th>En mantenimiento</th><th>Ocupación</th></tr></thead>
          <tbody>
            {datos.estaciones.map((e) => (
              <tr key={e.id}>
                <td>{e.nombre}</td>
                <td>{e.bicicletasDisponibles}</td>
                <td>{e.monopatinesDisponibles}</td>
                <td>{e.reservados}</td>
                <td>{e.enMantenimiento}</td>
                <td>{e.ocupados} de {e.capacidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="titulo-con-accion">
        <h2>Vehículos</h2>
        <label className="en-linea">Mostrar
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todos">Todos</option>
            {Object.entries(NOMBRE_ESTADO).map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
          </select>
        </label>
      </div>
      <div className="tabla-desplazable">
        <table>
          <thead><tr><th>Código</th><th>Tipo</th><th>Estado</th><th>Dónde está</th><th>Acción</th></tr></thead>
          <tbody>
            {vehiculos.map((v) => (
              <tr key={v.id}>
                <td>{v.codigo}</td>
                <td>{NOMBRE_TIPO[v.tipo]}</td>
                <td><span className={`etiqueta estado-${v.estado}`}>{NOMBRE_ESTADO[v.estado]}</span></td>
                <td>{v.estado === 'en_uso' ? `En viaje (${v.usuarioNombre})` : v.estado === 'reservado' ? `${v.estacionNombre} (reservado por ${v.usuarioNombre})` : v.estacionNombre}</td>
                <td>
                  {v.estado === 'en_mantenimiento' ? (
                    <button className="chico" disabled={ocupado} onClick={() => ejecutar(async () => { await api.reactivar(v.id); return `${v.codigo} volvió a estar disponible.`; })}>Reactivar</button>
                  ) : v.estado !== 'en_uso' ? (
                    <button className="chico secundario" disabled={ocupado} onClick={() => ejecutar(async () => {
                      const r = await api.mantenimiento(v.id);
                      return `${v.codigo} pasó a mantenimiento.${r.reservaCancelada ? ' Se canceló la reserva que tenía.' : ''}`;
                    })}>A mantenimiento</button>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Estaciones({ datos, recargar }: { datos: EstadoSistema; recargar: () => void }) {
  const { ejecutar, ocupado, aviso } = useAccion(recargar);
  const [nueva, setNueva] = useState({ nombre: '', direccion: '', capacidad: '' });
  const [capacidades, setCapacidades] = useState<Record<number, string>>({});

  async function crear(e: FormEvent) {
    e.preventDefault();
    const ok = await ejecutar(async () => {
      const est = await api.crearEstacion({ ...nueva, capacidad: Number(nueva.capacidad) });
      return `Se creó la estación ${est.nombre}.`;
    });
    if (ok) setNueva({ nombre: '', direccion: '', capacidad: '' });
  }

  return (
    <>
      {aviso}
      <h2>Capacidad de cada estación</h2>
      <ul className="lista-simple">
        {datos.estaciones.map((e) => (
          <li key={e.id} className="tarjeta fila-capacidad">
            <div><strong>{e.nombre}</strong><br /><span className="nota">{e.direccion} · {e.ocupados} anclajes ocupados</span></div>
            <form className="en-linea" onSubmit={(ev) => { ev.preventDefault(); ejecutar(async () => { const r = await api.cambiarCapacidad(e.id, Number(capacidades[e.id] ?? e.capacidad)); return `${r.nombre} ahora tiene ${r.capacidad} anclajes.`; }); }}>
              <label className="en-linea">Capacidad
                <input type="number" min={1} max={50} value={capacidades[e.id] ?? String(e.capacidad)} onChange={(ev) => setCapacidades({ ...capacidades, [e.id]: ev.target.value })} />
              </label>
              <button className="chico" disabled={ocupado}>Guardar</button>
            </form>
          </li>
        ))}
      </ul>

      <h2>Nueva estación</h2>
      <form className="tarjeta formulario-angosto" onSubmit={crear} noValidate>
        <label>Nombre<input value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} /></label>
        <label>Dirección<input value={nueva.direccion} onChange={(e) => setNueva({ ...nueva, direccion: e.target.value })} /></label>
        <label>Capacidad (anclajes)<input type="number" min={1} max={50} value={nueva.capacidad} onChange={(e) => setNueva({ ...nueva, capacidad: e.target.value })} /></label>
        <button disabled={ocupado}>Crear estación</button>
      </form>
    </>
  );
}

function Vehiculos({ datos, recargar }: { datos: EstadoSistema; recargar: () => void }) {
  const { ejecutar, ocupado, aviso } = useAccion(recargar);
  const [nuevo, setNuevo] = useState<{ codigo: string; tipo: TipoVehiculo; estacionId: string }>({ codigo: '', tipo: 'bicicleta', estacionId: '' });

  async function crear(e: FormEvent) {
    e.preventDefault();
    const ok = await ejecutar(async () => {
      const v = await api.crearVehiculo({ codigo: nuevo.codigo, tipo: nuevo.tipo, estacionId: Number(nuevo.estacionId) });
      return `Se dio de alta ${v.codigo}.`;
    });
    if (ok) setNuevo({ ...nuevo, codigo: '' });
  }

  return (
    <>
      {aviso}
      <h2>Alta de vehículo</h2>
      <form className="tarjeta formulario-angosto" onSubmit={crear} noValidate>
        <label>Tipo
          <select value={nuevo.tipo} onChange={(e) => setNuevo({ ...nuevo, tipo: e.target.value as TipoVehiculo })}>
            <option value="bicicleta">Bicicleta</option>
            <option value="monopatin">Monopatín</option>
          </select>
        </label>
        <label>Código ({nuevo.tipo === 'bicicleta' ? 'B-' : 'M-'} y tres números)
          <input value={nuevo.codigo} placeholder={nuevo.tipo === 'bicicleta' ? 'B-009' : 'M-005'} onChange={(e) => setNuevo({ ...nuevo, codigo: e.target.value })} />
        </label>
        <label>Estación
          <select value={nuevo.estacionId} onChange={(e) => setNuevo({ ...nuevo, estacionId: e.target.value })}>
            <option value="">Elegí una estación</option>
            {datos.estaciones.map((e) => <option key={e.id} value={e.id}>{e.nombre} ({e.anclajesLibres} libres)</option>)}
          </select>
        </label>
        <button disabled={ocupado}>Dar de alta</button>
      </form>
      <p className="nota">Para mandar un vehículo a mantenimiento o reactivarlo, usá la pestaña Estado.</p>
    </>
  );
}

export function Deudores({ recargar }: { recargar: () => void }) {
  const deudores = useDatos(() => api.deudores());
  const { ejecutar, ocupado, aviso } = useAccion(() => { deudores.recargar(); recargar(); });
  const [montos, setMontos] = useState<Record<number, string>>({});
  // H04: un pago no se puede deshacer, así que se registra recién después de confirmarlo.
  const [porConfirmar, setPorConfirmar] = useState<{ id: number; monto: number } | null>(null);

  function registrar(d: Deudor, monto: number) {
    setPorConfirmar(null);
    ejecutar(async () => {
      const r = await api.registrarPago(d.id, monto);
      // Se borra lo escrito para que el campo vuelva a proponer la deuda nueva.
      setMontos(({ [d.id]: _borrado, ...resto }) => resto);
      return `Pago registrado para ${d.nombre}. Deuda nueva: ${pesos(r.deudaNueva)}.`;
    });
  }

  return (
    <>
      {aviso}
      <h2>Vecinos con deuda</h2>
      {deudores.cargando && !deudores.datos && <Cargando />}
      {deudores.error && <Aviso tipo="error">{deudores.error}</Aviso>}
      {deudores.datos?.length === 0 && <p className="tarjeta">No hay vecinos con deuda.</p>}
      <ul className="lista-simple">
        {deudores.datos?.map((d) => (
          <li key={d.id} className="tarjeta fila-capacidad">
            <div><strong>{d.nombre}</strong><br /><span className="nota">{d.email}</span><br />Deuda: <strong>{pesos(d.deuda)}</strong>{d.bloqueado && <span className="etiqueta falla">Bloqueado</span>}</div>
            <form className="en-linea" onSubmit={(e) => {
              e.preventDefault();
              const monto = Number(montos[d.id] ?? d.deuda);
              // Un monto inválido va directo a la API, que lo rechaza con su mensaje sin registrar nada.
              if (Number.isInteger(monto) && monto >= 1 && monto <= d.deuda) setPorConfirmar({ id: d.id, monto });
              else registrar(d, monto);
            }}>
              <label className="en-linea">Monto $
                <input type="number" min={1} value={montos[d.id] ?? String(d.deuda)} onChange={(e) => {
                  setMontos({ ...montos, [d.id]: e.target.value });
                  if (porConfirmar?.id === d.id) setPorConfirmar(null); // cambió el monto: hay que volver a confirmar
                }} />
              </label>
              <button className="chico" disabled={ocupado || porConfirmar?.id === d.id}>Registrar pago</button>
            </form>
            {porConfirmar?.id === d.id && (
              <div className="confirmacion" role="group" aria-label="Confirmar pago">
                <p>¿Registrar un pago de <strong>{pesos(porConfirmar.monto)}</strong> para <strong>{d.nombre}</strong> ({d.email})?</p>
                <p>Deuda actual: {pesos(d.deuda)}. Deuda que queda: <strong>{pesos(d.deuda - porConfirmar.monto)}</strong>.</p>
                <p className="nota">Un pago registrado no se puede deshacer.</p>
                <div className="acciones">
                  <button type="button" className="chico" disabled={ocupado} onClick={() => registrar(d, porConfirmar.monto)}>Sí, registrar pago</button>
                  <button type="button" className="chico secundario" onClick={() => setPorConfirmar(null)}>Volver</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Tarifas({ datos, recargar }: { datos: EstadoSistema; recargar: () => void }) {
  const { ejecutar, ocupado, aviso } = useAccion(recargar);
  const [valores, setValores] = useState<Record<string, string>>({});

  return (
    <>
      {aviso}
      <h2>Precio por fracción de 15 minutos</h2>
      <p className="nota">El cambio vale para los viajes que empiecen desde ahora. Los viajes en curso mantienen el precio con el que empezaron.</p>
      <ul className="lista-simple">
        {datos.tarifas.map((t) => (
          <li key={t.tipo} className="tarjeta fila-capacidad">
            <div><strong>{NOMBRE_TIPO[t.tipo]}</strong>: {pesos(t.precioFraccion)}<br /><span className="nota">Actualizada el {fechaHora(t.actualizadaEn)}</span></div>
            <form className="en-linea" onSubmit={(e) => {
              e.preventDefault();
              ejecutar(async () => {
                const r = await api.cambiarTarifa(t.tipo, Number(valores[t.tipo] ?? t.precioFraccion));
                return `La tarifa de ${NOMBRE_TIPO[r.tipo].toLowerCase()} ahora es ${pesos(r.precioFraccion)}.`;
              });
            }}>
              <label className="en-linea">Nuevo precio $
                <input type="number" min={1} value={valores[t.tipo] ?? String(t.precioFraccion)} onChange={(e) => setValores({ ...valores, [t.tipo]: e.target.value })} />
              </label>
              <button className="chico" disabled={ocupado}>Guardar</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
