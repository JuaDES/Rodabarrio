# Cómo usar el plan con Claude Code

Claude Code es Claude trabajando directamente en la carpeta del proyecto: lee el código, corre los tests, prueba la API y edita archivos, pidiendo permiso antes de cada acción.

## 1. Instalar (una sola vez)

En una terminal (en VS Code: **Terminal → New Terminal**, mejor la de tipo **Command Prompt**):

```
npm install -g @anthropic-ai/claude-code
claude --version
```

Necesita Node.js 18 o superior y una cuenta de Claude con un plan que incluya Claude Code. La primera vez que lo abrís, te pide iniciar sesión en el navegador.

## 2. Copiar el kit al proyecto

Copiá los archivos del kit en la **carpeta raíz del proyecto**, la misma donde están `README.md` y `AGENTS.md`, respetando estas rutas:

| Archivo del kit | Dónde va en el proyecto |
|---|---|
| `CLAUDE.md` | `<proyecto>\CLAUDE.md` |
| `.claude\commands\auditar.md` | `<proyecto>\.claude\commands\auditar.md` |
| `.claude\commands\mejora.md` | `<proyecto>\.claude\commands\mejora.md` |
| `.claude\commands\muestra.md` | `<proyecto>\.claude\commands\muestra.md` |
| `.claude\commands\profe.md` | `<proyecto>\.claude\commands\profe.md` |
| `docs\testing\plan-de-trabajo.md` | `<proyecto>\docs\testing\plan-de-trabajo.md` |
| `docs\testing\hallazgos.md` | `<proyecto>\docs\testing\hallazgos.md` |
| `docs\testing\como-usar-claude-code.md` | `<proyecto>\docs\testing\como-usar-claude-code.md` |

Notas:
- Si ya existe un `CLAUDE.md`, pegá el contenido del nuevo al final del que ya tenés.
- La línea `@AGENTS.md` hace que Claude Code lea también las reglas de los agentes. Si tu proyecto no tiene `AGENTS.md`, borrá esa línea.

Para guardarlos en Git, después de abrir Claude Code (paso 3) pedile: "Hacé commit y push de los archivos del plan de testing".

**Git y GitHub desde Claude Code.** Claude Code ejecuta los comandos en la terminal de tu computadora, con tu cuenta de GitHub. Puede crear ramas, hacer commits, `git push` y merges por vos. Antes de cada comando te muestra qué va a ejecutar y te pide permiso. Si nunca subiste nada desde esa computadora, la primera vez que haga `git push` se abre el navegador para iniciar sesión en GitHub.

## 3. Abrir Claude Code en el proyecto

Desde la terminal, parado en la carpeta del proyecto:

```
claude
```

Claude Code lee `CLAUDE.md` automáticamente, así que ya conoce las reglas de esta etapa.

**Mensaje para arrancar** (copialo tal cual la primera vez):

> Ahora vamos a trabajar a full con el Proyecto Final. El profesor me pidió hacerle testing: probar romperlo, destruirlo y masacrarlo para encontrar dónde es débil y dónde falla, y mejorar todo eso. Tengo que mostrarle las mejoras por partes: primero detectar las fallas, anotarlas ("mejorar en… y…") y aplicarlas. Después de cada muestra, el profesor decide si me pide otra mejora o me deja libre. Por eso no quiero que corrijas todo de una: dividí el trabajo en partes de una o dos mejoras, como dice `docs/testing/plan-de-trabajo.md`, respetando los horarios de ese plan. Leé `CLAUDE.md`, el plan y `docs/testing/hallazgos.md`, decime si entendiste todo y hacé ahora todas las preguntas que necesites. Después arrancamos con `/auditar`.

## 4. Comandos del kit

Se escriben dentro de Claude Code, como un mensaje:

| Comando | Cuándo usarlo | Qué hace |
|---|---|---|
| `/auditar` | Una vez, al principio (Parte 0) | Intenta romper todo y anota cada falla en `hallazgos.md`, sin corregir nada |
| `/mejora H01` o `/mejora H03 H04` | Entre clases | Corrige solo esos hallazgos: reproduce, propone, espera tu OK, test primero, corrige |
| `/muestra` | Antes de cada clase | Arma el guion para mostrarle al profesor lo corregido |
| `/profe lo que dijo` | Después de cada clase | Registra la respuesta del profesor y agrega lo que pidió primero en la cola |

## 5. El ciclo de cada parte, paso a paso

**1. Pedir la corrección:** en Claude Code, `/mejora H01`. Claude Code crea sola la rama `mejora/H01-...` a partir de `main`.
- Si querés ver el plan antes de que toque nada, apretá **Shift+Tab** hasta que abajo diga **plan mode**. En ese modo Claude Code solo investiga y propone, sin editar. Cuando estés conforme con el plan, aprobalo.
- Claude Code pide permiso antes de editar archivos o ejecutar comandos. Leé qué va a hacer antes de aceptar.

**2. Guardar la parte:** al terminar, Claude Code hace el commit (por ejemplo, `H01: solo el dueño puede ver y modificar sus reservas`) y sube la rama a GitHub. No la une a `main` todavía, así la versión publicada sigue sin el cambio para mostrar el antes.

**3. Antes de la clase:** en Claude Code, `/muestra`.
- Para mostrar el **antes**, usá la versión publicada (Netlify/Render), que todavía no tiene el cambio.
- Para mostrar el **después**, usá tu computadora con la rama nueva (`npm run dev` en backend y frontend) y corré el test nuevo.

**4. Después de la clase:** en Claude Code, `/profe` con lo que dijo el profesor. Por ejemplo: `/profe aprobó y pidió que el teléfono tenga 10 dígitos`. Si el profesor aprobó, Claude Code une la rama a `main` y hace el push. Render y Netlify se actualizan solos.

## 6. Consejos

- **Un día, una parte.** Cuando empieces otra parte, escribí `/clear` para que Claude Code arranque limpio. La memoria entre días está en `docs/testing/hallazgos.md`, que lee siempre al empezar.
- Para seguir la conversación anterior: `claude -c`.
- Para frenar a Claude Code en medio de algo: **Esc**.
- **Nunca le pegues el contenido de `.env`** ni contraseñas.
- No apruebes comandos que no entiendas: preguntale primero qué hacen. Prestá atención especial a `git push --force`, `git reset --hard` y cualquier comando que borre: no hacen falta en este plan.
- Si el profesor pide algo que cambia una regla del negocio, primero se cambia `docs/spec.md`, después el test y después el código.
