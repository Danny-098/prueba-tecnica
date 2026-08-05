# Prueba Técnica — Sistema de Pagos

API REST de gestión de pagos con tarjetas y un servicio externo en Python que
aprueba o rechaza transacciones de forma aleatoria (80% aprobado / 20% rechazado).

## Arquitectura

```
┌────────────┐   HTTP   ┌──────────────────────────┐   HTTP    ┌─────────────────┐
│ PostgreSQL │◄────────►│  backend (Node + Prisma)  │◄─────────►│ servicio-pago    │
└────────────┘  Prisma  │                          │  /procesar │ (Python stdlib) │
                        │  Express 5 · tsx · Zod 4 │            └─────────────────┘
                        └──────────────────────────┘
```

- **`backend/`** — API REST en Node.js (Express 5, TypeScript estricto, Prisma 7
  con PostgreSQL, Zod 4 para validación, Container de dependencias propio).
- **`servicio-pago/`** — microservicio en Python sin dependencias externas
  (`http.server` de la biblioteca estándar) que procesa cada pago.

## Requisitos

- Node.js ≥ 20 (probado con Node 24)
- pnpm ≥ 10
- Python ≥ 3.11 (sin paquetes extra)
- PostgreSQL ≥ 14 corriendo localmente

## Estructura del proyecto

```
prueba-tecnica/
├── backend/
│   ├── prisma/
│   │   ├── schema/            # modelos User, Card, Payment
│   │   └── migrations/        # migraciones SQL versionadas
│   ├── src/
│   │   ├── bootstrap/         # container + composition root
│   │   ├── config/            # env, prisma service, error handler
│   │   ├── exceptions/        # excepciones HTTP propias
│   │   ├── middlewares/       # authenticate, validate, errorHandler
│   │   ├── modules/           # auth, card, payment
│   │   ├── routes/            # montaje de rutas
│   │   ├── types/             # tipos compartidos
│   │   └── server.ts          # entry point
│   ├── .env.example
│   └── package.json
├── servicio-pago/
│   └── main.py                # servicio de pagos (80/20)
└── postman/                   # colección + environment para importar
```

## Puesta en marcha

### 1. Base de datos

Crea la base de datos (ajusta credenciales a tu instalación local):

```bash
psql -U postgres -c "CREATE DATABASE prueba_tecnica;"
```

### 2. Backend

```bash
cd backend
pnpm install
```

Crea tu `.env` a partir del ejemplo y ajusta `DATABASE_URL` (usuario, contraseña
y base de datos de tu PostgreSQL) y `JWT_SECRET`:

```bash
cp .env.example .env            # Linux/macOS (Git Bash)
# o en PowerShell (Windows):
Copy-Item .env.example .env
```

Aplica las migraciones (regenera también el cliente Prisma) y arranca:

```bash
pnpm prisma migrate dev        # aplica migraciones y genera el cliente
pnpm dev                        # arranca la API en http://localhost:3000
```

> Las migraciones van versionadas en el repo; en CI o entornos no interactivos
> usa `pnpm prisma migrate deploy` en lugar de `migrate dev`.

### 3. Servicio de pagos (Python)

En otra terminal (debe quedarse **corriendo**; si no está activo al crear un pago,
la API responde `502`):

```bash
cd servicio-pago
python main.py                  # arranca en http://127.0.0.1:8000
# En Windows, si `python` no se encuentra: py main.py
```

Endpoint de salud: `GET http://127.0.0.1:8000/health`

## Probar rápido (curl)

Con los dos servicios arriba, en otra terminal:

```bash
# Salud de la API
curl http://localhost:3000/

# Registro (devuelve accessToken + refreshToken)
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana Torres","email":"ana@test.com","password":"claveSegura1","confirmPassword":"claveSegura1"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@test.com","password":"claveSegura1"}'
```

Con el `accessToken` que devuelve cualquiera de los dos (variable `TOKEN`):

```bash
# Salud del servicio Python
curl http://127.0.0.1:8000/health

# Crear tarjeta (solo se guarda last4 + brand + huella)
curl -X POST http://localhost:3000/cards -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"holderName":"Ana Torres","number":"4111 1111 1111 1111","expirationMonth":12,"expirationYear":2028,"cvv":"123"}'

# Crear pago (OJO: guarda el id de la tarjeta como CARD_ID)
curl -X POST http://localhost:3000/payments -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"cardId":CARD_ID,"amount":150.50,"description":"Compra de prueba"}'
```

## Variables de entorno (`backend/.env`)

| Variable              | Descripción                                   | Default                      |
|-----------------------|-----------------------------------------------|------------------------------|
| `APP_PORT`            | Puerto de la API                              | `3000`                       |
| `APP_ENV`             | `development` / `production`                  | `development`                |
| `DATABASE_URL`        | Cadena de conexión PostgreSQL                 | (obligatorio)                |
| `JWT_SECRET`          | Secreto para firmar JWT                       | (obligatorio)                |
| `JWT_ACCESS_TTL`      | Vigencia del access token (p. ej. `15m`)      | `15m`                        |
| `JWT_REFRESH_TTL`     | Vigencia del refresh token (p. ej. `7d`)      | `7d`                         |
| `AUTH_RATE_LIMIT`     | Intentos de login/refresh por 15 min          | `10`                         |
| `PAYMENT_SERVICE_URL` | URL del servicio Python                       | `http://127.0.0.1:8000`      |
| `CARD_FINGERPRINT_SECRET` | Secreto para huella de tarjetas (default: `JWT_SECRET`) | `JWT_SECRET` |

