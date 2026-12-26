# Auditoría Completa de i18n — 360PARTES (React + Flutter + Backend)

Escaneo automatizado ejecutado sobre todo el repositorio con los scripts de verificación instalados.

## Resumen Ejecutivo

| Capa | Archivos escaneados | Estado actual | Pendientes detectados |
| :--- | ---: | :--- | ---: |
| **React Web (`es.json` ↔ `en.json`)** | 2 locales | 2612 / 2612 claves sincronizadas (100%) | **0** faltantes · **0** idénticas |
| **React Web (AST código fuente)** | 82 archivos | Migrado a `react-i18next` (`t(...)`) | **110** UI alta prioridad (379 totales incl. constantes/utils) |
| **Flutter Móvil (`mobile/lib/`)** | 52 archivos `.dart` | `l10n.yaml` + `app_es.arb`/`app_en.arb` generados (2.566 mensajes compartidos) | **627** literales UI (**489** únicos) |
| **Backend FastAPI (`backend/app/`)** | 120 archivos `.py` | `HTTPException(detail=...)` en español | **182** mensajes para migrar a códigos |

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

## 1. React Web — Listado Exacto de Literales UI Restantes (110 de alta prioridad)

> [!NOTE]
> Los `searchPlaceholder` / `emptyLabel` pasados a `SearchableSelect` ya se traducen en runtime si la clave existe en `es.json`. Los verdaderos pendientes por migrar en Web son principalmente los mensajes de validación `zod` (`Login`, `ForgotPassword`, `ResetPassword`, `BusinessCreate`), fallbacks `||` y ternarios internos.

| Archivo | Línea | Tipo | Texto literal |
| :--- | ---: | :--- | :--- |
| `web/src/pages/sales/Sales.tsx` | 226 | `FALLBACK_OR` | Error al sincronizar venta offline |
| `web/src/pages/sales/Sales.tsx` | 698 | `FALLBACK_OR` | Cliente |
| `web/src/pages/sales/Sales.tsx` | 737 | `FALLBACK_OR` | EFECTIVO |
| `web/src/pages/sales/Sales.tsx` | 743 | `FALLBACK_OR` | Producto |
| `web/src/pages/sales/Sales.tsx` | 755 | `FALLBACK_OR` | Mi Negocio |
| `web/src/pages/sales/Sales.tsx` | 1165 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/sales/Sales.tsx` | 1177 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/sales/Sales.tsx` | 1491 | `JSX_ATTR:searchPlaceholder` | Buscar cliente... |
| `web/src/pages/sales/Sales.tsx` | 1747 | `JSX_ATTR:searchPlaceholder` | Buscar período... |
| `web/src/pages/sales/Sales.tsx` | 1887 | `JSX_TEXT` | LOTE |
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
| `web/src/components/SubscriptionBannerAndGate.tsx` | 36 | `TERNARY` | los módulos Add-on |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 36 | `TERNARY` | mi suscripción SaaS |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 160 | `FALLBACK_OR` | Mi Negocio |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 234 | `TERNARY` | Tus módulos Add-on (DIAN/Factus, Pagos Online, Puente Contable) están pausados por renovación. Tu sistema base perpetuo  |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 236 | `TERNARY` | tus módulos Add-on |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 236 | `TERNARY` | tu suscripción SaaS |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 237 | `TERNARY` | Tus módulos Add-on vencen |
| `web/src/components/SubscriptionBannerAndGate.tsx` | 237 | `TERNARY` | Tu suscripción SaaS vence |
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
| `web/src/pages/settings/OwnerSystemHub.tsx` | 441 | `TERNARY` | Personalización Visual |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 532 | `FALLBACK_OR` | INACTIVO |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 1120 | `JSX_ATTR:searchPlaceholder` | Buscar estilo... |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 1134 | `JSX_ATTR:searchPlaceholder` | Buscar modo... |
| `web/src/pages/settings/OwnerSystemHub.tsx` | 1355 | `FALLBACK_OR` | Productos |
| `web/src/pages/auth/ResetPassword.tsx` | 13 | `ZOD_VALIDATION` | Correo inválido |
| `web/src/pages/auth/ResetPassword.tsx` | 14 | `ZOD_VALIDATION` | El PIN debe tener exactamente 6 dígitos |
| `web/src/pages/auth/ResetPassword.tsx` | 15 | `ZOD_VALIDATION` | Mínimo 8 caracteres |
| `web/src/pages/auth/ResetPassword.tsx` | 16 | `ZOD_VALIDATION` | Mínimo 8 caracteres |
| `web/src/pages/inventory/Products.tsx` | 376 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/inventory/Products.tsx` | 388 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/inventory/Products.tsx` | 794 | `JSX_ATTR:searchPlaceholder` | Buscar marca... |
| `web/src/pages/inventory/Products.tsx` | 806 | `JSX_ATTR:searchPlaceholder` | Buscar categoría... |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 61 | `FALLBACK_OR` | El Portal de Clientes B2B no está habilitado para este negocio. |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 137 | `FALLBACK_OR` | factura |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 382 | `TERNARY` | Órdenes y Cotizaciones |
| `web/src/pages/portal/CustomerPortalPage.tsx` | 383 | `TERNARY` | Saldos por Pagar |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 479 | `FALLBACK_OR` | Mi Negocio |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 661 | `JSX_ATTR:placeholder` | mi-empresa |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 1691 | `FALLBACK_OR` | Mi Empresa |
| `web/src/pages/settings/OperationalSettingsPanel.tsx` | 1692 | `FALLBACK_OR` | Sede Principal |
| `web/src/components/Layout.tsx` | 235 | `FALLBACK_OR` | principal |
| `web/src/components/Layout.tsx` | 242 | `FALLBACK_OR` | Operación |
| `web/src/components/Layout.tsx` | 468 | `TERNARY` | EN |
| `web/src/components/SidebarNavPrimitives.tsx` | 60 | `TERNARY` | Cerrar menú |
| `web/src/components/SidebarNavPrimitives.tsx` | 60 | `TERNARY` | Contraer menú |
| `web/src/components/SidebarNavPrimitives.tsx` | 60 | `TERNARY` | Expandir menú |
| `web/src/pages/auth/Login.tsx` | 28 | `ZOD_VALIDATION` | Correo inválido |
| `web/src/pages/auth/Login.tsx` | 29 | `ZOD_VALIDATION` | Mínimo 6 caracteres |
| `web/src/pages/auth/Login.tsx` | 168 | `FALLBACK_OR` | Cloud ERP · Gestión Comercial |
| `web/src/pages/businesses/BusinessSelect.tsx` | 193 | `TERNARY` | DUEÑO CONTRATADO |
| `web/src/pages/businesses/BusinessSelect.tsx` | 193 | `TERNARY` | DUEÑOS CONTRATADOS |
| `web/src/pages/businesses/BusinessSelect.tsx` | 585 | `JSX_ATTR:searchPlaceholder` | Buscar moneda... |
| `web/src/pages/sales/CommercialDocsPage.tsx` | 151 | `FALLBACK_OR` | Cliente General |
| `web/src/pages/sales/CommercialDocsPage.tsx` | 208 | `FALLBACK_OR` | Cliente General |
| `web/src/pages/sales/CommercialDocsPage.tsx` | 235 | `FALLBACK_OR` | cliente |
| `web/src/components/AICopilotWidget.tsx` | 261 | `FALLBACK_OR` | Operación completada. |
| `web/src/components/AICopilotWidget.tsx` | 292 | `FALLBACK_OR` | No pude completar tu solicitud en este momento. |
| `web/src/components/ErrorBoundary.tsx` | 23 | `FALLBACK_OR` | Error inesperado en la interfaz |
| `web/src/components/ErrorBoundary.tsx` | 34 | `FALLBACK_OR` | Crash de interfaz |
| `web/src/pages/businesses/BusinessCreate.tsx` | 15 | `ZOD_VALIDATION` | Ingresa al menos 2 caracteres |
| `web/src/pages/businesses/BusinessCreate.tsx` | 41 | `FALLBACK_OR` | Sede / Negocio |
| `web/src/pages/catalog/PublicCatalogPage.tsx` | 109 | `FALLBACK_OR` | Este catálogo público no se encuentra disponible actualmente. |
| `web/src/pages/catalog/PublicCatalogPage.tsx` | 193 | `FALLBACK_OR` | Hola {empresa}, quiero hacer el siguiente pedido: |
| `web/src/pages/dashboard/OwnerHomeHub.tsx` | 71 | `TERNARY` | en-US |
| `web/src/pages/dashboard/OwnerHomeHub.tsx` | 479 | `JSX_TEXT` | UN |
| `web/src/pages/payments/PaymentLinksPage.tsx` | 111 | `TERNARY` | Pago en línea |
| `web/src/pages/payments/PaymentLinksPage.tsx` | 227 | `FALLBACK_OR` | Cliente |
| `web/src/components/ConsolidatedReportModal.tsx` | 345 | `JSX_ATTR:searchPlaceholder` | Buscar período... |
| `web/src/components/EmployeePermissionsManager.tsx` | 439 | `FALLBACK_OR` | Sin sedes |
| `web/src/components/OfflineSyncBanner.tsx` | 72 | `FALLBACK_OR` | Error al sincronizar venta offline |
| `web/src/components/StaffManagementSection.tsx` | 468 | `FALLBACK_OR` | Plantilla propia |
| `web/src/pages/auth/AuthHandoff.tsx` | 64 | `FALLBACK_OR` | El enlace de acceso expiró o ya fue utilizado. Inicia sesión normalmente. |
| `web/src/pages/auth/DesktopHandoff.tsx` | 49 | `FALLBACK_OR` | El enlace rápido expiró o ya fue utilizado. Inicia sesión normalmente. |
| `web/src/pages/auth/ForgotPassword.tsx` | 11 | `ZOD_VALIDATION` | Ingresa un correo electrónico válido |
| `web/src/pages/fiscal/ElectronicInvoicingPage.tsx` | 829 | `FALLBACK_OR` | certificado.p12 |
| `web/src/pages/geo/GeoMapPage.tsx` | 43 | `TERNARY` | Ubicación aproximada por red |
| `web/src/pages/payments/PublicCheckout.tsx` | 26 | `FALLBACK_OR` | Enlace de pago no encontrado o vencido. |
| `web/src/pages/settings/EnterprisePersonalizationTabs.tsx` | 443 | `JSX_ATTR:alt` | Logo sede |

