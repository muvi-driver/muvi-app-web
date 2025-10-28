<div align="center">
  <h1>MUVI • Reserva semanal de vehículos con chofer</h1>
  <p>Aplicación web de pasajeros y conductores + Panel Administrativo</p>
</div>

## Descripción

- **Qué es**: Plataforma para gestionar reservas semanales de viajes con chofer, con cobro 50% al confirmar y 50% al completar (Checkout Pro de MercadoPago). Similar a Uber/Cabify, pero enfocada en planes semanales programados.
- **Módulos**: App Pasajero, App Conductor, Panel Admin y API Express con MongoDB.

## README Funcional - Ruta Libre Premium (App Conductor | Pasajero)

### Resumen General

Ruta Libre Premium es una plataforma de reservas semanales de transporte privado con chofer. A diferencia de Uber/Cabify, no permite viajes espontáneos: el pasajero agenda su semana con antelación y paga un 50% para confirmar. El 50% restante se abona tras completarse los viajes. Toda la app gira en torno a reserva planificada, compromiso mutuo y gestión eficiente del tiempo.

### Plantillas y funcionalidad

- **Pantalla de Inicio de Sesión (todos los usuarios)**
  - Geolocaliza y centra el mapa en la ubicación actual del usuario al iniciar sesión.
  - Redirige según rol (conductor o pasajero).

- **`CreatePlanScreen.tsx` (Pasajero)**
  - Presenta un checklist de los días de la semana siguiente.
  - El pasajero marca días y define viajes por día: horarios, origen, destino.
  - Puede agendar múltiples viajes por día.
  - Al guardar se crea un plan en estado `PROPOSAL`.

- **`WeeklyCalendarEditor.tsx`**
  - Componente visual para ver y editar viajes diarios.
  - Permite agregar/modificar viajes dentro de un día.

- **`TripEditorModal.tsx`**
  - Modal para configurar cada viaje: horario, origen y destino.

- **`DriverHomeScreen.tsx` (Conductor)**
  - Muestra resumen de viajes semanales asignados.
  - Permite ver horarios ocupados y disponibilidad restante.

- **`PlanProposalsScreen.tsx` (Conductor)**
  - Lista propuestas pendientes de aceptar.
  - Al aceptar, se bloquean horarios y se generan viajes de la semana.
  - Notifica al pasajero que su plan fue confirmado.

- **Flujo de viaje (Mapa + Notificaciones)**
  - 1h antes: notifica al conductor.
  - 30 min después: notifica al pasajero.
  - Se activa modo bloqueado del mapa, centrado en la ruta de recogida.
  - El conductor puede: ver ruta de recogida, comunicarse con el pasajero y reportar problema para cancelar.

- **Pagos (Checkout Pro - MercadoPago)**
  - 50% para confirmar la reserva.
  - 50% al completar la semana, sumando recargos si existen (demoras, paradas, peajes).
  - Solo tarjeta de crédito.

- **Panel Admin**
  - Supervisa reservas, viajes, pagos, conductores y pasajeros.
  - Visualiza reportes semanales.
  - Permite modificar estados, validar pagos y ver notificaciones.

### Lógica Central

- El pasajero no contrata viajes aislados sino una agenda semanal.
- El conductor acepta bloques completos de clientes sin solaparse.
- El sistema minimiza la improvisación: todo se agenda, mide y factura.
- La experiencia es premium: eficiencia, compromiso y cumplimiento mediante tecnología y procesos predecibles.

## Diferenciador vs Ride-hailing común

- **Enfoque semanal**: planificación por días y horarios de la semana próxima, con posibilidad de múltiples viajes por día.
- **Pagos 50/50**: anticipo (50%) al confirmar y saldo (50%) al completar, permitiendo recargos (demoras, paradas, peajes) antes del cierre.

---

## Arquitectura técnica (vista rápida)

