# AgenteAI Frontend

Frontend independiente en React + Vite para consultar el backend Flask de AgenteAI.

## Requisitos

- Node.js 20 o superior
- Backend Python ejecutándose en `http://127.0.0.1:5000`

## Desarrollo

Primero inicia el backend desde la carpeta `AgentAI`:

```powershell
python -m pip install -r requirements.txt
python stockAiServ.py
```

Luego, desde esta carpeta `AgenteAI front`, inicia el frontend:

```powershell
npm install
npm run dev
```

Abre la URL que imprime Vite, normalmente `http://127.0.0.1:5173`.

Si el backend está en otra dirección, copia `.env.example` a `.env` y configura
`VITE_API_BASE_URL`. El archivo `.env` está excluido de Git.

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