---

## 2. Flutter Móvil — Listado Exacto por Archivo (627 literales en 29 archivos)

> [!IMPORTANT]
> `mobile/pubspec.yaml` aún no incluye `flutter_localizations` ni `intl` con `generate: true`. Ya dejamos configurado `mobile/l10n.yaml` (con `untranslated-messages-file: l10n_untranslated.txt`) y generados `mobile/lib/l10n/app_es.arb` y `app_en.arb` con 2.566 mensajes desde la fuente maestra Web.

### Resumen por archivo (`mobile/lib/`)

| Archivo `.dart` | Textos hardcodeados |
| :--- | ---: |
| `mobile/lib/screens/superadmin_screen.dart` | 101 |
| `mobile/lib/screens/expenses_screen.dart` | 54 |
| `mobile/lib/screens/more_screen.dart` | 48 |
| `mobile/lib/screens/dashboard_screen.dart` | 45 |
| `mobile/lib/screens/inventory_screen.dart` | 44 |
| `mobile/lib/screens/pos_screen.dart` | 44 |
| `mobile/lib/screens/owner_system_hub_screen.dart` | 38 |
| `mobile/lib/screens/availability_screen.dart` | 32 |
| `mobile/lib/screens/product_form_screen.dart` | 26 |
| `mobile/lib/screens/payment_links_screen.dart` | 23 |
| `mobile/lib/screens/commercial_docs_screen.dart` | 22 |
| `mobile/lib/screens/staff_management_screen.dart` | 22 |
| `mobile/lib/screens/business_select_screen.dart` | 17 |
| `mobile/lib/screens/sales_history_screen.dart` | 16 |
| `mobile/lib/screens/electronic_invoicing_screen.dart` | 14 |
| `mobile/lib/screens/entity_list_screen.dart` | 12 |
| `mobile/lib/screens/statistics_screen.dart` | 10 |
| `mobile/lib/screens/login_screen.dart` | 9 |
| `mobile/lib/screens/returns_screen.dart` | 9 |
| `mobile/lib/services/thermal_printer_service.dart` | 8 |
| `mobile/lib/screens/reset_password_screen.dart` | 7 |
| `mobile/lib/screens/accounting_bridge_screen.dart` | 6 |
| `mobile/lib/screens/forgot_password_screen.dart` | 4 |
| `mobile/lib/screens/geo_map_screen.dart` | 4 |
| `mobile/lib/screens/main_navigation_screen.dart` | 4 |
| `mobile/lib/widgets/liquid_glass.dart` | 3 |
| `mobile/lib/widgets/ai_copilot_overlay.dart` | 2 |
| `mobile/lib/widgets/notifications_sheet.dart` | 2 |
| `mobile/lib/widgets/force_change_password_dialog.dart` | 1 |

