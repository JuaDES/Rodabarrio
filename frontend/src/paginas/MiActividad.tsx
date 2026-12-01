import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/endpoints';
import { ErrorApi } from '../api/cliente';
import type { MiActividad as Actividad } from '../api/tipos';
import { Aviso, Cargando, Confirmacion, mensajeDe, useDatos, useTitulo } from '../componentes/Comunes';
import { cuentaRegresiva, duracion, fechaHora, hora, NOMBRE_TIPO, pesos } from '../utils/formato';

type EstacionConLugar = { id: number; nombre: string; anclajesLibres: number };

export default function MiActividad() {
  const actividad = useDatos(() => api.miActividad());
  const estaciones = useDatos(() => api.estaciones());
  const [mensaje, setMensaje] = useState<{ tipo: 'error' | 'exito'; texto: string } | null>(null);
  useTitulo('Mi actividad');

  // Se vuelve a consultar cada 30 segundos para ver el costo y la reserva al día.
  useEffect(() => {
    const t = setInterval(actividad.recargar, 30_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (actividad.cargando && !actividad.datos) return <Cargando />;
  if (actividad.error) return <Aviso tipo="error">{actividad.error}</Aviso>;
  const a = actividad.datos!;

  const listo = (texto: string) => { setMensaje({ tipo: 'exito', texto }); actividad.recargar(); estaciones.recargar(); };
  const fallo = (err: unknown) => { setMensaje({ tipo: 'error', texto: mensajeDe(err) }); actividad.recargar(); estaciones.recargar(); };

  return (
    <section>
      <h1>Mi actividad</h1>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}

      <div className={a.superaLimiteDeuda ? 'tarjeta deuda alerta' : 'tarjeta deuda'}>
        <h2>Deuda</h2>
        <p className="monto">{pesos(a.deuda)}</p>
        {a.superaLimiteDeuda
          ? <p>Llegaste al límite de {pesos(a.limiteDeuda)}: no podés reservar ni retirar hasta pagar en la sede de la asociación.</p>
          : a.deuda > 0 && <p className="nota">Se paga en la sede de la asociación. Con {pesos(a.limiteDeuda)} o más no vas a poder reservar ni retirar.</p>}
      </div>

      {a.reservasBloqueadasHasta && (
        <Aviso tipo="info">Dejaste vencer 3 reservas en 7 días: no podés reservar hasta el {fechaHora(a.reservasBloqueadasHasta)}. Sí podés retirar sin reserva.</Aviso>
      )}

      {a.reservaActiva && <TarjetaReserva actividad={a} onListo={listo} onFallo={fallo} onVencida={actividad.recargar} />}
      {a.viajeEnCurso && <TarjetaViaje actividad={a} estaciones={estaciones.datos ?? []} onListo={listo} onFallo={(e) => fallo(e)} />}

      {!a.reservaActiva && !a.viajeEnCurso && (
        <div className="tarjeta">
          <p>No tenés reservas ni viajes en curso.</p>
          <Link className="boton" to="/estaciones">Buscar un vehículo</Link>
        </div>
      )}
      {!a.usuario.puedeUsarMonopatin && <p className="nota">Tenés {a.usuario.edad} años: podés usar bicicletas. Los monopatines se habilitan a los 16.</p>}
    </section>
  );
}

function TarjetaReserva({ actividad, onListo, onFallo, onVencida }: {
  actividad: Actividad;
  onListo: (t: string) => void;
  onFallo: (e: unknown) => void;
  onVencida: () => void;
}) {
  const r = actividad.reservaActiva!;
  const [restantes, setRestantes] = useState(r.segundosRestantes);
  const [ocupado, setOcupado] = useState(false);
  // H12: cancelar libera el vehículo para otra persona, así que se pregunta antes.
  const [confirmando, setConfirmando] = useState(false);

  useEffect(() => {
    setRestantes(r.segundosRestantes);
    const inicio = Date.now();
    const t = setInterval(() => setRestantes(r.segundosRestantes - (Date.now() - inicio) / 1000), 1000);
    return () => clearInterval(t);
  }, [r.segundosRestantes]);

  // La cuenta regresiva es solo informativa: cuando llega a 0 se le pregunta al backend,
  // que es el que decide si la reserva venció (RN18). Retirar sigue habilitado (RN22).
  const llegoACero = restantes <= 0;
  useEffect(() => {
    if (llegoACero) onVencida();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [llegoACero]);

  async function hacer(accion: 'retirar' | 'cancelar') {
    setConfirmando(false);
    setOcupado(true);
    try {
      if (accion === 'retirar') { await api.retirar(r.vehiculoId); onListo(`Retiraste el ${r.vehiculoCodigo}. ¡Buen viaje!`); }
      else { await api.cancelarReserva(r.id); onListo('Cancelaste la reserva.'); }
    } catch (err) {
      onFallo(err);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="tarjeta">
      <h2>Reserva activa</h2>
      <p><strong>{r.vehiculoCodigo}</strong> ({NOMBRE_TIPO[r.vehiculoTipo!]}) en {r.estacionNombre}</p>
      <p className="cuenta" aria-live="polite">{restantes > 0 ? <>Vence en <strong>{cuentaRegresiva(restantes)}</strong> (a las {hora(r.venceEn)})</> : 'Se terminó el tiempo de la reserva. Si nadie más lo reservó, igual podés retirarlo.'}</p>
      <div className="acciones">
        <button disabled={ocupado} onClick={() => hacer('retirar')}>Retirar</button>
        <button className="secundario" disabled={ocupado || confirmando} onClick={() => setConfirmando(true)}>Cancelar reserva</button>
      </div>
      {confirmando && (
        <Confirmacion titulo="Confirmar cancelación" textoConfirmar="Sí, cancelar reserva" textoVolver="No, mantenerla" ocupado={ocupado} onConfirmar={() => hacer('cancelar')} onVolver={() => setConfirmando(false)}>
          <p>¿Cancelar la reserva del <strong>{r.vehiculoCodigo}</strong> en {r.estacionNombre}?</p>
          <p className="nota">El vehículo queda libre y otra persona puede reservarlo.</p>
        </Confirmacion>
      )}
    </div>
  );
}

function TarjetaViaje({ actividad, estaciones, onListo, onFallo }: {
  actividad: Actividad;
  estaciones: { id: number; nombre: string; anclajesLibres: number }[];
  onListo: (t: string) => void;
  onFallo: (e: unknown) => void;
}) {
  const v = actividad.viajeEnCurso!;
  const [estacionId, setEstacionId] = useState('');
  const [falla, setFalla] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [conLugar, setConLugar] = useState<EstacionConLugar[] | null>(null);

  async function devolver(e: FormEvent) {
    e.preventDefault();
    if (!estacionId) return;
    setOcupado(true);
    setConLugar(null);
    try {
      const r = await api.devolver(v.id, Number(estacionId), falla);
      const costo = r.detalleCosto.sinCargo ? 'sin cargo (menos de 2 minutos en la misma estación)' : pesos(r.detalleCosto.costo);
      onListo(`Devolviste el ${v.vehiculoCodigo} en ${r.viaje.estacionDestinoNombre}. Costo del viaje: ${costo}. Tu deuda: ${pesos(r.deuda)}.${falla ? ' Gracias por avisar de la falla: el vehículo queda en mantenimiento.' : ''}`);
    } catch (err) {
      if (err instanceof ErrorApi && err.codigo === 'ESTACION_LLENA') setConLugar((err.detalle?.estacionesConLugar as EstacionConLugar[]) ?? []);
      onFallo(err);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="tarjeta">
      <h2>Viaje en curso</h2>
      <p><strong>{v.vehiculoCodigo}</strong> ({NOMBRE_TIPO[v.vehiculoTipo]}) desde {v.estacionOrigenNombre}, a las {hora(v.inicio)}</p>
      <dl className="cifras">
        <div><dt>Tiempo</dt><dd>{duracion(v.minutos)}</dd></div>
        <div><dt>Costo hasta ahora</dt><dd>{pesos(v.costoHastaAhora)}</dd></div>
      </dl>
      {v.pasoDuracionMaxima && <Aviso tipo="info">Pasaste las 2 horas: desde ahora cada 15 minutos cuesta el doble.</Aviso>}

      <form onSubmit={devolver} className="formulario-devolver">
        <label>Estación donde lo dejás
          <select value={estacionId} onChange={(e) => setEstacionId(e.target.value)} required>
            <option value="">Elegí una estación</option>
            {estaciones.map((e) => <option key={e.id} value={e.id}>{e.nombre} ({e.anclajesLibres} libres)</option>)}
          </select>
        </label>
        <label className="casilla">
          <input type="checkbox" checked={falla} onChange={(e) => setFalla(e.target.checked)} /> El vehículo tiene una falla
        </label>
        <button type="submit" disabled={ocupado || !estacionId}>{ocupado ? 'Devolviendo…' : 'Devolver'}</button>
      </form>

      {conLugar && (
        <div className="aviso aviso-info">
          {conLugar.length > 0
            ? <>Estaciones con lugar: {conLugar.map((e) => `${e.nombre} (${e.anclajesLibres})`).join(', ')}.</>
            : 'Ahora no hay estaciones con lugar. Avisá en la sede de la asociación.'}
        </div>
      )}
    </div>
  );
}
