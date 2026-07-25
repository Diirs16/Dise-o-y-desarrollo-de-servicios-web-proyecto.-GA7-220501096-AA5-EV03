# GA7-220501096-AA5-EV03 — Diseño y Desarrollo de Servicios Web

Evidencia técnica: servicio backend funcional construido con **Node.js** y **Express**, aplicando
arquitectura limpia por **Separación de Responsabilidades** (independencia de roles), con
persistencia real en **MySQL** (Opción B — avanzada).

Dominio de ejemplo (el mismo usado en la sesión del instructor): *Sistema de Alertas Tempranas
para Calificación de Evidencias*, sobre fichas del programa Tecnólogo en Análisis y Desarrollo de
Software (fichas 3235901, 3235902, 3235904).

---

## 0. Requisitos previos

| Herramienta | Ya la tienes si... | Cómo verificar |
|---|---|---|
| Node.js 18+ | Instalado (v24 detectado en este equipo) | `node --version` |
| npm | Viene con Node.js | `npm --version` |
| MySQL | Detectado XAMPP en `C:\xampp\mysql` en este equipo | ver paso 1 |
| Postman (opcional) | Para probar los endpoints con interfaz gráfica | https://www.postman.com/downloads/ |

Si usas XAMPP (es lo que hay instalado en este equipo), todo lo que necesitas ya está: no hace
falta instalar MySQL aparte, solo **iniciarlo** (paso 1).

---

## 1. Iniciar MySQL

### Si usas XAMPP (tu caso)

1. Abre el **Panel de Control de XAMPP** (`C:\xampp\xampp-control.exe`).
2. Da clic en **Start** junto al módulo **MySQL**. Debe quedar en verde.
   - Si ya aparece "en ejecución" pero el paso 3 falla más abajo, dale **Stop** y luego **Start**
     de nuevo: a veces el proceso queda colgado sin aceptar conexiones aunque figure como iniciado.
3. Verifica que responde abriendo `http://localhost/phpmyadmin` en el navegador. Si carga, MySQL
   está listo.

### Si usas otro gestor (MySQL Workbench, servicio de Windows, WAMP, etc.)

Simplemente asegúrate de que el servicio de MySQL esté iniciado y anota **usuario, contraseña,
host y puerto** — los necesitas en el paso 3.

---

## 2. Instalar las dependencias del proyecto

Abre una terminal (PowerShell) dentro de la carpeta `GA7-220501096-AA5-EV03-Servicios` y ejecuta:

```bash
npm install
```

Esto descarga `express`, `mysql2` y `nodemon` a `node_modules/`. Solo se hace una vez.

---

## 3. Configurar la conexión a la base de datos

1. Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

(En PowerShell puro también funciona: `Copy-Item .env.example .env`)

2. Abre `.env` y ajusta los valores según tu instalación. En este equipo, XAMPP tiene MySQL
   configurado en el **puerto 3310** (no el 3306 por defecto), así que queda así:

```
PORT=3000
DB_HOST=localhost
DB_NAME=fichas_db
DB_USER=root
DB_PASSWORD=
DB_PORT=3310
```

XAMPP normalmente trae el usuario `root` **sin contraseña**, así que puedes dejar
`DB_PASSWORD` vacío. Si tu MySQL sí tiene contraseña, colócala ahí.

> **¿Cómo saber tu puerto real de MySQL?** Ábrelo en el Panel de Control de XAMPP con el botón
> **Config** de la fila MySQL → `my.ini`, y busca la línea `port=`. Si en tu equipo (o el de un
> compañero de ficha) aparece `3306` en vez de `3310`, usa ese valor en `DB_PORT`.

---

## 4. Crear la base de datos y la tabla

El script `db/schema.sql` crea la base `fichas_db`, la tabla `fichas` y dos registros de ejemplo.

### Opción A — con phpMyAdmin (más fácil si usas XAMPP)

1. Abre `http://localhost/phpmyadmin`.
2. Pestaña **SQL** (arriba).
3. Abre el archivo `db/schema.sql` de este proyecto, copia todo su contenido y pégalo en el cuadro.
4. Da clic en **Continuar/Go**.
5. Verifica en el panel izquierdo que aparezca la base `fichas_db` con la tabla `fichas` y 2 filas.

### Opción B — por línea de comandos

```bash
"C:\xampp\mysql\bin\mysql.exe" -u root --port=3310 < db/schema.sql
```

(Ajusta la ruta y el `--port` si tu MySQL no es de XAMPP o usa otro puerto, o agrega `-p` si tu
usuario tiene contraseña.)

---

## 5. Levantar el servidor

```bash
npm run dev
```

En consola debe aparecer:

```
Conexión exitosa a la base de datos
Servidor de la evidencia GA7-220501096-AA5-EV03 corriendo en http://localhost:3000
```

Si en vez de eso ves `Error al conectar a la base de datos: ...`, el servidor igual arranca (así
está diseñado, para no tumbar la app), pero los endpoints fallarán. Revisa la sección de
**Solución de problemas** más abajo.

Para detener el servidor: `Ctrl + C` en la terminal.

---

## 6. Probar el servicio

### Opción A — Postman (recomendado para la sustentación)

