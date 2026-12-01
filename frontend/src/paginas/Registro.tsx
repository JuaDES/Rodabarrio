import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/endpoints';
import { ErrorApi } from '../api/cliente';
import { AVISO_SERVIDOR_DESPERTANDO, Aviso, mensajeDe, useDemora, useTitulo } from '../componentes/Comunes';
import { useSesion } from '../sesion';

export default function Registro() {
  const { iniciar } = useSesion();
  const navegar = useNavigate();
  const [datos, setDatos] = useState({ nombre: '', email: '', password: '', fechaNacimiento: '' });
  const [error, setError] = useState<string | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const demorado = useDemora(enviando); // H10
  useTitulo('Crear cuenta');

  const cambiar = (campo: keyof typeof datos) => (e: { target: { value: string } }) => setDatos({ ...datos, [campo]: e.target.value });

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrores({});
    setEnviando(true);
    try {
      iniciar(await api.registrar(datos));
      navegar('/estaciones');
    } catch (err) {
      setError(mensajeDe(err));
      if (err instanceof ErrorApi) setErrores(err.erroresPorCampo);
    } finally {
      setEnviando(false);
    }
  }

  const ayuda = (campo: string) => errores[campo] && <span className="error-campo" id={`error-${campo}`}>{errores[campo]}</span>;

  return (
    <section className="tarjeta formulario-angosto">
      <h1>Crear cuenta</h1>
      <p className="nota">Podés registrarte desde los 14 años. Los monopatines se usan desde los 16.</p>
      {error && <Aviso tipo="error">{error}</Aviso>}
      <form onSubmit={enviar} noValidate>
        <label>Nombre y apellido
          <input value={datos.nombre} onChange={cambiar('nombre')} autoComplete="name" aria-invalid={!!errores.nombre} aria-describedby="error-nombre" />
          {ayuda('nombre')}
        </label>
        <label>Email
          <input type="email" value={datos.email} onChange={cambiar('email')} autoComplete="email" aria-invalid={!!errores.email} aria-describedby="error-email" />
          {ayuda('email')}
        </label>
        <label>Contraseña (de 8 a 72 caracteres)
          <input type="password" value={datos.password} onChange={cambiar('password')} autoComplete="new-password" aria-invalid={!!errores.password} aria-describedby="error-password" />
          {ayuda('password')}
        </label>
        <label>Fecha de nacimiento
          <input type="date" value={datos.fechaNacimiento} onChange={cambiar('fechaNacimiento')} aria-invalid={!!errores.fechaNacimiento} aria-describedby="error-fechaNacimiento" />
          {ayuda('fechaNacimiento')}
        </label>
        <button type="submit" disabled={enviando}>{enviando ? 'Creando…' : 'Crear cuenta'}</button>
        {demorado && <Aviso tipo="info">{AVISO_SERVIDOR_DESPERTANDO}</Aviso>}
      </form>
      <p className="nota">¿Ya tenés cuenta? <Link to="/entrar">Entrá</Link>.</p>
    </section>
  );
}
