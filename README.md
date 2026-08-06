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

Esto descarga `express`, `mysql2`, `bcryptjs`, `jsonwebtoken`, `dotenv` y `nodemon` a
`node_modules/`. Solo se hace una vez.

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

JWT_SECRET=<genera el tuyo, ver abajo>
JWT_EXPIRES_IN=1h

SEED_USER_EMAIL=admin@sena.edu.co
SEED_USER_PASSWORD=Admin123!
SEED_USER_NOMBRE=Administrador Fichas
```

`JWT_SECRET` es la clave con la que se firman los tokens: **nunca** la subas a un repositorio
público ni reutilices el valor de ejemplo. Genera una propia con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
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

## 4.1 Crear el usuario de prueba (login)

Con la BD ya creada, ejecuta:

```bash
npm run seed
```

Esto inserta (o actualiza) un usuario cuya contraseña se guarda **cifrada con bcrypt**
(`bcryptjs`, 10 rounds de salt) — nunca en texto plano. Por defecto usa las credenciales de
`SEED_USER_EMAIL` / `SEED_USER_PASSWORD` del `.env` (`admin@sena.edu.co` / `Admin123!`).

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
3. Ejecuta **GET - Obtener todas las fichas (sin token -> 401)** → debieras ver `401 Unauthorized`
   ("No token provided"). Así se confirma que la ruta quedó protegida.
4. Ejecuta **POST - Login** con el body de ejemplo (`admin@sena.edu.co` / `Admin123!`) → copia el
   valor completo del campo `token` de la respuesta (incluye `Bearer `).
5. En Postman, crea una variable de colección/entorno `token` con ese valor (sin el prefijo
   `Bearer `, la colección ya lo antepone en el header `Authorization: Bearer {{token}}`).
6. Ejecuta **GET - Obtener todas las fichas (con token)** → ahora responde `200 OK` con las fichas.
7. Ejecuta **POST - Crear ficha (con token)** → debieras ver un `201` con la ficha creada.

### Opción B — PowerShell (sin instalar nada extra)

Con el servidor corriendo, en **otra** terminal:

```powershell
# Login: obtener el token
$login = Invoke-RestMethod -Uri http://localhost:3000/api/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@sena.edu.co","password":"Admin123!"}'
$token = $login.token

# Obtener todas las fichas (con token)
Invoke-RestMethod -Uri http://localhost:3000/api/fichas -Method GET -Headers @{ Authorization = $token }

# Crear una ficha nueva (con token)
Invoke-RestMethod -Uri http://localhost:3000/api/fichas -Method POST -ContentType "application/json" -Headers @{ Authorization = $token } -Body '{"numeroFicha":"2874099","programa":"ADSO"}'
```

### Opción C — navegador

Ya no aplica para `/api/fichas`: al quedar protegida por JWT, una petición GET directa desde el
navegador (sin cabecera `Authorization`) devuelve `401 Unauthorized`.

---

## 7. Endpoints — referencia rápida

| Método | Ruta               | Protegida | Descripción                          |
|--------|--------------------|-----------|---------------------------------------|
| POST   | `/api/auth/login`  | No        | Autentica un usuario y devuelve un JWT |
| GET    | `/api/fichas`      | Sí (JWT)  | Lista todas las fichas registradas   |
| POST   | `/api/fichas`      | Sí (JWT)  | Crea una nueva ficha                  |

**POST /api/auth/login** — body:

```json
{ "email": "admin@sena.edu.co", "password": "Admin123!" }
```

→ `200 OK`

```json
{
  "mensaje": "¡Autenticación exitosa!",
  "usuario": { "id": 1, "email": "admin@sena.edu.co", "nombre": "Administrador Fichas" },
  "token": "Bearer eyJhbGciOi..."
}
```

→ `400` si falta `email` o `password`. → `401` si las credenciales son incorrectas.

Para consumir `/api/fichas` copia el valor de `token` completo (incluye el prefijo `Bearer `) y
pégalo en la cabecera `Authorization` de la petición. Sin esa cabecera, o con un token inválido
o expirado, el middleware responde `401`/`403` antes de tocar la base de datos.

**GET /api/fichas** (con `Authorization: Bearer <token>`) → `200 OK`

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
├── index.js                       # Punto de entrada: carga .env y levanta el servidor
├── src/
│   ├── app.js                     # Configuración de Express, registro de rutas y middleware
│   ├── config/db.js               # Pool de conexión a MySQL
│   ├── middlewares/authMiddleware.js   # Verifica el JWT en rutas protegidas
│   ├── routes/fichaRoutes.js      # Capa de Rutas (fichas)
│   ├── routes/authRoutes.js       # Capa de Rutas (login)
│   ├── controllers/fichaController.js  # Capa de Controladores (fichas)
│   ├── controllers/authController.js   # Capa de Controladores (login)
│   ├── services/fichaService.js   # Capa de Servicios (fichas)
│   └── services/authService.js    # Capa de Servicios (bcrypt + JWT)
├── db/schema.sql                  # Script de creación de tablas + datos de ejemplo
└── db/seed.js                     # Crea el usuario de prueba con contraseña cifrada
```

