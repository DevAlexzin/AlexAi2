# AlexAi2

Bot de WhatsApp basado en [Delirius Bot de darlyn1234](https://github.com/darlyn1234/delirius-bot), con SQLite y [Baileys de elrebelde21](https://github.com/elrebelde21/baileys).

## Inicio

Usa Node.js 24, Git y FFmpeg. Desde la raíz del proyecto ejecuta

```sh
npm ci
npm test
npm start
```

Vincula la cuenta desde Dispositivos vinculados en WhatsApp escaneando el QR en una terminal privada. Prueba `!menu` y `!ping`. Los mensajes propios tienen permisos de propietario. Mantén privados el QR, la carpeta auth y los archivos de SQLite. Para detener el proceso pulsa Ctrl+C.

## Integraciones

El menú, ping, AFK y la identificación del país funcionan sin Delirius. El comando npm consulta el registro oficial por nombre exacto. Para quitar fondos configura REMOVE_BG_API_KEY en el entorno del proceso.

Las rutas externas sin asignación siguen usando BASE_URL de utils/config.json. Si ese proveedor no responde, los comandos afectados requieren una ruta equivalente. Consulta [el inventario](RUTAS.md). Para OrbitXSpace configura estas variables desde el gestor de secretos o el entorno del proceso.

- ORBITX_API_KEY contiene la clave privada de OrbitXSpace.
- ORBITX_ROUTES es un objeto JSON que asigna cada ruta antigua a una ruta confirmada bajo https://api.orbitxspace.com. Por defecto está vacío.
- ORBITX_AUTH admite bearer (predeterminado), x-api-key o apikey (parámetro de consulta, solo si el proveedor lo exige).

El adaptador conserva parámetros y respuestas. Confirma el contrato del proveedor antes de activar cada ruta. Si cambia el esquema hace falta adaptar el comando. Las pruebas de OrbitX usan un transporte simulado. No se ha verificado la API real ni la vinculación con WhatsApp.