## API

### Autenticación — `/auth`

| Método | Ruta         | Descripción                          |
|--------|--------------|--------------------------------------|
| POST   | `/register`  | Crear cuenta (name, email, password, confirmPassword) → tokens |
| POST   | `/login`     | Iniciar sesión → tokens              |
| POST   | `/refresh`   | Rotar refresh token → par nuevo      |
| POST   | `/logout`    | Revocar refresh token                |
| GET    | `/me`        | Perfil del usuario autenticado       |

`POST /register` y `POST /login` devuelven `{ "accessToken", "refreshToken" }`.
Usa `Authorization: Bearer <accessToken>` en el resto de rutas.

### Tarjetas — `/cards` (protegidas)

| Método | Ruta      | Descripción                            |
|--------|-----------|----------------------------------------|
| GET    | `/`       | Listar tarjetas del usuario            |
| POST   | `/`       | Registrar tarjeta (validación Luhn)    |
| GET    | `/:id`    | Detalle de una tarjeta                 |
| PATCH  | `/:id`    | Actualizar tarjeta                     |
| DELETE | `/:id`    | Baja lógica (borrado suave)            |

Los registros guardan **solo los últimos 4 dígitos y la marca** (`last4`, `brand`);
el número completo y el CVV nunca se persisten. Para evitar registrar el mismo
plástico dos veces se calcula una **huella HMAC-SHA256 del número** (con el
secreto `CARD_FINGERPRINT_SECRET`) con índice único por usuario: re-registrar la
misma tarjeta devuelve **409**, y volver a registrar una tarjeta borrada
**reactiva la fila** (conserva su historial).

```json
{
  "holderName": "Ana Torres",
  "number": "4111 1111 1111 1111",
  "expirationMonth": 12,
  "expirationYear": 2028,
  "cvv": "123"
}
```

### Pagos — `/payments` (protegidas)

| Método | Ruta      | Descripción                                          |
|--------|-----------|------------------------------------------------------|
| GET    | `/`       | Historial de pagos del usuario                       |
| POST   | `/`       | Crear pago → el backend consulta al servicio Python  |
| GET    | `/:id`    | Detalle de un pago                                   |

```json
{
  "cardId": 1,
  "amount": 150.50,
  "description": "Compra de prueba"
}
```

`POST /payments` valida la tarjeta (debe pertenecer al usuario), llama a
`POST {PAYMENT_SERVICE_URL}/procesar` y persiste el resultado
(`approved`/`rejected` + `transactionId`).

### Códigos de error

| Código | Caso                                                         |
|--------|--------------------------------------------------------------|
| 400    | Petición malformada                                          |
| 401    | Sin token / token inválido o expirado / credenciales malas   |
| 404    | Recurso inexistente o de otro usuario (anti-IDOR)            |
| 409    | Correo ya registrado                                         |
| 422    | Validación de Zod fallida                                    |
| 429    | Demasiados intentos de login/refresh                         |
| 500    | Error interno                                                |
| 502    | Servicio de pagos Python no disponible o respuesta inválida  |

## Seguridad y decisiones

- Contraseñas con **bcrypt** (cost 12).
- **Access token** (15 min) + **refresh token** (7 días) con **rotación**:
  cada refresco revoca el anterior y emite un par nuevo. El refresh se
  almacena como hash SHA-256, nunca en claro.
- **Detección de reuso**: reutilizar un refresh ya revocado revoca la familia
  completa del usuario.
- Rate limiting en login/refresh (`AUTH_RATE_LIMIT`).
- **Anti-IDOR**: todas las consultas de tarjetas y pagos se filtran por el
  `userId` del token; acceder a datos ajenos devuelve `404`.
- Montos como `DECIMAL(12,2)` (no flotantes); en JSON se serializan como string.
- Borrado suave de tarjetas (`deletedAt`); `Payment.card` usa `Restrict` para
  no borrar físicamente tarjetas con movimientos. La huella de tarjeta
  (`fingerprint`) nunca se expone en las respuestas.

## Scripts (`backend/`)

| Comando                 | Descripción                                   |
|-------------------------|-----------------------------------------------|
| `pnpm dev`              | Arranca con recarga en caliente (tsx watch)   |
| `pnpm start`            | Arranca en producción (tsx)                   |
| `pnpm typecheck`        | `tsc --noEmit` (sin emitir)                   |
| `pnpm prisma migrate dev` | Aplica migraciones y regenera el cliente    |

> El cliente de Prisma se ejecuta vía `tsx` (los módulos generados no usan
> extensiones de archivo), por lo que no se genera un build de TypeScript.

## Pruebas con Postman

1. Importa `postman/PruebaTecnica.postman_collection.json` y
   `postman/PruebaTecnica.postman_environment.json`.
2. Selecciona el environment importado y comprueba que `baseUrl` apunta a
   `http://localhost:3000`.
3. Ejecuta **Login** (usa un usuario existente o **Register** antes). El script
   guarda automáticamente `accessToken` y `refreshToken` para el resto de la
   colección.
4. La colección incluye casos de éxito y de error
   (tarjeta ajena `404`, monto inválido `422`, servicio Python apagado `502`).