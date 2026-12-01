import { useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './api/endpoints';
import { RutaProtegida, useTitulo } from './componentes/Comunes';
import { useSesion } from './sesion';
import Entrar from './paginas/Entrar';
import Registro from './paginas/Registro';
import Estaciones from './paginas/Estaciones';
import DetalleEstacion from './paginas/DetalleEstacion';
import MiActividad from './paginas/MiActividad';
import Historial from './paginas/Historial';
import PanelOperador from './paginas/operador/PanelOperador';

function Encabezado() {
  const { sesion, cerrar } = useSesion();
  const navegar = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const rol = sesion?.usuario.rol;

  function salir() {
    // RN37: avisa al servidor para que el token deje de servir. No hace falta esperar la respuesta:
    // el pedido ya salió con el token, y si falla (sin conexión), igual se sale en este navegador.
    api.salir().catch(() => undefined);
    cerrar();
    setAbierto(false);
    navegar('/entrar');
  }

  const cerrarMenu = () => setAbierto(false);

  return (
    <header className="encabezado">
      <div className="encabezado-interior">
        <Link to="/" className="marca" onClick={cerrarMenu}>
          <span className="marca-icono" aria-hidden="true">●</span> RodaBarrio
        </Link>
        <button className="boton-menu" aria-expanded={abierto} aria-controls="menu-principal" onClick={() => setAbierto(!abierto)}>
          Menú
        </button>
        <nav id="menu-principal" className={abierto ? 'menu abierto' : 'menu'} aria-label="Principal">
          {rol !== 'operador' && <NavLink to="/estaciones" onClick={cerrarMenu}>Estaciones</NavLink>}
          {rol === 'vecino' && <NavLink to="/mi-actividad" onClick={cerrarMenu}>Mi actividad</NavLink>}
          {rol === 'vecino' && <NavLink to="/historial" onClick={cerrarMenu}>Historial</NavLink>}
          {rol === 'operador' && <NavLink to="/operador" onClick={cerrarMenu}>Panel del operador</NavLink>}
          {sesion ? (
            <>
              <span className="usuario-actual">{sesion.usuario.nombre}</span>
              <button className="boton-enlace" onClick={salir}>Salir</button>
            </>
          ) : (
            <>
              <NavLink to="/entrar" onClick={cerrarMenu}>Entrar</NavLink>
              <NavLink to="/registro" onClick={cerrarMenu}>Crear cuenta</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function NoEncontrada() {
  useTitulo('Página no encontrada');
  return <section className="tarjeta"><h1>Página no encontrada</h1><p><Link to="/">Volver al inicio</Link></p></section>;
}

function Inicio() {
  const { sesion } = useSesion();
  return <Navigate to={sesion?.usuario.rol === 'operador' ? '/operador' : '/estaciones'} replace />;
}

export default function App() {
  return (
    <>
      <Encabezado />
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/estaciones" element={<Estaciones />} />
          <Route path="/estaciones/:id" element={<DetalleEstacion />} />
          <Route path="/mi-actividad" element={<RutaProtegida rol="vecino"><MiActividad /></RutaProtegida>} />
          <Route path="/historial" element={<RutaProtegida rol="vecino"><Historial /></RutaProtegida>} />
          <Route path="/operador" element={<RutaProtegida rol="operador"><PanelOperador /></RutaProtegida>} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <footer className="pie">Asociación Vecinal Los Aromos · RodaBarrio</footer>
    </>
  );
}
