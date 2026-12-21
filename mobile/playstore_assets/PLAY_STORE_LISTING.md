# Ficha Lista para Google Play Console — 360PARTES

## 1. Identidad del paquete y binario firmado
- **Application ID (Package Name):** `cloud.partes360.erp`
- **Versión:** `1.1.0` (`versionCode: 2`)
- **Archivo a subir en Producción / Prueba cerrada:** `mobile/app-release.aab`
- **Respaldo CRÍTICO de llaves (NUNCA subir a GitHub):**
  - `mobile/android/app/upload-keystore.jks`
  - `mobile/android/key.properties`
  > Guarda una copia cifrada de ambos archivos en Google Drive privado o USB segura. Si pierdes esta llave no podrás firmar futuras actualizaciones sin pedir restablecimiento en Google Play.

---

## 2. Textos de la Ficha de Play Store (copiar y pegar)

### Nombre de la app (máx. 30 caracteres)
```text
360PARTES: POS e Inventario
```

### Descripción breve (máx. 80 caracteres)
```text
Punto de venta offline, inventario multi-sede, tickets BT y facturación DIAN.
```

### Descripción completa (máx. 4.000 caracteres)
```text
360PARTES es el software comercial en la nube diseñado para negocios, ferreterías, almacenes de repuestos, distribuidoras y comercios multi-sede en Colombia y Latinoamérica.

Controla tus ventas, bodegas, clientes, compras, caja y facturación electrónica DIAN desde tu celular Android, sincronizado en tiempo real con el panel web.

PRINCIPALES FUNCIONALIDADES:
• Punto de Venta (POS) rápido y modo Offline-First: vende incluso sin señal de internet; las ventas se guardan de forma segura en el dispositivo y se sincronizan automáticamente al reconectarse.
• Impresión térmica Bluetooth (ESC/POS 58mm y 80mm): imprime tickets profesionales con código QR de verificación desde tu celular en segundos.
• Control de inventario multi-sede con lotes FIFO/FEFO: consulta existencias por bodega, stock crítico, escaneo de códigos de barras con cámara y disponibilidad global entre sucursales.
• Facturación Electrónica DIAN y Factus: emite comprobantes electrónicos válidos y consulta su estado directamente desde el sistema.
• Cobros en línea omnicanal: genera enlaces de pago y códigos QR con el logo de tu negocio para cobrar por Wompi, PSE, Nequi, Bre-B y tarjetas.
• Cartera, cuentas por pagar, compras, gastos, devoluciones y analítica financiera en tiempo real.
• Copiloto IA integrado para consultar ventas, inventario y métricas en lenguaje natural.

SEGURIDAD Y RESPALDO:
• Acceso seguro con roles y permisos granulares por encargado.
• Cumplimiento de la Ley 1581 de 2012 de Protección de Datos Personales en Colombia.
• Copias de seguridad diarias automatizadas en la nube.

Soporte y ventas: alfredojoseperezmeza124@gmail.com | https://360partes.cloud
```

---

## 3. Activos Gráficos Listos para Subir
- **Icono de la app (512 × 512 PNG):** `mobile/playstore_assets/icon_512x512.png`
- **Gráfico de funciones (1024 × 500 PNG):** `mobile/playstore_assets/feature_graphic_1024x500.png`
- **Capturas de pantalla de teléfono (mínimo 2, recomendado 4–6):**
  Toma 4 capturas desde tu celular con el APK instalado:
  1. Dashboard principal / Inicio
  2. Punto de Venta (POS) con carrito
  3. Inventario multi-sede / escáner
  4. Comprobante QR / Impresión térmica Bluetooth

---

## 4. Enlaces Legales y Categorización
- **Categoría:** Negocios (`Business`)
- **Correo de contacto:** `alfredojoseperezmeza124@gmail.com`
- **Teléfono:** `+57 310 369 0094`
- **Sitio web:** `https://360partes.cloud`
- **Política de Privacidad:** `https://360partes.cloud/privacidad`
- **URL de eliminación de cuenta y datos:** `https://360partes.cloud/privacidad`
- **Términos de Servicio:** `https://360partes.cloud/terminos`
- **Clasificación de contenido:** Para todos (IARC / Everyone) — sin anuncios, sin compras dentro de la app (las suscripciones son B2B externas).

---

## 5. Respuestas para "Contenido de la App" (Google Play Review)

### A. Acceso de la app (obligatorio porque tiene login)
Marca **"Todo o parte de la funcionalidad está restringida"** y proporciona una cuenta demo para los revisores de Google:
- **Correo demo:** crea un usuario encargado/dueño de prueba (ej. `demo.play@360partes.cloud`) con 1 sede de prueba y pocos artículos de ejemplo.
- **Instrucciones para el revisor:** *"Ingresa con el correo y contraseña proporcionados, selecciona la sede de demostración y podrás probar el POS, inventario, historial de ventas y reportes."*

### B. Seguridad de los datos (Data Safety)
- **¿La app recopila o comparte datos del usuario?** Sí (recopila, NO vende ni comparte con terceros publicitarios).
- **Datos recopilados:** Nombre, correo electrónico, teléfono (gestión de cuenta y facturación comercial).
- **¿Los datos se cifran en tránsito?** Sí (HTTPS/TLS 1.3).
- **¿Los usuarios pueden solicitar la eliminación de sus datos?** Sí (`https://360partes.cloud/privacidad`).

### C. Justificación de permisos (si Google pregunta)
- `CAMERA`: escaneo de códigos de barras/QR de productos en POS e Inventario.
- `BLUETOOTH_CONNECT` / `BLUETOOTH_SCAN`: conexión a impresoras térmicas Bluetooth portátiles (58mm/80mm) para imprimir recibos de venta.

---

## 6. Paso a Paso en Google Play Console
1. Registra tu cuenta de desarrollador en [play.google.com/console](https://play.google.com/console) (**$25 USD pago único**).
2. Haz clic en **Crear app** → Nombre `360PARTES: POS e Inventario`, Idioma **Español (Latinoamérica)**, tipo **App**, **Gratis**.
3. Completa el panel **Configurar tu app** (Política de privacidad, Acceso de la app, Anuncios: No, Clasificación de contenido, Público objetivo: Mayores de 18 / Negocios, Seguridad de los datos).
4. En **Ficha de Play Store principal**, pega los textos de la sección 2 y sube `icon_512x512.png`, `feature_graphic_1024x500.png` y tus 4 capturas del celular.
5. En **Pruebas → Prueba cerrada** *(nota: cuentas personales nuevas de Play Console requieren 12 testers probando 14 días antes de abrir Producción; cuentas de empresa/organización con número D-U-N-S pueden publicar directo a Producción)* → **Crear nueva versión** → sube **`mobile/app-release.aab`** y envía a revisión.