- Frontend: React 18 + Vite 6 + Tailwind 4. Ruteo con `react-router-dom`.
- Estado/queries: `@tanstack/react-query`.
- Mapa: Leaflet (`react-leaflet`).
- Panel admin: mismas tecnologías, rutas bajo `/admin/*`.
- Backend: Express + Mongoose (MongoDB). Servicios: MercadoPago, FCM (notificaciones).
- Dev server integrado: `vite-express` (API en 3000; app en 3000 con proxy `/api`).

## Estructura relevante

- App raíz (web): `App.tsx`, `index.tsx`, estilos: `src/styles/index.css`, Tailwind config: `tailwind.config.js`.
- Pasajero:
  - `screens/passenger/PassengerApp.tsx`
  - `screens/passenger/CreatePlanScreen.tsx`
  - `components/passenger/WeeklyCalendarEditor.tsx`
  - `components/passenger/TripEditorModal.tsx`
- Conductor:
  - `screens/driver/DriverApp.tsx`, `screens/driver/DriverHomeScreen.tsx`
  - Propuestas/planes: `screens/driver/PlanProposalsScreen.tsx`
- Mapas: `components/map/MapDisplay.tsx`
- Admin (UI de navegación clásica): `src/admin/AdminApp.tsx` y `src/admin/pages/*`
- API Express (rutas): `src/server/routes/`
  - `plans.ts`, `drivers.ts`, `payments.ts`, `auth.ts`, `admin.ts`, `payouts.ts`
  - Servicios: `src/server/services/mercadopago.ts`, `src/server/services/fcm.ts`

## Cómo ejecutar localmente

Prerequisitos: Node 18+, MongoDB accesible, variables de entorno.

1. Instalar dependencias:
```
npm install
```
2. Variables de entorno (ejemplo `.env`):
```
PORT=3000
SEED=false
TZ=America/Argentina/Salta
VITE_API_BASE_URL=http://localhost:3000/api
MP_ACCESS_TOKEN=...
MP_PUBLIC_KEY=...
```
3. Arrancar backend+frontend (puerto 3000 para app, 3000 para API; el navegador usa 3000 con proxy `/api`):
```
npm run start
```
4. Producción (build):
```
npm run build && npm run preview
```

> Nota: Vite tiene proxy configurado en `vite.config.ts` para redirigir `/api` → `http://localhost:3000`.

---

## Estado actual por módulo

- **Pasajero**
  - Crear plan semanal: `CreatePlanScreen.tsx` usa `WeeklyCalendarEditor.tsx` y `TripEditorModal.tsx` para definir viajes por día (múltiples por día, con hora, origen, destino).
  - Llama al backend: `api.createWeeklyPlan()` → `POST /plans` crea un plan en estado `PROPOSAL`.

- **Conductor**
  - Lista propuestas: `GET /drivers/proposals`.
  - Aceptar propuesta: `POST /drivers/proposals/:id/accept` → cambia a `CONFIRMED` y genera viajes de la semana siguiente en `Trip` (estado `DRIVER_ASSIGNED`). Notifica al pasajero por FCM.

- **Pagos (MercadoPago)**
  - Crear preferencia de anticipo: `POST /payments/reservation/:planId`.
  - Crear preferencia de saldo: `POST /payments/balance/:planId`.
  - Webhook: `POST /payments/webhook` (procesa eventos). Admin puede reconciliar estados.

- **Admin**
  - Rutas: `/admin/*` con `src/admin/AdminApp.tsx` y páginas: `Dashboard`, `Users`, `Drivers`, `Plans`, `Trips`, `Payments`, `Payouts`, `Reports`, `Settings`.
  - Endpoints de soporte: `GET /admin/settings`, `GET /admin/stats`, listados, cambios de estado, etc.

- **Mapas**
  - `MapDisplay.tsx` muestra Leaflet y permite seleccionar origen/destino y ver ruta (ORS/OSRM). Actualmente inicia centrado en CABA; pendiente centrar en geolocalización del usuario.

---

## Flujos principales (diseño funcional)