1. Abre Postman → **Import**.
2. Selecciona el archivo `postman/GA7-220501096-AA5-EV03.postman_collection.json` de este proyecto.
3. Ejecuta la petición **GET - Obtener todas las fichas** → debieras ver las 2 fichas de ejemplo.
4. Ejecuta la petición **POST - Crear ficha** (ya trae un body de ejemplo) → debieras ver un `201`
   con la ficha creada. Vuelve a correr el GET para confirmar que ahora aparecen 3 fichas.

### Opción B — PowerShell (sin instalar nada extra)

Con el servidor corriendo, en **otra** terminal:

```powershell
# Obtener todas las fichas
Invoke-RestMethod -Uri http://localhost:3000/api/fichas -Method GET

# Crear una ficha nueva
Invoke-RestMethod -Uri http://localhost:3000/api/fichas -Method POST -ContentType "application/json" -Body '{"numeroFicha":"2874099","programa":"ADSO"}'
```

### Opción C — navegador (solo para el GET)

Con el servidor corriendo, abre `http://localhost:3000/api/fichas` en el navegador.

---

## 7. Endpoints — referencia rápida

| Método | Ruta          | Descripción                          |
|--------|---------------|---------------------------------------|
| GET    | `/api/fichas` | Lista todas las fichas registradas   |
| POST   | `/api/fichas` | Crea una nueva ficha                  |

**GET /api/fichas** → `200 OK`

```json
{
  "mensaje": "Lista de fichas recuperada con éxito",
  "total": 2,
  "datos": [
    { "id": 1, "numeroFicha": "2874012", "programa": "ADSO", "tieneAlerta": 0 },
    { "id": 2, "numeroFicha": "2901345", "programa": "ADSO", "tieneAlerta": 1 }
  ]
}
```

**POST /api/fichas** — body:

```json
{ "numeroFicha": "2874099", "programa": "ADSO" }
```

→ `201 Created`

```json
{
  "mensaje": "Ficha registrada correctamente en el sistema",
  "fichaCreada": { "id": 3, "numeroFicha": "2874099", "programa": "ADSO", "tieneAlerta": false }
}
```

→ `400` si falta `numeroFicha` o `programa`. → `500` si hay un error del servidor o de base de
datos (por ejemplo, `numeroFicha` repetido, ya que es `UNIQUE`).

---

## 8. Cómo explicar la arquitectura (para la sustentación)

```
GA7-220501096-AA5-EV03-Servicios/
├── index.js                       # Punto de entrada: levanta el servidor
├── src/
│   ├── app.js                     # Configuración de Express y registro de rutas
│   ├── config/db.js               # Pool de conexión a MySQL
│   ├── routes/fichaRoutes.js      # Capa de Rutas
│   ├── controllers/fichaController.js  # Capa de Controladores
│   └── services/fichaService.js   # Capa de Servicios
└── db/schema.sql                  # Script de creación de tabla + datos de ejemplo
```

Cada capa tiene **un único rol** (independencia de roles):

1. **Routes** (`fichaRoutes.js`) — solo recibe la petición HTTP (`GET`/`POST`) y la delega al
   controlador correspondiente. No sabe nada de lógica de negocio ni de datos.
2. **Controllers** (`fichaController.js`) — gestiona `req`/`res`: valida que vengan los campos
   obligatorios y arma la respuesta HTTP (código de estado + JSON). No accede directamente a la
   base de datos.
3. **Services** (`fichaService.js`) — único punto de acceso a los datos: aquí van las consultas
   SQL (`SELECT`, `INSERT`) contra MySQL a través del pool de `config/db.js`.

Si te preguntan **por qué separar así**: si mañana cambias de MySQL a otra base de datos, solo
modificas `fichaService.js` — rutas y controladores quedan intactos. Y si cambias de Express a
otro framework, solo tocas rutas/controladores — el servicio no se entera.

---

## 9. Solución de problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `Error al conectar a la base de datos: connect ECONNREFUSED` o `(10061)` | MySQL no está corriendo o no terminó de iniciar | En XAMPP: Stop y Start de nuevo el módulo MySQL; espera unos segundos y reintenta `npm run dev` |
| `ER_ACCESS_DENIED_ERROR` | Usuario/contraseña incorrectos en `.env` | Revisa `DB_USER`/`DB_PASSWORD` contra tu configuración real de MySQL |
| `ER_BAD_DB_ERROR: Unknown database 'fichas_db'` | No ejecutaste `db/schema.sql` | Repite el paso 4 |
| `EADDRINUSE: address already in use :::3000` | Ya hay algo corriendo en el puerto 3000 (quizás otra instancia del mismo servidor) | Cierra la otra terminal, o cambia `PORT` en `.env` |
| POST responde `500` con "Error al guardar la ficha" | `numeroFicha` repetido (la columna es `UNIQUE`) | Usa un `numeroFicha` distinto |
| `Cannot find module 'express'` | No corriste `npm install` | Ejecuta el paso 2 |

---

## Referencia de la sesión de clase

- Instructor: Ing. Miguel Andrés Arévalo Vela
- Sesión 1 (arquitectura y organización): 14 de junio de 2026
- Sesión 2 (persistencia de datos): 16 de junio de 2026
- Fichas: 3235901, 3235902, 3235904
