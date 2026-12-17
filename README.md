# AlexAi2

Creador de esta versión · [DevAlexzin](https://github.com/DevAlexzin) · [Panel](https://princess-panel.skyultraplus.online/)

Bot de WhatsApp basado en [Delirius Bot de darlyn1234](https://github.com/darlyn1234/delirius-bot), con SQLite y [Baileys de elrebelde21](https://github.com/elrebelde21/baileys).

## Inicio

Usa Node.js 24, Git y FFmpeg. Desde la raíz del proyecto ejecuta

```sh
npm ci
npm test
npm start
```

### Vinculación de WhatsApp

En una terminal interactiva sin sesión guardada, elige **1** para QR o **2** para un código numérico de ocho dígitos. También puedes ejecutar directamente `npm run code` o `npm run qr`.

Para usar código, introduce el número de tu cuenta con el prefijo internacional. Abre WhatsApp en el móvil, entra en **Dispositivos vinculados → Vincular un dispositivo → Vincular con número de teléfono** e introduce los ocho dígitos que aparecen en la terminal. El guion solo separa los grupos. Mantén privados el número, el código y los registros de la terminal.

Sin terminal interactiva, `npm start` conserva el modo QR. Para usar `npm run code` sin interacción, define `WA_PHONE` en el entorno del proceso. Las sesiones vinculadas se reutilizan automáticamente.

Prueba `!menu` y `!ping`. Los mensajes propios tienen permisos de propietario. Mantén privados el QR, la carpeta auth y los archivos de SQLite. Para detener el proceso pulsa Ctrl+C.

## Integraciones

El menú, ping, AFK y la identificación del país funcionan sin Delirius. El comando npm consulta el registro oficial por nombre exacto. Para quitar fondos configura REMOVE_BG_API_KEY en el entorno del proceso.

### OrbitXSpace

Al instalar o iniciar el bot se crea `config.js` junto a `index.js` si todavía no existe. Abre ese archivo en tu hosting, pega la clave entre las comillas y reinicia el bot.

```js
module.exports = {
  ORBITX_API_KEY: "TU_CLAVE",
};
```

Git ignora `config.js`. No pongas la clave en `config.example.js` ni en `utils/config.json`. Si el hosting ya define la variable de entorno `ORBITX_API_KEY`, esa variable tiene prioridad.

La clave se envía únicamente a api.orbitxspace.com en la cabecera `apikey`. Para instalaciones que lo requieran, `ORBITX_AUTH=bearer` y `ORBITX_AUTH=x-api-key` seleccionan otras cabeceras.

Usa `!ig`, `!instagram` o `!reel` seguido del enlace público de Instagram. El bot hace POST a `/instagram` con un objeto JSON que contiene el campo `url`. Espera `result.media` con enlaces HTTPS o elementos con `url`, `download_url` o `src`. Descarga los archivos por separado sin la clave, comprueba su formato y envía las imágenes y vídeos en orden. Límite de 64 MiB por archivo. Los dominios aceptados se definen en utils/orbit-media.js.

Las [rutas sin confirmar](RUTAS.md) siguen usando el proveedor original. Para endpoints POST compatibles puedes definir `ORBITX_ROUTES` como objeto JSON. Cada clave es una ruta del proveedor anterior. El valor puede ser una ruta de OrbitX o un objeto con `path` y `fields` para renombrar parámetros. Ejemplo ficticio de configuración para una búsqueda

```json
{"/search/ejemplo":{"path":"/ruta-confirmada","fields":{"q":"query"}}}
```

El cliente admite respuestas JSON con result, data o results, y respuestas de imagen para comandos binarios. Verifica el esquema específico de cada comando antes de activar una ruta. Las pruebas de OrbitX y WhatsApp usan simulaciones.

### TikTok y Spotify

- `!tiktokstalk @usuario` acepta también el enlace del perfil. Si falla la consulta de estadísticas, intenta obtener el nombre público con TikTok oEmbed. Si ambos servicios fallan, devuelve un enlace para consultar el perfil manualmente.
- `!tt URL` solicita el vídeo y `!ttaudio URL` pide el audio mediante POST a `/tiktok`. La respuesta documentada solo cubre vídeos.
- `!spotify Sparks Coldplay` y `!spotify URL` usan POST a `/spotify/download2`. El bot lee la canción de `result.response` y puede enviar el MP3 aunque falte la portada.

En redes restringidas permite www.tiktok.com, *.tiktokcdn-us.com, *.tiktokcdn.com, rapid.spotidown.app e i.scdn.co además del dominio de la API. Estos servidores de contenido no necesitan la clave de OrbitXSpace.