- **Reserva semanal (Pasajero)**
  - Checklist semana entrante: seleccionar días (L–D) y, por cada día, agregar uno o varios viajes con hora, origen y destino.
  - Guardar plan → `PROPOSAL`.
  - Pago 50% (anticipo) al confirmar (crear preferencia MP y redirigir Checkout Pro).
  - Saldo 50% al finalizar semana (con recargos si corresponde).

- **Asignación (Conductor)**
  - Visualiza propuestas disponibles.
  - Acepta plan: genera viajes de la semana, notifica al pasajero, bloquea horarios para evitar solapamiento.

- **Ejecución de viaje**
  - T-60 min: notificar conductor.
  - T-30 min (o tras T-60 si distancia alta): notificar pasajero.
  - Navegación bloqueada a la ruta de recogida; permitir contactar pasajero o reportar problema.

---

## Rutas backend relevantes (resumen)

- `GET /plans?userId=&role=` → planes del usuario.
- `POST /plans` → crear plan semanal (estado `PROPOSAL`).
- `GET /drivers/proposals` → propuestas para conductores.
- `POST /drivers/proposals/:id/accept` → confirmar y generar viajes.
- `POST /payments/reservation/:planId` → preferencia 50%.
- `POST /payments/balance/:planId` → preferencia saldo 50%.
- `POST /payments/webhook` → eventos MP.
- `GET /admin/stats`, `GET /admin/users`, `GET /admin/plans`, `GET /admin/trips`, `GET /admin/payments`, etc.

---

## Roadmap inmediato (alineado a requisitos)

- **[semana próxima checklist]** Pasajero: UI clara para marcar días y gestionar varios viajes por día (ya soportado por `WeeklyCalendarEditor`; mejorar UX y validaciones).
- **[MP 50/50]** Conectar confirmación de plan con `mpCreateReservationPayment` y cierre de semana con `mpCreateBalancePayment`; permitir recargos antes de generar saldo.
- **[Mapa centrado en usuario]** Al iniciar sesión (cualquier rol), pedir geolocalización del navegador y centrar el mapa; fallback a CABA si se deniega.
- **[Notificaciones]** FCM: aceptación de plan, recordatorio conductor T-60, pasajero T-30; activar vista de ruta bloqueada a la recogida.
- **[Conflictos de agenda conductor]** Validar superposición de viajes al aceptar planes; bloquear horarios.
- **[Admin Dashboard]** Métricas y listados recientes útiles (planes, viajes, pagos, liquidaciones) con quick-actions.

---

## Variables de entorno (resumen)

- Servidor: `PORT`, `TZ`, `SEED`, `MP_ACCESS_TOKEN`, `MP_PUBLIC_KEY`, `MP_WEBHOOK_URL`, `ORS_API_KEY` (si aplica), `FCM_SERVER_KEY`.
- Frontend: `VITE_API_BASE_URL` (en dev puede omitirse si se usa proxy de Vite), fuentes Inter por `@fontsource/inter`.

---

## Pruebas manuales sugeridas

- **Crear plan**: desde Pasajero, definir varios viajes por distintos días.
- **Aceptar plan**: como Conductor, aceptar y verificar creación de `Trip` para la semana.
- **Pago 50%**: iniciar Checkout Pro para anticipo.
- **Pago 50%**: simular fin de semana y lanzar saldo.
- **Mapa**: selección de origen/destino, ver ruta, centrar al usuario (cuando se implemente).
- **Admin**: navegar listados y ver métricas básicas.

---

## Stack y librerías principales

- React 18, React Router, TanStack Query, Zustand
- Tailwind CSS 4
- Leaflet / react-leaflet
- Express, Mongoose (MongoDB)
- MercadoPago SDK, Firebase Admin (FCM)

---

## Notas finales

- El proyecto ya soporta la creación de planes con múltiples viajes y la aceptación por parte del conductor con generación de viajes. Falta completar la experiencia de pago (50/50 con recargos), geolocalización al inicio de sesión y la cadena de notificaciones/estado de ejecución.
