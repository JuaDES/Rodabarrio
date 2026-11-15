import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/endpoints';
import { Aviso, mensajeDe } from '../componentes/Comunes';
import { useSesion } from '../sesion';

export default function Entrar() {
  const { iniciar } = useSesion();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const sesion = await api.entrar({ email, password });
      iniciar(sesion);
      navegar(sesion.usuario.rol === 'operador' ? '/operador' : '/estaciones');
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
      <form onSubmit={enviar} noValidate>
        <label>Email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Contraseña
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="nota">¿No tenés cuenta? <Link to="/registro">Creá una</Link>.</p>
    </section>
  );
}
