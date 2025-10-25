# Instrucción rápida: obtener FCM Server Key

Sigue estos pasos para generar tu clave de servidor de Firebase Cloud Messaging (FCM_SERVER_KEY) desde cero.

## Requisitos previos
- **Cuenta de Google**.
- **Proyecto en Firebase** (si no tienes, lo crearás en el paso 1).

## Pasos
- **Crear proyecto en Firebase**
  - Ve a https://console.firebase.google.com
  - Haz clic en "Agregar proyecto" y sigue el asistente (puedes omitir Google Analytics si no lo necesitas).

- **Habilitar Cloud Messaging**
  - En el panel del proyecto, entra a "Engage" → "Cloud Messaging" (o "Messaging").
  - Si es la primera vez, acepta condiciones y habilita el servicio.

- **Abrir Configuración del proyecto**
  - Desde el engranaje (ícono de ajustes) en la barra lateral → "Configuración del proyecto".
  - Ve a la pestaña "Cloud Messaging".

- **Obtener la clave del servidor (FCM Server Key)**
  - En "Credenciales de Cloud Messaging", busca "Token de clave del servidor" o "Clave del servidor" (Server key / Legacy key).
  - Presiona "Generar clave" o copia la existente.
  - Guarda esta cadena en tu archivo `.env` como `FCM_SERVER_KEY`.

- **Obtener el Sender ID (opcional para clientes)**
  - En la misma sección, copia el **Sender ID** si un cliente web o móvil lo necesita para inicializar FCM.

- **Restringir y proteger la clave**
  - La Server Key es sensible; úsala solo en el backend.
  - No la expongas en el frontend ni repos públicos.

## Dónde colocarla en este proyecto
- Archivo del servidor: `alquiler-vehicular/.env`
```env
FCM_SERVER_KEY=tu_clave_servidor_fcm_aqui
```

## Prueba rápida (opcional)
- Envía un POST a la API de FCM con tu `FCM_SERVER_KEY`:
```bash
curl -X POST \
  -H "Authorization: key=TU_FCM_SERVER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "/topics/test",
    "notification": {"title": "Hola", "body": "Mensaje de prueba"}
  }' \
  https://fcm.googleapis.com/fcm/send
```
- Si recibes `200 OK`, la clave es válida.

## Errores comunes
- **401 Unauthorized**: clave inválida o sin permisos.
- **Uso en frontend**: nunca pongas `FCM_SERVER_KEY` en el cliente.
- **Proyecto equivocado**: asegúrate de estar en el proyecto Firebase correcto.