### Detalle línea por línea (Flutter)

#### `mobile/lib/screens/superadmin_screen.dart` (101)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 103 | `Text` | Error al cargar SuperAdmin: \$e |
| 214 | `Text` | Usuario: \${log[ |
| 216 | `Text` | Negocio: \${log[ |
| 219 | `Text` | IP: \${log[ |
| 226 | `Text` | CAMBIOS REALIZADOS (ANTES → DESPUÉS) |
| 243 | `Text` | Antes: \${diff[ |
| 244 | `Text` | Después: \${diff[ |
| 252 | `Text` | REGISTRO ANTES |
| 265 | `Text` | REGISTRO DESPUÉS |
| 315 | `title` | Nuevo negocio para \${owner[ |
| 320 | `label` | Nombre del negocio |
| 322 | `label` | Moneda |
| 325 | `label` | Crear negocio |
| 337 | `Text` | Negocio creado |
| 343 | `Text` | Error: \$e |
| 380 | `Text` | Panel SuperAdmin |
| 381 | `Text` | Control global SaaS multi-negocio |
| 387 | `tooltip` | Disponibilidad Global |
| 392 | `tooltip` | Actualizar |
| 397 | `tooltip` | Cerrar sesión |
| 407 | `text` | Dueños (\${_owners.length}) |
| 408 | `text` | Negocios (\${_businesses.length}) |
| 409 | `text` | Auditoría |
| 410 | `text` | Copiloto IA |
| 417 | `Text` | Nuevo Dueño |
| 448 | `Text` | Mapa Global |
| 454 | `Text` | Pagos Online |
| 460 | `Text` | DIAN / Factus |
| 474 | `hintText` | Buscar dueño, marca o negocio... |
| 595 | `Text` | +\${ownerBiz.length - 6} más |
| 610 | `Text` | Visual |
| 621 | `Text` | Módulos |
| 632 | `Text` | Permisos |
| 637 | `tooltip` | Agregar negocio |
| 705 | `Text` | Todos los dueños |
| 756 | `Text` | Sin registros de auditoría aún |
| 814 | `Text` | \$diffCount cambios → |
| 843 | `Text` | Motor Groq IA |
| 854 | `Text` | Llave actual: \${_aiSettings[ |
| 859 | `label` | Groq API Key (gsk_...) |
| 866 | `labelText` | Modelo Groq |
| 877 | `label` | Guardar configuración Groq |
| 895 | `Text` | Configuración de Groq guardada |
| 903 | `Text` | Error: \$e |
| 1087 | `Text` | Completa nombre, apellido y correo en la pestaña Cuenta |
| 1094 | `Text` | Si escribes una contraseña manual, debe tener al menos 6 caracteres |
| 1176 | `Text` | Dueño registrado |
| 1196 | `Text` | Copiar |
| 1199 | `text` | Acceso 360PARTES\nCorreo: \${_emailCtrl.text.trim()}\nContraseña temporal: \$tempPass\n(Deberás cambiarla al primer ingr |
| 1202 | `Text` | Credenciales copiadas al portapapeles |
| 1208 | `Text` | Listo |
| 1232 | `Text` | Error: \$e |
| 1253 | `text` | 1. Cuenta |
| 1254 | `text` | 2. Visual |
| 1255 | `text` | 3. Módulos |
| 1256 | `text` | 4. Permisos |
| 1278 | `label` | Nombre |
| 1280 | `label` | Apellido |
| 1282 | `label` | Correo electrónico |
| 1284 | `label` | Teléfono |
| 1299 | `label` | Primer negocio inicial (opcional) |
| 1305 | `Text` | Cuenta activa |
| 1315 | `label` | Máx. negocios |
| 1324 | `label` | Máx. encargados |
| 1383 | `Text` | Plantilla de industria |
| 1409 | `Text` | Color Principal |
| 1433 | `label` | Nombre de la marca |
| 1439 | `label` | Subtítulo |
| 1445 | `label` | URL de logo (opcional) |
| 1456 | `Text` | Eliminar foto |
| 1463 | `label` | Ítem (sing.) |
| 1465 | `label` | Ítems (plur.) |
| 1471 | `label` | Negocio (sing.) |
| 1473 | `label` | Negocios (plur.) |
| 1477 | `Text` | Tamaño de letra |
| 1484 | `Text` | XL |
| 1490 | `Text` | Contraste |
| 1494 | `Text` | Suave |
| 1495 | `Text` | Normal |
| 1496 | `Text` | Alto |
| 1507 | `labelText` | Bordes |
| 1509 | `Text` | Rectos |
| 1510 | `Text` | Precisión |
| 1511 | `Text` | Suaves |
| 1522 | `labelText` | Modo |
| 1524 | `Text` | Sistema |
| 1525 | `Text` | Claro |
| 1526 | `Text` | Oscuro |
| 1549 | `Text` | Suscripción Mensual — Copiloto IA |
| 1554 | `labelText` | Estado suscripción |
| 1556 | `Text` | Inactiva |
| 1557 | `Text` | Prueba (Trial) |
| 1558 | `Text` | Activa (Mensual) |
| 1559 | `Text` | Vencida |
| 1575 | `Text` | +\$m mes\${m > 1 ?  |
| 1587 | `label` | Límite mensual de consultas IA |
| 1600 | `Text` | Activar todos |
| 1608 | `Text` | Básico (POS + Inv.) |
| 1617 | `Text` | Solo Catálogo |
| 1649 | `Text` | Permitir todo |
| 1659 | `Text` | Solo lectura |

#### `mobile/lib/screens/expenses_screen.dart` (54)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 42 | `Text` | Compras y gastos |
| 45 | `Text` | Esperando negocio... \$e |
| 53 | `Text` | Compras y gastos |
| 57 | `text` | Gastos Generales |
| 58 | `text` | A Proveedores |
| 89 | `Text` | Revisa los datos |
| 110 | `Text` | Gasto registrado |
| 125 | `Text` | Gasto \${op.localCode} guardado offline. Se sincronizará al volver internet. |
| 131 | `Text` | Error: \$e |
| 153 | `title` | Registrar gasto |
| 157 | `label` | Fecha |
| 172 | `label` | Monto |
| 177 | `label` | Descripción |
| 185 | `labelText` | Categoría |
| 190 | `Text` | Servicios |
| 191 | `Text` | Nómina |
| 192 | `Text` | Arriendo |
| 193 | `Text` | Otros |
| 198 | `label` | Guardar gasto |
| 211 | `Text` | Historial de gastos |
| 216 | `Text` | Error: \$e |
| 218 | `Text` | No hay gastos registrados |
| 232 | `Text` | \${exp[ |
| 233 | `Text` | \\$\${exp[ |
| 256 | `text` | Compra de mercancía |
| 267 | `Text` | Revisa los datos |
| 286 | `Text` | Crédito con proveedor registrado |
| 288 | `Text` | Error: \$e |
| 300 | `title` | Abonar a Crédito |
| 301 | `subtitle` | Resta por pagar: \\$\${debt[ |
| 307 | `label` | Cantidad a abonar |
| 313 | `label` | Abonar |
| 328 | `Text` | Abono registrado |
| 331 | `Text` | Error: \$e |
| 355 | `Text` | Historial de Abonos |
| 358 | `Text` | No hay abonos registrados |
| 368 | `Text` | Fecha: \${p[ |
| 397 | `title` | Registrar crédito |
| 401 | `label` | Proveedor |
| 411 | `Text` | Error |
| 416 | `Text` | Seleccionar Proveedor |
| 441 | `label` | Fecha Crédito |
| 456 | `label` | Fecha Límite (Opcional) |
| 471 | `label` | Monto total |
| 476 | `label` | Concepto |
| 482 | `label` | Crear registro |
| 495 | `Text` | Error: \$e |
| 506 | `Text` | Créditos pendientes |
| 532 | `Text` | Límite: \${d[ |
| 539 | `Text` | Pagado: \\$\${d[ |
| 540 | `Text` | Resta: \\$\${d[ |
| 549 | `Text` | Detalle |
| 557 | `Text` | Abonar |
| 572 | `Text` | Créditos finalizados |

#### `mobile/lib/screens/more_screen.dart` (48)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 41 | `Text` | Más |
| 82 | `title` | Panel SuperAdmin |
| 83 | `subtitle` | Dueños, módulos, permisos y branding global |
| 93 | `title` | Analítica BI |
| 93 | `subtitle` | Gráficas, márgenes y finanzas del negocio |
| 96 | `title` | Historial de ventas |
| 96 | `subtitle` | Consulta ventas realizadas |
| 99 | `title` | Cotizaciones y Órdenes |
| 99 | `subtitle` | Cotizaciones, órdenes, remisiones y facturar en 1 clic |
| 107 | `title` | Clientes |
| 107 | `subtitle` | Gestiona tu cartera de clientes |
| 110 | `title` | Proveedores |
| 110 | `subtitle` | Administra tus proveedores |
| 113 | `title` | Devoluciones |
| 113 | `subtitle` | Reversa ventas y stock |
| 121 | `title` | Disponibilidad global |
| 121 | `subtitle` | Consulta stock en todos los negocios |
| 124 | `title` | Categorías |
| 124 | `subtitle` | Organiza tus productos |
| 127 | `title` | Marcas |
| 127 | `subtitle` | Gestiona las marcas |
| 135 | `title` | Pagos Online y Links QR |
| 135 | `subtitle` | Wompi, Mercado Pago, Stripe y QR con tu logo |
| 138 | `title` | Facturación DIAN / Factus |
| 138 | `subtitle` | Emisión electrónica, Notas Crédito y CUFE |
| 141 | `title` | Puente Contable |
| 141 | `subtitle` | IVA, utilidad y exportación Siigo / Alegra / World Office |
| 144 | `title` | Sedes y Stock Cercano |
| 144 | `subtitle` | Georreferenciación y búsqueda por km |
| 154 | `title` | Centro Offline y Sincronización |
| 161 | `title` | Mi Plan, Permisos y Apariencia |
| 161 | `subtitle` | Consulta módulos, permisos y personaliza colores/letra |
| 164 | `title` | Encargados y Permisos |
| 164 | `subtitle` | Parametriza módulos y acciones por colaborador |
| 167 | `title` | Cambiar negocio |
| 167 | `subtitle` | Volver al selector de negocios |
| 169 | `title` | Cambiar contraseña |
| 169 | `subtitle` | Actualiza tu clave de acceso |
| 180 | `Text` | Cerrar sesión |
| 231 | `title` | Cerrar sesión |
| 241 | `label` | Ver cola offline (\$pendingCount) |
| 251 | `label` | Cerrar sesión de todas formas |
| 274 | `title` | Cambiar contraseña |
| 280 | `label` | Contraseña Actual |
| 291 | `label` | Nueva Contraseña |
| 302 | `label` | Actualizar Contraseña |
| 314 | `Text` | Contraseña actualizada correctamente |
| 318 | `Text` | Error: \$e |

#### `mobile/lib/screens/dashboard_screen.dart` (45)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 87 | `Text` | Reintentar |
| 131 | `Text` | Reintentar |
| 276 | `tooltip` | Mi Plan y Apariencia |
| 332 | `Text` | Resumen financiero |
| 353 | `Text` | Ventas totales del periodo |
| 410 | `Text` | Abrir Punto de Venta (POS) |
| 450 | `title` | Analítica BI |
| 451 | `subtitle` | Gráficas, márgenes y finanzas |
| 458 | `title` | Inventario |
| 459 | `subtitle` | Artículos, lotes y stock |
| 467 | `title` | Stock Global |
| 468 | `subtitle` | Consulta en todas las sedes |
| 475 | `title` | Compras y Caja |
| 476 | `subtitle` | Egresos, compras y deudas |
| 483 | `title` | Clientes |
| 484 | `subtitle` | Directorio y cartera |
| 491 | `title` | Proveedores |
| 492 | `subtitle` | Aliados y abastecimiento |
| 499 | `title` | Devoluciones |
| 500 | `subtitle` | Reversión de ventas y stock |
| 507 | `title` | Pagos Online y QR |
| 508 | `subtitle` | Wompi, MP, Stripe y Bre-B |
| 516 | `title` | DIAN / Factus |
| 517 | `subtitle` | Factura electrónica UBL 2.1 |
| 525 | `title` | Mapa de Sedes |
| 526 | `subtitle` | Geolocalización y stock cercano |
| 545 | `subtitle` | Accesos habilitados para tu plan y rol |
| 690 | `Text` | Costo stock |
| 788 | `Text` | Sedes activas |
| 876 | `Text` | Todo el inventario está en niveles óptimos. |
| 906 | `Text` | \$stock unidades restantes |
| 942 | `Text` | Cambiar de sede / negocio |
| 947 | `Text` | Error: \$err |
| 954 | `Text` | Crear nuevo negocio |
| 990 | `title` | Nuevo Negocio |
| 995 | `label` | Nombre del negocio |
| 1002 | `label` | Crear |
| 1012 | `Text` | Negocio creado |
| 1016 | `Text` | Error: \$e |
| 1067 | `Text` | Hoy |
| 1068 | `Text` | Esta Semana |
| 1069 | `Text` | Este Mes |
| 1070 | `Text` | Este Semestre |
| 1071 | `Text` | Este Año |
| 1072 | `Text` | Todo el Tiempo |

#### `mobile/lib/screens/inventory_screen.dart` (44)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 34 | `title` | 1 Seleccionado |
| 42 | `Text` | Error |
| 70 | `Text` | ¿Qué deseas crear? |
| 74 | `Text` | Nuevo Producto |
| 75 | `Text` | Agregar un repuesto al inventario |
| 84 | `Text` | Nueva Categoría |
| 85 | `Text` | Ej: Frenos, Motor, Eléctrico... |
| 94 | `Text` | Nueva Marca |
| 95 | `Text` | Ej: Toyota, Bosch, NGK... |
| 128 | `title` | Crear \$entityName |
| 134 | `label` | Nombre |
| 140 | `label` | Descripción (Opcional) |
| 144 | `Text` | Añadir a negocios |
| 177 | `label` | Guardar |
| 201 | `Text` | \$entityName creada |
| 204 | `Text` | Error: \$e |
| 224 | `title` | Añadir Stock: \${product[ |
| 230 | `label` | Cantidad a ingresar |
| 240 | `label` | Costo Unitario |
| 248 | `label` | Precio de Venta |
| 257 | `label` | Añadir Stock |
| 265 | `Text` | Cantidad inválida |
| 280 | `Text` | Stock añadido exitosamente |
| 283 | `Text` | Error: \$e |
| 304 | `Text` | Inventario |
| 307 | `Text` | Esperando negocio... \$e |
| 318 | `Text` | Inventario |
| 324 | `tooltip` | Escanear código |
| 327 | `Text` | Escáner de código de barras próximamente |
| 346 | `hintText` | Buscar por nombre o SKU... |
| 374 | `Text` | Limpiar |
| 393 | `Text` | Error: \$error |
| 415 | `Text` | No se encontraron productos |
| 419 | `Text` | Borrar filtros |
| 461 | `Text` | Confirmar |
| 462 | `Text` | ¿Deseas eliminar '\${product['name']}'? |
| 466 | `Text` | CANCELAR |
| 476 | `Text` | Error: \$e |
| 481 | `Text` | ELIMINAR |
| 531 | `title` | Editar Precio Sugerido |
| 536 | `label` | Precio |
| 542 | `label` | Guardar |
| 555 | `Text` | Error: \$e |
| 619 | `Text` | Añadir |

#### `mobile/lib/screens/pos_screen.dart` (44)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 155 | `Text` | Buscando código: \$code |
| 215 | `title` | Seleccionar Lote |
| 222 | `Text` | Venta Sugerida: \\$\${b[ |
| 223 | `Text` | Ingreso: \$date \| Stock: \${b[ |
| 255 | `Text` | No hay suficiente stock disponible |
| 266 | `Text` | \${product[ |
| 280 | `Text` | Punto de Venta |
| 283 | `Text` | Esperando negocio... \$e |
| 300 | `Text` | Punto de Venta |
| 306 | `tooltip` | Historial de Ventas |
| 320 | `hintText` | Buscar repuesto... |
| 335 | `tooltip` | Escanear código de barras |
| 360 | `Text` | Limpiar |
| 368 | `Text` | Combo: \${b[ |
| 382 | `Text` | Error: \$e |
| 395 | `Text` | No se encontraron productos |
| 442 | `Text` | Sug: \\$\${suggestedPrice.toStringAsFixed(2)} |
| 443 | `Text` | Stock: \$stock |
| 454 | `Text` | AGOTADO |
| 491 | `Text` | \$cartItemCount repuestos en carrito |
| 499 | `Text` | Ver compra final |
| 512 | `title` | 1 Seleccionado |
| 520 | `Text` | Error |
| 597 | `Text` | Cupón \$code aplicado (-\\$\${disc.toStringAsFixed(0)}) |
| 603 | `Text` | Cupón inválido: \$e |
| 750 | `Text` | Error al procesar venta: \$e |
| 824 | `Text` | Enlace de pago copiado |
| 829 | `Text` | Copiar enlace y compartir |
| 839 | `Text` | No se pudo generar link online: \$e |
| 851 | `title` | Editar precio unitario |
| 857 | `label` | Precio |
| 863 | `label` | Guardar |
| 954 | `Text` | Imprimir Ticket Térmico (BT) |
| 963 | `Text` | Continuar vendiendo |
| 982 | `Text` | Resumen de Venta |
| 1012 | `Text` | Error |
| 1045 | `Text` | El carrito está vacío |
| 1055 | `Text` | \${item.product[ |
| 1087 | `Text` | No hay suficiente stock disponible |
| 1121 | `labelText` | Lista de Precios |
| 1155 | `Text` | Aplicar |
| 1224 | `labelText` | Descuento (\\$) |
| 1233 | `Text` | Total a cobrar |
| 1262 | `Text` | Link QR |

#### `mobile/lib/screens/owner_system_hub_screen.dart` (38)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 109 | `Text` | Error al cargar información: \$e |
| 145 | `Text` | Apariencia guardada y aplicada |
| 187 | `Text` | Mi Sistema y Apariencia |
| 193 | `text` | Resumen |
| 194 | `text` | Módulos |
| 195 | `text` | Permisos |
| 196 | `text` | Apariencia |
| 252 | `Text` | Datos de la cuenta |
| 348 | `Text` | Solo el propietario de la cuenta puede modificar la apariencia global. |
| 354 | `Text` | Paletas completas predefinidas |
| 372 | `label` | Nombre comercial |
| 374 | `label` | Subtítulo |
| 376 | `label` | URL del Logo (opcional) |
| 396 | `Text` | Logo retirado. Guarda para aplicar cambios. |
| 400 | `Text` | Eliminar foto |
| 406 | `Text` | Tamaño de letra |
| 410 | `Text` | Compacto |
| 411 | `Text` | Normal |
| 412 | `Text` | Grande |
| 413 | `Text` | Extra |
| 419 | `Text` | Contraste de la aplicación |
| 423 | `Text` | Suave |
| 424 | `Text` | Estándar |
| 425 | `Text` | Alto |
| 431 | `Text` | Geometría de bordes |
| 435 | `Text` | Rectos |
| 436 | `Text` | Precisión |
| 437 | `Text` | Suaves |
| 443 | `Text` | Modo de color |
| 447 | `Text` | Sistema |
| 448 | `Text` | Claro |
| 449 | `Text` | Oscuro |
| 455 | `Text` | Colores principales |
| 485 | `label` | Ítem (sing.) |
| 487 | `label` | Ítems (plur.) |
| 493 | `label` | Negocio (sing.) |
| 495 | `label` | Negocios (plur.) |
| 500 | `label` | Guardar y aplicar apariencia |

#### `mobile/lib/screens/availability_screen.dart` (32)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 107 | `Text` | Ver todas |
| 115 | `hintText` | Buscar \$title... |
| 123 | `Text` | Sin resultados |
| 269 | `Text` | PRECIO VENTA |
| 298 | `Text` | DISPONIBLE |
| 333 | `Text` | LOTES DISPONIBLES (\${batches.length}) |
| 351 | `Text` | Lote #\${idx + 1} |
| 357 | `Text` | \${_formatStock(bStock)} disp. |
| 368 | `Text` | EN OTROS NEGOCIOS (\${others.length}) |
| 441 | `Text` | NOTAS |
| 493 | `Text` | Cambiar contraseña |
| 503 | `label` | Cerrar sesión |
| 526 | `title` | Cambiar contraseña |
| 532 | `label` | Contraseña Actual |
| 543 | `label` | Nueva Contraseña |
| 554 | `label` | Actualizar Contraseña |
| 559 | `Text` | La nueva contraseña debe tener al menos 6 caracteres |
| 572 | `Text` | Contraseña actualizada correctamente |
| 578 | `Text` | Error: \$e |
| 623 | `Text` | Disponibilidad |
| 642 | `tooltip` | Actualizar ahora |
| 647 | `tooltip` | Mi cuenta |
| 664 | `Text` | No se pudo cargar la disponibilidad |
| 671 | `Text` | Reintentar |
| 785 | `Text` | Todos (\${payload[ |
| 813 | `hintText` | Buscar repuesto, SKU, marca o referencia... |
| 842 | `title` | Categoría |
| 856 | `title` | Marca |
| 864 | `Text` | Solo en stock |
| 874 | `Text` | Comparar |
| 881 | `Text` | Limpiar |
| 954 | `Text` | Limpiar filtros |

#### `mobile/lib/screens/product_form_screen.dart` (26)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 82 | `Text` | Por favor, selecciona una categoría |
| 86 | `Text` | Por favor, selecciona una marca |
| 94 | `Text` | El precio sugerido no puede ser menor al costo |
| 138 | `Text` | Error al guardar: \$e |
| 160 | `Text` | Seleccionar \$title |
| 165 | `hintText` | Buscar \$title... |
| 183 | `Text` | Error: \$err |
| 186 | `Text` | No hay \$title registrados. |
| 192 | `Text` | Sin coincidencias |
| 244 | `title` | Información Básica |
| 284 | `Text` | Foto retirada. Guarda el producto para confirmar. |
| 288 | `Text` | Eliminar foto |
| 296 | `label` | Nombre del producto |
| 302 | `label` | Código / SKU (Opcional) |
| 311 | `title` | Precios e Inventario |
| 318 | `label` | Costo |
| 326 | `label` | Precio Sugerido |
| 334 | `label` | Stock Inicial |
| 345 | `title` | Clasificación |
| 349 | `label` | Categoría |
| 361 | `label` | Marca |
| 374 | `Text` | Controlar inventario |
| 384 | `title` | Copiar a otros negocios (Opcional) |
| 394 | `Text` | Error: \$err |
| 404 | `Text` | No tienes otros negocios. |
| 443 | `label` | Guardar Producto |

#### `mobile/lib/screens/payment_links_screen.dart` (23)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 39 | `Text` | Error cargando links: \$e |
| 78 | `Text` | No se pudo confirmar: \$e |
| 119 | `labelText` | Tipo de operación |
| 123 | `Text` | Venta online (crea Venta automática) |
| 124 | `Text` | Cobro de cartera / deuda |
| 125 | `Text` | Pago a proveedor (crea Compra) |
| 133 | `labelText` | Pasarela omnicanal |
| 137 | `Text` | Predeterminada |
| 138 | `Text` | Wompi (PSE / Nequi / QR / Bre-B) |
| 141 | `Text` | QR Directo / Bre-B |
| 149 | `labelText` | Concepto / Producto |
| 158 | `labelText` | Monto total |
| 166 | `labelText` | Nombre cliente / proveedor (opcional) |
| 196 | `Text` | Link \$code generado y copiado al portapapeles |
| 205 | `Text` | Error: \$e |
| 291 | `Text` | Enlace de pago copiado |
| 296 | `Text` | Copiar enlace de pago |
| 312 | `Text` | Pagos Online y Links QR |
| 320 | `Text` | Nuevo Link |
| 378 | `Text` | Ver QR |
| 385 | `Text` | Enlace copiado |
| 390 | `Text` | Copiar |
| 396 | `Text` | Aprobar |

#### `mobile/lib/screens/commercial_docs_screen.dart` (22)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 49 | `Text` | Error cargando documentos: \$e |
| 78 | `Text` | Estado actualizado |
| 84 | `Text` | No se pudo actualizar estado: \$e |
| 102 | `Text` | \${doc[ |
| 110 | `Text` | Error al facturar: \$e |
| 129 | `title` | Nuevo Documento Comercial |
| 130 | `subtitle` | Cotización, Orden de Servicio, Remisión o Garantía |
| 150 | `labelText` | Cliente registrado (opcional) |
| 177 | `labelText` | Nombre cliente * |
| 182 | `labelText` | Teléfono / WhatsApp |
| 187 | `labelText` | Agregar producto del inventario |
| 222 | `Text` | \${e.value[ |
| 232 | `labelText` | Notas / Observaciones |
| 237 | `label` | Crear Documento |
| 241 | `Text` | Indica cliente y al menos 1 producto |
| 260 | `Text` | Error creando documento: \$e |
| 281 | `Text` | Cotizaciones y Órdenes |
| 292 | `Text` | Nuevo |
| 303 | `Text` | Todos |
| 323 | `Text` | No hay documentos comerciales registrados |
| 402 | `Text` | Facturar |
| 406 | `Text` | Facturada |

#### `mobile/lib/screens/staff_management_screen.dart` (22)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 58 | `Text` | Error al cargar encargados: \$e |
| 113 | `subtitle` | Parametriza negocios, módulos habilitados y permisos por acción |
| 120 | `Text` | Cuenta |
| 121 | `Text` | Módulos |
| 122 | `Text` | Permisos |
| 129 | `Text` | Perfiles rápidos (1 toque) |
| 150 | `label` | Nombre |
| 152 | `label` | Apellido |
| 155 | `label` | Correo electrónico |
| 161 | `label` | Teléfono (Opcional) |
| 176 | `Text` | Cuenta activa |
| 183 | `Text` | Acceso a todos mis negocios (\${_ownerBusinesses.length}) |
| 284 | `Text` | Completa nombre, apellido y correo |
| 290 | `Text` | La contraseña debe tener mínimo 6 caracteres |
| 296 | `Text` | Selecciona al menos un negocio |
| 347 | `Text` | Eliminar encargado |
| 348 | `Text` | ¿Deseas eliminar a \${member[ |
| 350 | `Text` | Cancelar |
| 354 | `Text` | Eliminar |
| 365 | `Text` | Error: \$e |
| 374 | `Text` | Encargados y Permisos |
| 378 | `Text` | Nuevo Encargado |

#### `mobile/lib/screens/business_select_screen.dart` (17)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 33 | `Text` | Error: \$e |
| 53 | `label` | Nombre |
| 59 | `label` | Moneda |
| 65 | `label` | Guardar |
| 89 | `Text` | Error: \$e |
| 105 | `Text` | Eliminar Negocio |
| 106 | `Text` | ¿Estás seguro de que quieres eliminar \${business[ |
| 110 | `Text` | Cancelar |
| 120 | `Text` | Error al eliminar (solo dueño) |
| 123 | `Text` | Eliminar |
| 140 | `Text` | Mis \$bizPlural |
| 145 | `tooltip` | Panel SuperAdmin |
| 150 | `tooltip` | Mi Plan, Permisos y Apariencia |
| 156 | `tooltip` | Disponibilidad global |
| 162 | `tooltip` | Encargados y permisos |
| 226 | `Text` | ¿Qué negocio quieres administrar? |
| 307 | `Text` | Crear Nuevo \$bizSingular |

#### `mobile/lib/screens/sales_history_screen.dart` (16)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 136 | `Text` | Historial de ventas |
| 140 | `tooltip` | Exportar a Excel |
| 143 | `Text` | Generando archivo Excel... |
| 169 | `Text` | Hoy |
| 170 | `Text` | Ayer |
| 171 | `Text` | Esta semana |
| 172 | `Text` | Últimos 15 días |
| 173 | `Text` | Este mes |
| 174 | `Text` | Este trimestre |
| 175 | `Text` | Este semestre |
| 176 | `Text` | Este año |
| 177 | `Text` | Todas las ventas |
| 178 | `Text` | Rango personalizado... |
| 214 | `Text` | Error: \$e |
| 385 | `Text` | Imprimir BT |
| 394 | `Text` | Sincronizar |

#### `mobile/lib/screens/electronic_invoicing_screen.dart` (14)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 47 | `Text` | Error cargando facturación electrónica: \$e |
| 64 | `Text` | Factura \$numDoc emitida (\$st) |
| 73 | `Text` | No se pudo emitir: \$e |
| 87 | `Text` | Nota Crédito \${res.data?[ |
| 96 | `Text` | Error emitiendo Nota Crédito: \$e |
| 107 | `Text` | Reintento enviado |
| 114 | `Text` | Error: \$e |
| 128 | `Text` | Facturación DIAN / Factus |
| 240 | `Text` | Emitir |
| 258 | `Text` | Aún no hay facturas electrónicas emitidas en esta sede. |
| 284 | `tooltip` | Copiar CUFE |
| 289 | `Text` | CUFE copiado |
| 295 | `tooltip` | Emitir Nota Crédito |
| 301 | `tooltip` | Reintentar envío |

#### `mobile/lib/screens/entity_list_screen.dart` (12)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 57 | `Text` | Error: \$e |
| 104 | `Text` | Añadir a negocios |
| 138 | `label` | Guardar |
| 191 | `Text` | Error: \$e |
| 207 | `Text` | Confirmar Eliminación |
| 208 | `Text` | ¿Estás seguro de que deseas eliminar este registro? |
| 210 | `Text` | Cancelar |
| 211 | `Text` | Eliminar |
| 227 | `Text` | Error al eliminar: \$e |
| 268 | `hintText` | Buscar \$_title... |
| 287 | `Text` | No se encontraron \$_title |
| 359 | `Text` | Nuevo |

#### `mobile/lib/screens/statistics_screen.dart` (10)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 18 | `Text` | Estadísticas |
| 31 | `Text` | Error: \$e |
| 138 | `Text` | No hay datos suficientes |
| 170 | `Text` | Evolución de Ventas |
| 328 | `Text` | Hoy |
| 329 | `Text` | Esta Semana |
| 330 | `Text` | Este Mes |
| 331 | `Text` | Este Semestre |
| 332 | `Text` | Este Año |
| 333 | `Text` | Todo el Tiempo |

#### `mobile/lib/screens/login_screen.dart` (9)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 124 | `Text` | Gestión comercial |
| 132 | `Text` | Inicia sesión |
| 147 | `label` | Correo electrónico |
| 163 | `label` | Contraseña |
| 207 | `Text` | Recordar |
| 224 | `Text` | ¿Olvidaste tu contraseña? |
| 234 | `label` | Iniciar sesión |
| 257 | `Text` | ¿Nuevo en 360PARTES? |
| 320 | `Text` | Conexión segura  ·  © \${DateTime.now().year} 360PARTES |

#### `mobile/lib/screens/returns_screen.dart` (9)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 38 | `Text` | Selecciona al menos 1 repuesto para devolver |
| 62 | `Text` | Devolución procesada con éxito |
| 69 | `Text` | Error: \$e |
| 84 | `Text` | Devoluciones |
| 88 | `Text` | Error: \$e |
| 102 | `hintText` | Buscar por ID de venta... |
| 167 | `Text` | Venta #\$invoiceNumber |
| 179 | `Text` | Comprados: \$qty \| Precio: \\$\${price.toStringAsFixed(0)} |
| 206 | `Text` | Devuelto |

#### `mobile/lib/services/thermal_printer_service.dart` (8)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 287 | `message` | Activa el Bluetooth del celular antes de imprimir. |
| 313 | `message` | La impresora no confirmó la recepción del ticket. |
| 316 | `message` | Ticket enviado a la impresora térmica. |
| 318 | `message` | Error de impresión Bluetooth: \$e |
| 493 | `tooltip` | Buscar impresoras |
| 500 | `Text` | Ancho papel: |
| 503 | `Text` | 58mm |
| 509 | `Text` | 80mm |

#### `mobile/lib/screens/reset_password_screen.dart` (7)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 54 | `Text` | Contraseña actualizada correctamente |
| 91 | `Text` | Nueva Contraseña |
| 93 | `Text` | Ingresa el PIN de 6 dígitos que enviamos a tu correo. |
| 102 | `label` | Correo electrónico |
| 111 | `label` | PIN de seguridad |
| 121 | `label` | Nueva contraseña |
| 134 | `label` | Cambiar Contraseña |

#### `mobile/lib/screens/accounting_bridge_screen.dart` (6)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 114 | `Text` | Error exportando CSV: \$e |
| 131 | `Text` | Puente Contable |
| 149 | `Text` | Este mes |
| 157 | `Text` | Mes anterior |
| 165 | `Text` | Últimos 90 días |
| 190 | `Text` | Reintentar |

#### `mobile/lib/screens/forgot_password_screen.dart` (4)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 72 | `Text` | Recuperar acceso |
| 74 | `Text` | Ingresa tu correo para recibir un PIN de seguridad. |
| 83 | `label` | Correo electrónico |
| 98 | `label` | Enviar PIN |

#### `mobile/lib/screens/geo_map_screen.dart` (4)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 59 | `Text` | Sedes y Stock Cercano |
| 71 | `hintText` | Buscar producto cercano... |
| 87 | `Text` | STOCK ORDENADO POR CERCANÍA |
| 105 | `Text` | SEDES GEORREFERENCIADAS |

#### `mobile/lib/screens/main_navigation_screen.dart` (4)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 66 | `label` | Inicio |
| 82 | `label` | Vender |
| 90 | `label` | Gastos |
| 99 | `label` | Más |

#### `mobile/lib/widgets/liquid_glass.dart` (3)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 438 | `Text` | Sincronizar |
| 574 | `Text` | Descartar |
| 590 | `Text` | Reintentar |

#### `mobile/lib/widgets/ai_copilot_overlay.dart` (2)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 612 | `Text` | Consultando sistema con Groq... |
| 646 | `hintText` | Consulta inventario, ventas o pide una acción... |

#### `mobile/lib/widgets/notifications_sheet.dart` (2)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 45 | `tooltip` | Notificaciones |
| 213 | `Text` | Marcar todas |

#### `mobile/lib/widgets/force_change_password_dialog.dart` (1)

| Línea | Widget / Prop | Texto literal |
| ---: | :--- | :--- |
| 77 | `Text` | Contraseña actualizada correctamente. ¡Bienvenido! |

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
