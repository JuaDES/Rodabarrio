import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/endpoints';
import { AVISO_SERVIDOR_DESPERTANDO, Aviso, mensajeDe, useDemora, useTitulo } from '../componentes/Comunes';
import { useSesion } from '../sesion';

export default function Entrar() {
  const { iniciar, aviso } = useSesion();
  const navegar = useNavigate();
  // H09: si se llegó acá desde una pantalla protegida, después de entrar se vuelve a ella.
  const desde = (useLocation().state as { desde?: unknown } | null)?.desde;
  const volverA = typeof desde === 'string' && desde.startsWith('/') && !desde.startsWith('//') ? desde : null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const demorado = useDemora(enviando); // H10
  useTitulo('Entrar');

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const sesion = await api.entrar({ email, password });
      iniciar(sesion);
      navegar(volverA ?? (sesion.usuario.rol === 'operador' ? '/operador' : '/estaciones'));
    } catch (err) {
      setError(mensajeDe(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="tarjeta formulario-angosto">
      <h1>Entrar</h1>
      {error && <Aviso tipo="error">{error}</Aviso>}
      {aviso && !error && <Aviso tipo="info">{aviso}</Aviso>}
      <form onSubmit={enviar} noValidate>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Contraseña
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        {demorado && <Aviso tipo="info">{AVISO_SERVIDOR_DESPERTANDO}</Aviso>}
      </form>
      <p className="nota">¿No tenés cuenta? <Link to="/registro">Creá una</Link>.</p>
    </section>
  );
}
