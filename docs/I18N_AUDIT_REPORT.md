# Auditoría Completa de i18n — 360PARTES (React + Flutter + Backend)

Escaneo automatizado ejecutado sobre todo el repositorio con los scripts de verificación instalados.

## Resumen Ejecutivo

| Capa | Archivos escaneados | Estado actual | Pendientes detectados |
| :--- | ---: | :--- | ---: |
| **React Web (`es.json` ↔ `en.json`)** | 2 locales | 2647 / 2647 claves sincronizadas (100%) | **0** faltantes · **0** idénticas |
| **React Web (AST código fuente)** | 82 archivos | Migrado a `react-i18next` (`t(...)`) | **88** UI alta prioridad (357 totales incl. constantes/utils) |
| **Flutter Móvil (`mobile/lib/`)** | 53 archivos `.dart` | `flutter_localizations` + `gen-l10n` + `AppTr` activos (2818 claves ARB, 0 sin traducir) | **7** literales detectados (**7** únicos) |
| **Backend FastAPI (`backend/app/`)** | 121 archivos `.py` | Handler global `i18n_errors.py` (`error_code` + `Accept-Language: es/en`) activo | **182** mensajes cubiertos por mapa de códigos |

## Scripts y Controles de Verificación Listos

| Comando / Control | Función |
| :--- | :--- |
| `missingKeyHandler` en `web/src/i18n/i18n.ts` | En modo desarrollo imprime en rojo en consola cualquier clave faltante |
| Modo pseudo-traducción en vivo (`?pseudo=1` / `?pseudo=0`) | Envuelve toda traducción en `⟪...⟫` en el navegador: cualquier texto sin `⟪...⟫` está hardcodeado o vino del backend |
| `npm run i18n:check` (en `web/`) | Falla si falta alguna clave en `en.json` respecto a `es.json` |
| `npm run i18n:audit` (en `web/`) | Escáner AST tipo ESLint `no-literal-string` + detector de textos iguales al español (`--strict` para CI) |
| `npm run i18n:pseudo` (en `web/`) | Genera `web/src/i18n/locales/en.pseudo.json` con `⟪...⟫` |
| `node scripts/i18n-audit-flutter.mjs` | Caza literales en `Text`, `hintText`, `labelText`, `helperText`, `tooltip`, `SnackBar`, `title`, `subtitle` (`--strict` para CI) |
| `node scripts/i18n-sync-arb.mjs` | Fuente única de verdad: genera `mobile/lib/l10n/app_es.arb` y `app_en.arb` (o `--pseudo` con `⟪...⟫`) desde Web |
| `node scripts/i18n-audit-backend.mjs` | Lista todos los mensajes hardcodeados en español en FastAPI |
| `node scripts/i18n-verify-all.mjs` | Ejecuta el chequeo completo React + Flutter + Backend en un solo comando |

---

## 1. React Web — Listado Exacto de Literales UI Restantes (88 de alta prioridad)

> [!NOTE]
> Los `searchPlaceholder` / `emptyLabel` pasados a `SearchableSelect` ya se traducen en runtime si la clave existe en `es.json`. Los verdaderos pendientes por migrar en Web son principalmente los mensajes de validación `zod` (`Login`, `ForgotPassword`, `ResetPassword`, `BusinessCreate`), fallbacks `||` y ternarios internos.

