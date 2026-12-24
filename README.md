# Warranty: garantías de productos

Aplicación full stack para guardar las garantías de lo que comprás, con la foto del ticket, y ver cuánto tiempo le queda a cada una.

- **Web:** https://vigente-garantias.vercel.app (el botón "Probar la demo" crea una cuenta de prueba con ejemplos)
- **API y documentación (Swagger):** https://warranty-api-delta.vercel.app/docs

## Tecnologías

| Parte | Stack |
|---|---|
| API (`/src`) | NestJS, Prisma, PostgreSQL (Neon), JWT, Swagger |
| Web (`/web`) | React, TypeScript, Vite, Tailwind CSS, React Hook Form, Zod |

## Qué hace

- Registro e inicio de sesión con access token (15 minutos) y refresh token (7 días). La web renueva la sesión sola.
- Alta, edición y borrado de garantías. Cada cuenta ve solo las suyas.
- Lista ordenada por urgencia, con búsqueda, filtro por estado y borrado de vencidas.
- Foto del ticket, achicada en el navegador antes de guardarla.

## Correrlo en local

Copiá `.env.example` a `.env` y completá `DATABASE_URL`, `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` (los dos secretos tienen que ser distintos).

```bash
# API en http://localhost:3000
npm install
npx prisma migrate deploy
npm run start:dev

# Web en http://localhost:5173
cd web
npm install
npm run dev
```

Tests de la web: `cd web && npm test`.

## Endpoints

| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/auth/register` | Crear una cuenta |
| POST | `/auth/login` | Iniciar sesión |
| POST | `/auth/refresh` | Renovar el access token |
| GET, POST | `/warranties` | Listar y crear garantías |
| GET, PATCH, DELETE | `/warranties/:id` | Ver, editar y borrar una |
| DELETE | `/warranties/expired/cleanup` | Borrar las vencidas |

Las rutas de `/warranties` piden el header `Authorization: Bearer <accessToken>`.