Cada capa tiene **un único rol** (independencia de roles):

1. **Routes** (`fichaRoutes.js`, `authRoutes.js`) — solo reciben la petición HTTP y la delegan al
   controlador correspondiente. No saben nada de lógica de negocio ni de datos.
2. **Controllers** (`fichaController.js`, `authController.js`) — gestionan `req`/`res`: validan
   que vengan los campos obligatorios y arman la respuesta HTTP (código de estado + JSON). No
   acceden directamente a la base de datos ni firman tokens.
3. **Services** (`fichaService.js`, `authService.js`) — único punto de acceso a los datos y a la
   lógica sensible: las consultas SQL contra MySQL, el hash/verificación de contraseñas con
   `bcryptjs` y la firma/verificación de JWT con `jsonwebtoken`.
4. **Middlewares** (`authMiddleware.js`) — intercepta la petición *antes* de llegar a la ruta:
   extrae el token del header `Authorization`, lo valida y solo si es correcto llama a `next()`.

Si te preguntan **por qué separar así**: si mañana cambias de MySQL a otra base de datos, solo
modificas los `*Service.js` — rutas y controladores quedan intactos. Y si cambias de Express a
otro framework, solo tocas rutas/controladores — el servicio no se entera.

### Módulo de autenticación (JWT + bcrypt)

- **Registro/seed** (`db/seed.js`): la contraseña nunca se guarda en texto plano — se cifra con
  `bcrypt.hash(password, 10)` (10 rounds de salt) antes de insertarla en `usuarios.password_hash`.
- **Login** (`POST /api/auth/login`, `authService.validarCredenciales`): busca el usuario por
  email y compara la contraseña recibida contra el hash guardado con `bcrypt.compare()` — la
  contraseña en texto plano nunca se compara ni se almacena directamente.
- **Emisión del token** (`authService.generarToken`): si las credenciales son válidas, se firma
  un JWT con `jsonwebtoken` (`jwt.sign`) usando `JWT_SECRET` (clave secreta solo del servidor,
  fuera del código fuente, en `.env`) y expiración configurable (`JWT_EXPIRES_IN`, 1h por
  defecto). El payload solo lleva `id`, `email` y `nombre` — nunca la contraseña ni el hash.
- **Protección de rutas** (`authMiddleware.verificarAutenticacion`): toda petición a
  `/api/fichas` pasa primero por este middleware, que extrae el token de
  `Authorization: Bearer <token>`, lo valida con `jwt.verify()` y solo dejar pasar la petición si
  la firma y la expiración son correctas. Sin token → `401`. Token inválido o vencido → `403`.

### Contraseña cifrada vs. token firmado (no confundir)

Son dos mecanismos distintos y no deben mezclarse conceptualmente:

| | Contraseña (bcrypt) | Token (JWT) |
|---|---|---|
| Operación | **Cifrado irreversible** (hash) | **Firma digital** (HMAC-SHA256) |
| ¿Se puede leer el contenido? | No, ni el propio servidor puede revertir el hash | Sí — el payload (`id`, `email`, `nombre`) va en Base64, legible por cualquiera que lo intercepte (probalo en [jwt.io](https://jwt.io)) |
| ¿Qué evita que lo roben/falsifiquen? | Nunca viaja ni se guarda en texto plano | La firma: sin conocer `JWT_SECRET` nadie puede generar un token válido ni modificar uno existente sin invalidar la firma |
| Protección adicional | Salt de 10 rounds (anti fuerza bruta / rainbow tables) | Expiración corta (`JWT_EXPIRES_IN=1h`) — un token robado deja de servir automáticamente |

**Importante para producción:** el servidor corre por ahora en `http://localhost` (HTTP plano),
suficiente para la evidencia académica en un mismo equipo. Si este backend se despliega en un
servidor real, el tráfico debe ir por **HTTPS/TLS** — ahí sí el token queda cifrado en tránsito
mientras viaja por la red; JWT por sí solo nunca reemplaza esa capa.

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
| `Error: JWT_SECRET no está configurado...` | Falta la variable en `.env` | Genera un valor con el comando del paso 3 y agrégalo a `.env` |
| `{"mensaje":"No token provided"}` (401) | No enviaste la cabecera `Authorization` | Haz login primero y copia el `token` completo en el header |
| `{"mensaje":"Token inválido o expirado"}` (403) | El JWT venció (`JWT_EXPIRES_IN`) o es incorrecto | Vuelve a hacer login para obtener un token nuevo |
| `{"mensaje":"Correo o contraseña incorrectos"}` (401) en login | El usuario no existe o la contraseña no coincide | Corre `npm run seed` para crear el usuario de prueba |

---

## Referencia de la sesión de clase

- Instructor: Ing. Miguel Andrés Arévalo Vela
- Sesión 1 (arquitectura y organización): 14 de junio de 2026
- Sesión 2 (persistencia de datos): 16 de junio de 2026
- Fichas: 3235901, 3235902, 3235904