| Archivo | Línea | Tipo | Texto literal |
| :--- | ---: | :--- | :--- |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 1823 | `JSX_ATTR:emptyLabel` | Todos los dueños |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 1824 | `JSX_ATTR:searchPlaceholder` | Buscar dueño... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 1902 | `JSX_ATTR:searchPlaceholder` | Buscar modelo... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 2492 | `FALLBACK_OR` | tu-cliente |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 2643 | `JSX_ATTR:searchPlaceholder` | Buscar... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 2662 | `JSX_ATTR:searchPlaceholder` | Buscar... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 2682 | `JSX_ATTR:searchPlaceholder` | Buscar... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 2701 | `JSX_ATTR:searchPlaceholder` | Buscar... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 2803 | `JSX_ATTR:searchPlaceholder` | Buscar estado... |
| `web/src/pages/superadmin/SuperAdmin.tsx` | 3060 | `JSX_ATTR:searchPlaceholder` | Buscar moneda... |
| `web/src/components/SuperAdminAuditTab.tsx` | 104 | `TERNARY` | Sí |
| `web/src/components/SuperAdminAuditTab.tsx` | 240 | `JSX_ATTR:emptyLabel` | Todos los dueños |
| `web/src/components/SuperAdminAuditTab.tsx` | 241 | `JSX_ATTR:searchPlaceholder` | Buscar dueño... |
| `web/src/components/SuperAdminAuditTab.tsx` | 256 | `JSX_ATTR:emptyLabel` | Todos los negocios |
| `web/src/components/SuperAdminAuditTab.tsx` | 257 | `JSX_ATTR:searchPlaceholder` | Buscar negocio... |
| `web/src/components/SuperAdminAuditTab.tsx` | 268 | `JSX_ATTR:emptyLabel` | Todas las acciones |
| `web/src/components/SuperAdminAuditTab.tsx` | 269 | `JSX_ATTR:searchPlaceholder` | Buscar acción... |
| `web/src/components/SuperAdminAuditTab.tsx` | 290 | `JSX_ATTR:emptyLabel` | Todas las entidades |
| `web/src/components/SuperAdminAuditTab.tsx` | 291 | `JSX_ATTR:searchPlaceholder` | Buscar entidad... |
| `web/src/pages/sales/Sales.tsx` | 698 | `FALLBACK_OR` | Cliente |
| `web/src/pages/sales/Sales.tsx` | 737 | `FALLBACK_OR` | EFECTIVO |
| `web/src/pages/sales/Sales.tsx` | 743 | `FALLBACK_OR` | Producto |
| `web/src/pages/sales/Sales.tsx` | 755 | `FALLBACK_OR` | Mi Negocio |
| `web/src/pages/sales/Sales.tsx` | 1165 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/sales/Sales.tsx` | 1177 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/sales/Sales.tsx` | 1491 | `JSX_ATTR:searchPlaceholder` | Buscar cliente... |
| `web/src/pages/sales/Sales.tsx` | 1747 | `JSX_ATTR:searchPlaceholder` | Buscar período... |
| `web/src/pages/sales/Sales.tsx` | 1887 | `JSX_TEXT` | LOTE |
| `web/src/pages/catalog/Availability.tsx` | 506 | `FALLBACK_OR` | 1 negocio |
| `web/src/pages/catalog/Availability.tsx` | 625 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/catalog/Availability.tsx` | 637 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/catalog/Availability.tsx` | 814 | `FALLBACK_OR` | UN |
| `web/src/pages/catalog/Availability.tsx` | 918 | `FALLBACK_OR` | UN |
| `web/src/pages/catalog/Availability.tsx` | 1028 | `FALLBACK_OR` | UN |
| `web/src/pages/catalog/Availability.tsx` | 1118 | `FALLBACK_OR` | UN |
| `web/src/pages/purchases/Purchases.tsx` | 36 | `FALLBACK_OR` | GASTOS |
| `web/src/pages/purchases/Purchases.tsx` | 233 | `FALLBACK_OR` | Proveedor |
| `web/src/pages/purchases/Purchases.tsx` | 290 | `TERNARY` | Gastos |
| `web/src/pages/purchases/Purchases.tsx` | 290 | `TERNARY` | Proveedores |
| `web/src/pages/purchases/Purchases.tsx` | 336 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/purchases/Purchases.tsx` | 430 | `JSX_ATTR:searchPlaceholder` | Buscar proveedor... |
| `web/src/pages/purchases/Purchases.tsx` | 765 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/auth/ResetPassword.tsx` | 13 | `ZOD_VALIDATION` | Correo inválido |
| `web/src/pages/auth/ResetPassword.tsx` | 14 | `ZOD_VALIDATION` | El PIN debe tener exactamente 6 dígitos |
| `web/src/pages/auth/ResetPassword.tsx` | 15 | `ZOD_VALIDATION` | Mínimo 8 caracteres |
| `web/src/pages/auth/ResetPassword.tsx` | 16 | `ZOD_VALIDATION` | Mínimo 8 caracteres |
| `web/src/pages/inventory/Products.tsx` | 376 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/inventory/Products.tsx` | 388 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/inventory/Products.tsx` | 794 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/inventory/Products.tsx` | 806 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 479 | `FALLBACK_OR` | Mi Negocio |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 661 | `JSX_ATTR:placeholder` | mi-empresa |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 1691 | `FALLBACK_OR` | Mi Empresa |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 1692 | `FALLBACK_OR` | Sede Principal |
| `web/src/components/Layout.tsx` | 235 | `FALLBACK_OR` | principal |
| `web/src/components/Layout.tsx` | 242 | `FALLBACK_OR` | Operación |
| `web/src/components/Layout.tsx` | 468 | `TERNARY` | EN |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 137 | `FALLBACK_OR` | factura |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 382 | `TERNARY` | Órdenes y Cotizaciones |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 383 | `TERNARY` | Saldos por Pagar |
| `web/src/pages/sales/CommercialDocsPage.tsx` | 151 | `FALLBACK_OR` | Cliente General |
| `web/src/pages/sales/CommercialDocsPage.tsx` | 208 | `FALLBACK_OR` | Cliente General |
| `web/src/pages/sales/CommercialDocsPage.tsx` | 235 | `FALLBACK_OR` | cliente |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 1120 | `JSX_ATTR:searchPlaceholder` | Buscar estilo... |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 1134 | `JSX_ATTR:searchPlaceholder` | Buscar modo... |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 1355 | `FALLBACK_OR` | Productos |
| `web/src/components/ErrorBoundary.tsx` | 23 | `FALLBACK_OR` | Error inesperado en la interfaz |
| `web/src/components/ErrorBoundary.tsx` | 34 | `FALLBACK_OR` | Crash de interfaz |
| `web/src/pages/auth/Login.tsx` | 28 | `ZOD_VALIDATION` | Correo inválido |
| `web/src/pages/auth/Login.tsx` | 29 | `ZOD_VALIDATION` | Mínimo 6 caracteres |
| `web/src/pages/catalog/PublicCatalogPage.tsx` | 109 | `FALLBACK_OR` | Este catálogo público no se encuentra disponible actualmente. |
| `web/src/pages/catalog/PublicCatalogPage.tsx` | 193 | `FALLBACK_OR` | Hola {empresa}, quiero hacer el siguiente pedido: |
| `web/src/pages/dashboard/OwnerHomeHub.tsx` | 71 | `TERNARY` | en-US |
| `web/src/pages/dashboard/OwnerHomeHub.tsx` | 479 | `JSX_TEXT` | UN |
| `web/src/pages/payments/PaymentLinksPage.tsx` | 111 | `TERNARY` | Pago en línea |
| `web/src/pages/payments/PaymentLinksPage.tsx` | 227 | `FALLBACK_OR` | Cliente |
| `web/src/api/client.ts` | 80 | `TERNARY` | en |
| `web/src/components/ConsolidatedReportModal.tsx` | 345 | `JSX_ATTR:searchPlaceholder` | Buscar período... |
| `web/src/components/EmployeePermissionsManager.tsx` | 439 | `FALLBACK_OR` | Sin sedes |
| `web/src/components/StaffManagementSection.tsx` | 468 | `FALLBACK_OR` | Plantilla propia |
| `web/src/pages/auth/AuthHandoff.tsx` | 64 | `FALLBACK_OR` | El enlace de acceso expiró o ya fue utilizado. Inicia sesión normalmente. |
| `web/src/pages/auth/DesktopHandoff.tsx` | 49 | `FALLBACK_OR` | El enlace rápido expiró o ya fue utilizado. Inicia sesión normalmente. |
| `web/src/pages/auth/ForgotPassword.tsx` | 11 | `ZOD_VALIDATION` | Ingresa un correo electrónico válido |
| `web/src/pages/businesses/BusinessCreate.tsx` | 15 | `ZOD_VALIDATION` | Ingresa al menos 2 caracteres |
| `web/src/pages/businesses/BusinessSelect.tsx` | 585 | `JSX_ATTR:searchPlaceholder` | Buscar moneda... |
| `web/src/pages/fiscal/ElectronicInvoicingPage.tsx` | 829 | `FALLBACK_OR` | certificado.p12 |
| `web/src/pages/geo/GeoMapPage.tsx` | 43 | `TERNARY` | Ubicación aproximada por red |
| `web/src/pages/payments/PublicCheckout.tsx` | 26 | `FALLBACK_OR` | Enlace de pago no encontrado o vencido. |

---

## 2. Flutter Móvil — Listado Exacto por Archivo (7 literales en 5 archivos)

> [!NOTE]
> `mobile/pubspec.yaml` ya incluye `flutter_localizations`, `intl` y `generate: true`, con `mobile/l10n.yaml`, `app_localizations.dart` generado por `flutter gen-l10n` (2818 claves, 0 sin traducir en `l10n_untranslated.txt`) y `LocaleProvider` + `AppTr` activos en las 30 pantallas/widgets.

### Resumen por archivo (`mobile/lib/`)

| Archivo `.dart` | Textos hardcodeados |
| :--- | ---: |
| `mobile/lib/screens/expenses_screen.dart` | 2 |
| `mobile/lib/services/thermal_printer_service.dart` | 2 |
| `mobile/lib/screens/commercial_docs_screen.dart` | 1 |
| `mobile/lib/screens/pos_screen.dart` | 1 |
| `mobile/lib/screens/superadmin_screen.dart` | 1 |

### Detalle línea por línea (Flutter)

#### `mobile/lib/screens/expenses_screen.dart` (2)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 233 | `Text` | \${exp[ |
| 234 | `Text` | \\$\${exp[ |

#### `mobile/lib/services/thermal_printer_service.dart` (2)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 504 | `Text` | 58mm |
| 510 | `Text` | 80mm |

#### `mobile/lib/screens/commercial_docs_screen.dart` (1)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 223 | `Text` | \${e.value[ |

#### `mobile/lib/screens/pos_screen.dart` (1)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 1056 | `Text` | \${item.product[ |

#### `mobile/lib/screens/superadmin_screen.dart` (1)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 1485 | `Text` | XL |

---

## 3. Backend FastAPI — Mensajes Hardcodeados para Migrar a Códigos (182 hallazgos)

| Archivo `.py` | Mensajes en español |
| :--- | ---: |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 25 |
| `backend/app/infrastructure/web/api/endpoints/superadmin.py` | 23 |
| `backend/app/infrastructure/web/api/endpoints/staff.py` | 20 |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 19 |
| `backend/app/infrastructure/web/api/endpoints/settings_ops.py` | 13 |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 12 |
| `backend/app/infrastructure/web/api/endpoints/fiscal.py` | 9 |
| `backend/app/infrastructure/web/api/deps.py` | 7 |
| `backend/app/infrastructure/web/api/endpoints/public_catalog.py` | 7 |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 6 |
| `backend/app/infrastructure/web/api/endpoints/commercial_docs.py` | 5 |
| `backend/app/infrastructure/web/api/endpoints/files.py` | 5 |
| `backend/app/infrastructure/web/api/endpoints/ai_copilot.py` | 4 |
| `backend/app/infrastructure/web/api/endpoints/billing_webhooks.py` | 4 |
| `backend/app/infrastructure/web/api/endpoints/integrations.py` | 4 |
| `backend/app/infrastructure/web/api/endpoints/promotions.py` | 4 |
| `backend/app/infrastructure/web/api/endpoints/geo.py` | 3 |
| `backend/app/infrastructure/services/payments/wompi_adapter.py` | 2 |
| `backend/app/infrastructure/services/fiscal/factus_adapter.py` | 1 |
| `backend/app/infrastructure/services/payments/base.py` | 1 |
| `backend/app/infrastructure/services/payments/mercadopago_adapter.py` | 1 |
| `backend/app/infrastructure/services/payments/stripe_adapter.py` | 1 |
| `backend/app/infrastructure/web/api/endpoints/automations.py` | 1 |
| `backend/app/infrastructure/web/api/endpoints/businesses.py` | 1 |
| `backend/app/infrastructure/web/api/endpoints/catalog.py` | 1 |
| `backend/app/infrastructure/web/api/endpoints/debts.py` | 1 |
| `backend/app/infrastructure/web/api/endpoints/products.py` | 1 |
| `backend/app/infrastructure/web/api/endpoints/reports_bi.py` | 1 |

### Detalle en endpoints prioritarios (`auth.py`, `deps.py`, `sales.py`, `payments.py`, `customer_portal.py`)

| Archivo | Línea | Mensaje actual |
| :--- | ---: | :--- |
| `backend/app/infrastructure/web/api/deps.py` | 105 | Sesión cerrada remotamente. Inicia sesión nuevamente. |
| `backend/app/infrastructure/web/api/deps.py` | 197 | Acceso denegado: se requieren privilegios de SuperAdmin |
| `backend/app/infrastructure/web/api/deps.py` | 219 | Negocio no encontrado o inactivo |
| `backend/app/infrastructure/web/api/deps.py` | 261 | Acceso restringido: solo administradores pueden realizar esta acción |
| `backend/app/infrastructure/web/api/deps.py` | 298 | Copiloto IA no activo: requiere módulo habilitado y suscripción mensual vigente |
| `backend/app/infrastructure/web/api/deps.py` | 302 | Módulo deshabilitado ({module_key}): no tienes acceso a esta funcionalidad |
| `backend/app/infrastructure/web/api/deps.py` | 308 | Permiso denegado ({resource}:{action}): tu cuenta no tiene habilitada esta acción |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 778 | Contraseña actual incorrecta |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 800 | Contraseña actualizada exitosamente |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 814 | Contraseña actual incorrecta |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 822 | El correo ingresado ya está en uso por otra cuenta |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 829 | Correo actualizado exitosamente |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 842 | Si el correo está registrado, se ha enviado un PIN. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 878 | Si el correo está registrado, se ha enviado un PIN. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 891 | PIN incorrecto o expirado |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 894 | PIN incorrecto o expirado |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 897 | El PIN ha expirado |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 919 | Contraseña restablecida exitosamente |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1031 | ID de sesión inválido |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1042 | Sesión no encontrada |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1180 | Código de enlace inválido |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1189 | El enlace de acceso ya expiró o fue utilizado. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1196 | Enlace de acceso inválido. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1205 | El enlace expiró. Vuelve a abrirlo desde la Web. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1211 | Usuario no disponible. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1332 | Código de acceso inválido |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1340 | El enlace de acceso expiró o ya fue utilizado. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1347 | Enlace de acceso inválido. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1356 | El enlace expiró. Inicia sesión nuevamente. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1361 | Host de destino no coincide con el enlace de sesión. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1367 | Usuario no disponible. |
| `backend/app/infrastructure/web/api/endpoints/auth.py` | 1381 | Sesión revocada. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 55 | Sesión del portal de clientes requerida. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 60 | Tu sesión expiró. Ingresa nuevamente. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 62 | Token no válido para el portal de clientes. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 90 | Comercio no encontrado. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 96 | El Portal de Clientes B2B no está habilitado para este negocio. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 144 | Si el cliente está registrado con correo, enviamos un PIN de 6 dígitos. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 162 | Si el cliente está registrado con correo, enviamos un PIN de 6 dígitos. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 199 | Enviamos un PIN de 6 dígitos al correo registrado ({masked}). |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 227 | Código o cliente inválido. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 232 | Solicita un nuevo código de acceso. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 238 | Código expirado. Solicita uno nuevo. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 241 | El código expiró. Solicita uno nuevo. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 244 | Código incorrecto. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 266 | Cliente no encontrado. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 423 | Factura no encontrada. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 431 | Esta venta no cuenta con XML electrónico DIAN. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 458 | Saldo pendiente no encontrado. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 464 | Esta cuenta ya está pagada. |
| `backend/app/infrastructure/web/api/endpoints/customer_portal.py` | 475 | El comercio no tiene pasarela de pagos en línea activa. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 164 | Solo el dueño o el SuperAdmin pueden configurar pasarelas de pago. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 208 | Solo el dueño o el SuperAdmin pueden probar pasarelas de pago. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 303 | No se pudo conectar con {provider}: {exc} |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 317 | Solo el dueño o el SuperAdmin pueden modificar pasarelas. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 361 | Solo el dueño o el SuperAdmin pueden eliminar pasarelas. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 486 | El monto del link de pago debe ser mayor a cero. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 601 | Link de pago no encontrado |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 637 | Link de pago no encontrado |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 732 | Enlace de pago no encontrado. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 796 | Payload JSON inválido. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 802 | Configuración de pasarela no encontrada. |
| `backend/app/infrastructure/web/api/endpoints/payments.py` | 808 | Firma criptográfica de webhook inválida. |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 94 | El descuento por ítem ({pct:.1f}%) supera el máximo permitido para empleados ({max_disc_staff:.1f}%). Requiere PIN de su |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 106 | El descuento total ({total_pct:.1f}%) supera el máximo permitido ({max_disc_staff:.1f}%). Requiere PIN de supervisor. |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 155 | Stock insuficiente para {product.name}. Disponible: {product.current_stock} |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 170 | El precio de {product.name} no puede ser inferior al precio mínimo ({float(product.min_price):,.0f}) |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 472 | Venta no encontrada |
| `backend/app/infrastructure/web/api/endpoints/sales.py` | 529 | Venta eliminada y stock restaurado |
