# AgenteAI Frontend

Frontend independiente en React + Vite para consultar el backend Flask de AgenteAI.

## Requisitos

- Node.js 20 o superior
- Backend Python ejecutándose en `http://127.0.0.1:5000`

## Desarrollo

Primero inicia el backend desde la carpeta `AgentAI`:

```powershell
Copy-Item .env.example .env # solo si todavía no existe .env
python -m pip install -r requirements.txt
python stockAiServ.py
```

Luego, desde esta carpeta `AgenteAI front`, inicia el frontend:

```powershell
Copy-Item .env.example .env # solo si todavía no existe .env
npm install
npm run dev
```

Abre la URL que imprime Vite, normalmente `http://127.0.0.1:5173`.

El frontend tiene su propio `.env` (excluido de Git). Cambia
`VITE_API_BASE_URL` por la URL pública del backend al desplegar. Vite incorpora
este valor en el build, así que hay que volver a ejecutar `npm run build` después
de cambiarlo. Al clonar el proyecto, crea `.env` desde `.env.example` si aún no
existe.

El backend también usa un `.env` propio, creado desde su `.env.example`.
Configura allí `FRONTEND_ORIGIN` con uno o más orígenes exactos separados por
comas (sin rutas finales) y conserva `GEMINI_API_KEY` y `FLASK_SECRET_KEY` como
secretos. En hosting HTTPS, usa
`SESSION_COOKIE_SECURE=true`. Si frontend y backend están en sitios distintos,
configura además `SESSION_COOKIE_SAMESITE=None`; para desarrollo local, deja los
valores predeterminados (`Lax` y `false`). No subas ninguno de los archivos
`.env` a Git.

## Formato del inventario

Admite CSV y XLSX. La primera hoja del XLSX o la cabecera del CSV debe incluir:

- `producto`
- `stock_actual`
- `ventas_ultimos_7_dias`

En `public/examples/` hay ejemplos CSV y XLSX con 100 productos. La pantalla
también permite cargar esa demo directamente.

El archivo se envía a Flask para validarlo; el servidor lo procesa en memoria y
no lo persiste. El inventario validado se mantiene en el estado de la página y se
envía al agente al hacer la consulta.

## Cuentas, historial y aprendizaje

Puedes crear una cuenta local o iniciar sesión. Las consultas se guardan por
usuario en SQLite (`data/agentai.sqlite3`, dentro del backend), y cada persona
puede registrar si repuso un producto y qué cantidad pidió. Con al menos 20
decisiones que incluyan ambos resultados, el backend entrena un modelo personal;
si hay al menos 5 reposiciones positivas, también aprende cantidades. No se
entrena con las respuestas de Gemini.

Este acceso es un prototipo local, no un sistema listo para producción. Configura
`FLASK_SECRET_KEY` en el `.env` del backend y no reutilices contraseñas
importantes.

### Perfiles sintéticos para una demo

En los `.env` locales activa `DEMO_MODE=true` en el backend y
`VITE_DEMO_MODE=true` en el frontend. El login muestra un botón que genera las
cuentas y sus modelos:

```powershell
npm run dev
```

El botón llama al endpoint `POST /demo/seed`. Se crean tres cuentas aisladas
(`demo_anticipado`, `demo_equilibrado` y `demo_conservador`), todas con
contraseña `demo1234`, cada una con 400 decisiones sintéticas y su propio modelo
entrenado. `demo_anticipado` tiene el plan Premium; las otras dos, Freemium. Premium
permite buscar, filtrar y paginar todo el historial de decisiones, además de
exportar recomendaciones a CSV. Freemium muestra las 20 decisiones más recientes
y las recomendaciones básicas. Las cuentas normales nuevas empiezan en Freemium.

La demo no procesa pagos. Si las cuentas ya existen, se conserva su historial y
modelo, pero el generador les asigna el plan configurado para cada perfil.
También puedes ejecutar `python -m stock_ai.demo_seed` desde la raíz del backend.

El endpoint es público mientras `DEMO_MODE=true`. En Render, activa también
`VITE_DEMO_MODE=true` para mostrar el botón y desactiva ambos valores al
terminar la presentación. No habilites este generador en un entorno con datos
reales.
