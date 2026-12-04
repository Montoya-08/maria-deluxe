# María Deluxe Mobile

Aplicación Flutter de la tienda MD. El catálogo, pedidos, perfiles, carrito y favoritos se guardan
localmente con `shared_preferences`; no hay API ni sincronización entre dispositivos.

## Generación y descarga móvil

El QR abre `/install`, que detecta Android o iOS y comprueba la disponibilidad del paquete antes de
redirigir. El escaneo no compila la aplicación: este sitio es estático y no tiene un backend de
compilación. Los paquetes deben generarse y publicarse antes de que el QR pueda descargarlos. Si el
APK no existe o el servidor falla, la página informa del error en lugar de simular una descarga.

### Android

En Windows, genera APKs release por ABI, un APK universal y el AAB con:

```powershell
.\mobile\scripts\build_android.ps1
```

El script compila desde una copia temporal con ruta ASCII porque el proyecto está en una ruta con
`í`, que hace que Flutter no pueda volver a leer el `app.dill` durante la compilación AOT. Verifica
la firma de cada APK, guarda los artefactos en `mobile/build/release-artifacts` y publica el APK
ARM64 en `public/downloads/maria-deluxe.apk` para el QR solo cuando la compilación, la firma y el
límite de 25 MiB se comprueban. El sitio estático debe volver a desplegarse para publicar el archivo.
El APK ARM64 se puede instalar directamente en teléfonos Android de 64 bits. El AAB es para Google
Play y no se instala directamente.

El APK universal actualmente publicado es un artefacto debug de aproximadamente 224 MiB y no sirve
como paquete de distribución fiable. Los sitios estáticos con límite de tamaño por archivo tampoco
pueden alojar un APK universal de release (la compilación probada mide 51,7 MiB). Publica el APK en
un almacenamiento de descargas que admita ese tamaño y configura `VITE_MOBILE_APP_ANDROID_URL` con
la URL HTTPS real antes de compilar el sitio. No copies el AAB a la carpeta `public`.

Sin credenciales, Gradle firma el APK con la clave debug: permite la instalación directa por QR,
pero no sirve para subir la app a Google Play. Para un AAB publicable, configura juntas las
variables `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y
`ANDROID_KEY_PASSWORD` en el entorno de compilación. Conserva la clave de carga para futuras
actualizaciones y no la guardes en el repositorio.

### iOS

La aplicación móvil se distribuye solo para Android. El QR informa a los usuarios de iPhone y permite
continuar en la tienda web; no presenta enlaces de App Store, TestFlight o IPA.

## Datos locales

El estado se guarda en el dispositivo donde se usa la app. No se comparte con la web ni con otros
teléfonos. El checkout y los pagos son simulaciones locales.
