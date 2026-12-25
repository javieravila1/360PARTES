"""
Script idempotente para crear un Dueño de Pruebas QA completo (demo.qa@360partes.cloud)
con TODOS los módulos habilitados, 3 sedes georreferenciadas y 6 meses de datos históricos
realistas para validar Dashboard, Constructor BI, POS, Cotizaciones, Portal B2B y personalización.

Uso dentro del contenedor backend:
    QA_SEED_PASSWORD='<password>' python -m scripts.seed_qa_owner
"""

import asyncio
from datetime import date, datetime, timedelta, timezone
import os
import random
import sys
import uuid

from passlib.context import CryptContext
from sqlalchemy import select

from app.core.database import AsyncSessionLocal
import app.infrastructure.database.models  # noqa: F401
from app.infrastructure.database.models import (  # noqa: F401
    fiscal,
    geo,
    inventory,
    payments,
    saas_platform,
)
from app.core.permissions import MODULES_CATALOG, merge_permissions
from app.core.pricing_engine import DEFAULT_PRICE_LISTS
from app.core.settings_resolver import (
    DEFAULT_FORM_RULES,
    DEFAULT_PURCHASE_STAGES,
    DEFAULT_RETURN_STAGES,
)
from app.infrastructure.database.models.bi_report import SavedBiReport
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessRole, BusinessUser
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.commercial_doc import CommercialDocument
from app.infrastructure.database.models.contacts import Customer, Supplier
from app.infrastructure.database.models.debt import Debt
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.promotions import Coupon, ProductBundle
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal

QA_EMAIL = "demo.qa@360partes.cloud"
QA_SLUG = "demoqa"
QA_PIN = "1234"

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def seed_qa_owner() -> None:
    password = (os.environ.get("QA_SEED_PASSWORD") or "").strip()
    if len(password) < 8:
        print("ERROR: define QA_SEED_PASSWORD (mínimo 8 caracteres) en el entorno.", file=sys.stderr)
        sys.exit(1)

    rng = random.Random(3602026)
    now_utc = datetime.now(timezone.utc)
    now_naive = now_utc.replace(tzinfo=None)

    async with AsyncSessionLocal() as db:
        user = (await db.execute(select(User).where(User.email == QA_EMAIL))).scalar_one_or_none()
        if user:
            print(f"[INFO] Usuario QA {QA_EMAIL} ya existe (id={user.id}). Actualizando permisos y verificando datos...")
            user.hashed_password = pwd_ctx.hash(password)
            user.is_active = True
            user.must_change_password = False
            user.privacy_policy_accepted_at = now_utc
            user.privacy_policy_version = "2026.1"
        else:
            user = User(
                email=QA_EMAIL,
                hashed_password=pwd_ctx.hash(password),
                first_name="Demo",
                last_name="QA 360PARTES",
                phone="3103690094",
                global_role=UserRoleGlobal.USER,
                is_active=True,
                must_change_password=False,
                privacy_policy_accepted_at=now_utc,
                privacy_policy_version="2026.1",
            )
            db.add(user)
            await db.flush()
            print(f"[OK] Creado dueño QA: {QA_EMAIL} (id={user.id})")

        all_modules = {m["key"]: True for m in MODULES_CATALOG}

        cfg = (await db.execute(select(TenantConfig).where(TenantConfig.owner_id == user.id))).scalar_one_or_none()
        if not cfg:
            cfg = TenantConfig(owner_id=user.id)
            db.add(cfg)

        cfg.slug = QA_SLUG
        cfg.brand_name = "AutoPartes Demo 360"
        cfg.brand_subtitle = "Entorno de Pruebas QA Completo"
        cfg.primary_color = "#1D4ED8"
        cfg.accent_color = "#0EA5E9"
        cfg.industry_type = "REPUESTOS"
        cfg.enabled_modules = all_modules
        cfg.permissions_matrix = merge_permissions(None)
        cfg.billing_model = "SAAS_SUBSCRIPTION"
        cfg.billing_cycle = "ANNUAL"
        cfg.plan_status = "active"
        cfg.plan_expires_at = now_utc + timedelta(days=365)
        cfg.plan_grace_days = 10
        cfg.addons_status = "active"
        cfg.addons_expires_at = now_utc + timedelta(days=365)
        cfg.ai_subscription_status = "active"
        cfg.ai_subscription_expires_at = now_utc + timedelta(days=365)
        cfg.ai_monthly_message_limit = 2000
        cfg.price_lists_config = DEFAULT_PRICE_LISTS + [
            {"id": "taller_vip", "name": "Taller Aliado VIP", "discount_pct": 18, "min_qty": 1, "is_default": False},
            {"id": "volumen_5", "name": "Descuento Volumen x5+", "discount_pct": 10, "min_qty": 5, "is_default": False},
        ]
        cfg.loyalty_config = {
            "enabled": True,
            "points_per_step": 1,
            "currency_step": 1000,
            "point_redemption_value": 50,
            "min_points_to_redeem": 50,
            "max_redemption_pct": 30,
        }
        cfg.public_catalog_config = {
            "enabled": True,
            "catalog_theme": "modern",
            "title": "AutoPartes Demo 360 — Tienda Oficial",
            "subtitle": "Catálogo interactivo en vivo con precios actualizados.",
            "show_prices": True,
            "show_stock": True,
            "show_out_of_stock": True,
            "whatsapp_number": "573103690094",
            "allow_online_checkout": True,
            "primary_cta_label": "Pedir por WhatsApp",
        }
        cfg.receipt_config = {
            "paper_width": "80mm",
            "template_style": "modern",
            "show_logo": True,
            "logo_alignment": "center",
            "show_tax_id": True,
            "show_address": True,
            "show_phone": True,
            "show_customer_doc": True,
            "show_seller": True,
            "show_sku": True,
            "show_tax_breakdown": True,
            "show_qr": True,
            "qr_with_logo": True,
            "qr_style": "rounded",
            "header_text": "Régimen Común · Entorno QA 360PARTES",
            "footer_text": "¡Gracias por probar 360PARTES!",
            "warranty_policy": "Garantía de 30 días presentando factura original.",
        }
        cfg.inventory_rules = {
            "allow_negative_stock": False,
            "default_low_stock_threshold": 5,
            "lot_deduction_strategy": "FIFO",
            "block_sale_below_cost": False,
            "enforce_min_price": False,
            "max_discount_pct_staff": 25.0,
            "default_target_margin_pct": 35.0,
            "default_credit_days": 30,
            "approval_rules": {
                "expense_pin_threshold": 800000,
                "discount_pin_threshold_pct": 20,
                "return_max_days_without_pin": 15,
            },
        }
        cfg.workspace_customization = {
            "nav_labels": {},
            "hidden_nav_keys": [],
            "nav_order": [],
            "pinned_shortcuts": [],
            "table_columns": {},
            "form_rules": DEFAULT_FORM_RULES,
            "process_workflows": {
                "purchase_stages": DEFAULT_PURCHASE_STAGES,
                "return_stages": DEFAULT_RETURN_STAGES,
            },
        }
        cfg.employee_permissions_policy = {
            "operational_rules": {
                "hide_costs_and_margins": False,
                "max_discount_pct": 20,
                "require_supervisor_pin_cancel": True,
                "require_supervisor_pin_discount": True,
                "supervisor_pin_hash": pwd_ctx.hash(QA_PIN),
            }
        }
        await db.flush()

        # Verificar si ya tiene sedes para evitar duplicar datos
        existing_bu = (
            await db.execute(select(BusinessUser).where(BusinessUser.user_id == user.id))
        ).scalars().all()
        if existing_bu:
            await db.commit()
            print(f"[OK] Configuración QA actualizada ({len(existing_bu)} sedes ya sembradas).")
            return

        # 1. Crear 3 sedes georreferenciadas
        branch_specs = [
            {
                "name": "Sede Principal — Barranquilla",
                "document_id": "901456789-1",
                "phone": "3103690094",
                "email": "barranquilla@demoqa.360partes.cloud",
                "address": "Cra 43 # 72-120, Norte Centro Histórico",
                "city": "Barranquilla",
                "department": "Atlántico",
                "lat": 10.9878,
                "lng": -74.7889,
                "settings": {},
            },
            {
                "name": "Sede Norte — Medellín",
                "document_id": "901456789-2",
                "phone": "3104559900",
                "email": "medellin@demoqa.360partes.cloud",
                "address": "Av. El Poblado # 18-45",
                "city": "Medellín",
                "department": "Antioquia",
                "lat": 6.2442,
                "lng": -75.5812,
                "settings": {
                    "receipt": {
                        "header_text": "Sucursal Medellín · Atención Express",
                        "footer_text": "Gracias por comprar en Sede Medellín",
                        "header_color": "#047857",
                        "template_style": "compact",
                    },
                    "default_price_list_id": "wholesale",
                },
            },
            {
                "name": "Bodega Centro — Bogotá",
                "document_id": "901456789-3",
                "phone": "3112208844",
                "email": "bogota@demoqa.360partes.cloud",
                "address": "Calle 63 # 24-30, Siete de Agosto",
                "city": "Bogotá D.C.",
                "department": "Cundinamarca",
                "lat": 4.7110,
                "lng": -74.0721,
                "settings": {},
            },
        ]

        businesses: list[Business] = []
        for bs in branch_specs:
            biz = Business(
                name=bs["name"],
                document_id=bs["document_id"],
                phone=bs["phone"],
                email=bs["email"],
                address=bs["address"],
                city=bs["city"],
                department=bs["department"],
                country="Colombia",
                country_iso2="CO",
                currency="COP",
                latitude=bs["lat"],
                longitude=bs["lng"],
                formatted_address=f"{bs['address']}, {bs['city']}, Colombia",
                coverage_radius_km=25.0,
                opening_hours={"weekdays": "08:00 - 18:30", "saturday": "08:00 - 15:00", "sunday": "Cerrado"},
                settings=bs["settings"],
                is_active=True,
            )
            db.add(biz)
            await db.flush()
            db.add(BusinessUser(business_id=biz.id, user_id=user.id, role=BusinessRole.OWNER))
            businesses.append(biz)

        category_names = ["Frenos", "Transmisión", "Lubricantes", "Eléctricos", "Filtros", "Herramientas"]
        brand_names = ["BremMax", "Andina Pro", "LubriPlus", "VoltPower", "AeroFlow", "ForjaMax"]

        catalog_items = [
            ("Kit de Arrastre Reforzado 428H", "TRA-101", 0, 1, 52000, 89000, 38),
            ("Cadena Dorada O-Ring 520", "TRA-102", 1, 1, 78000, 135000, 19),
            ("Pastillas de Freno Cerámicas Delanteras", "FRE-201", 0, 0, 24000, 46000, 44),
            ("Disco de Freno Ventilado 260mm", "FRE-202", 0, 0, 68000, 118000, 12),
            ("Líquido de Frenos DOT4 500ml", "FRE-203", 0, 2, 11500, 22000, 56),
            ("Aceite Sintético 10W-40 1L", "LUB-301", 2, 2, 22000, 38500, 85),
            ("Aceite Semi-Sintético 20W-50 1L", "LUB-302", 2, 2, 16500, 29000, 64),
            ("Grasa de Litio Alta Temperatura", "LUB-303", 2, 2, 14000, 26000, 4),  # Stock bajo
            ("Batería Gel 12V 7Ah Sellada", "ELE-401", 3, 3, 76000, 132000, 15),
            ("Juego de Bombillos LED H4 6000K", "ELE-402", 3, 3, 34000, 64000, 29),
            ("Regulador Rectificador 12V Universal", "ELE-403", 3, 3, 28000, 54000, 3),  # Stock bajo
            ("Bujía Iridium CR8EIX", "ELE-404", 3, 3, 21000, 39000, 42),
            ("Filtro de Aire Alto Flujo", "FIL-501", 4, 4, 15000, 29000, 31),
            ("Filtro de Aceite Cartucho Pro", "FIL-502", 4, 4, 9500, 19500, 0),  # Agotado
            ("Filtro de Gasolina Magnético", "FIL-503", 4, 4, 7000, 14500, 50),
            ("Taladro Percutor 750W Industrial", "HER-601", 5, 5, 135000, 215000, 9),
            ("Juego de Copas y Ratchet 46 Piezas", "HER-602", 5, 5, 62000, 108000, 16),
            ("Llave Dinamométrica 1/2 Pulgada", "HER-603", 5, 5, 95000, 168000, 6),
        ]

        customer_specs = [
            ("Taller Motos El Rayo SAS", "900812345", "elrayo@demoqa.co", "3001112233", "Barranquilla", "taller_vip", 850),
            ("Carlos Mendoza", "72198451", "carlos.mendoza@demoqa.co", "3102223344", "Barranquilla", "default", 320),
            ("Distribuidora Costa Norte", "901223344", "compras@costanorte.co", "3153334455", "Santa Marta", "wholesale", 1420),
            ("Serviteca Los Andes", "900554433", "gerencia@losandes.co", "3204445566", "Medellín", "taller_vip", 690),
            ("Laura Gómez", "1045678912", "laura.gomez@demoqa.co", "3015556677", "Cartagena", "default", 180),
            ("Repuestos Express del Sur", "901778899", "pedidos@expresssur.co", "3126667788", "Bogotá", "wholesale", 950),
            ("Andrés Villalba", "79456123", "andres.v@demoqa.co", "3147778899", "Barranquilla", "default", 110),
            ("Mecánica Integral Turbo", "900334455", "turbo@demoqa.co", "3188889900", "Cali", "taller_vip", 540),
            ("Diana Patricia Ruiz", "1140889922", "diana.ruiz@demoqa.co", "3009990011", "Barranquilla", "default", 240),
            ("Ferretería La 72", "901665544", "ferrela72@demoqa.co", "3161234567", "Barranquilla", "wholesale", 1100),
            ("Jorge Eliécer Castro", "8547123", "jorge.castro@demoqa.co", "3112345678", "Soledad", "default", 95),
            ("Flota Mensajería Rápida SAS", "901990011", "flota@rapida.co", "3193456789", "Medellín", "taller_vip", 1680),
        ]

        supplier_specs = [
            ("Importadora Andina de Partes SAS", "900100200-1", "ventas@andina.co", "3005006001", "Bogotá"),
            ("Lubricantes del Caribe LTDA", "890200300-4", "pedidos@lubricaribe.co", "3106007002", "Barranquilla"),
            ("BremMax Colombia Distribuciones", "901300400-8", "comercial@bremmax.co", "3157008003", "Medellín"),
            ("VoltPower Energía & Baterías", "900400500-2", "b2b@voltpower.co", "3208009004", "Cali"),
            ("ForjaMax Herramientas Industriales", "901500600-9", "soporte@forjamax.co", "3129001005", "Bogotá"),
        ]

        payment_methods = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "NEQUI"]
        expense_categories = ["ARRIENDO", "NOMINA", "SERVICIOS", "PROVEEDORES", "MANTENIMIENTO"]

        total_sales_created = 0
        for b_idx, biz in enumerate(businesses):
            cats: list[Category] = []
            for cname in category_names:
                c = Category(business_id=biz.id, name=cname, description=f"Línea de {cname}")
                db.add(c)
                cats.append(c)

            brands: list[Brand] = []
            for bname in brand_names:
                br = Brand(business_id=biz.id, name=bname)
                db.add(br)
                brands.append(br)
            await db.flush()

            prods: list[Product] = []
            for name, sku, c_i, br_i, cost, price, stock in catalog_items:
                adj_stock = max(0, stock + rng.randint(-5, 12)) if stock > 0 else (0 if b_idx == 0 else rng.randint(4, 15))
                p = Product(
                    business_id=biz.id,
                    category_id=cats[c_i].id,
                    brand_id=brands[br_i].id,
                    name=name,
                    sku=f"{sku}-S{b_idx+1}",
                    barcode=f"770{b_idx+1}{rng.randint(10000000, 99999999)}",
                    cost_price=cost,
                    selling_price=price,
                    current_stock=adj_stock,
                    min_stock=6,
                    unit_measure="UN",
                    oem=f"OEM-{sku}",
                    part_model="Universal / AKT / Pulsar / FZ",
                    is_active=True,
                )
                db.add(p)
                prods.append(p)

            custs: list[Customer] = []
            for cname, doc_id, email, phone, city, pl_id, pts in customer_specs:
                cu = Customer(
                    business_id=biz.id,
                    name=cname,
                    document_type="NIT" if len(doc_id) == 9 and doc_id.startswith("9") else "CC",
                    document_id=doc_id,
                    email=email,
                    phone=phone,
                    whatsapp=f"57{phone}",
                    city=city,
                    country_iso2="CO",
                    price_list_id=pl_id,
                    loyalty_points=pts if b_idx == 0 else rng.randint(50, 450),
                    is_active=True,
                )
                db.add(cu)
                custs.append(cu)

            sups: list[Supplier] = []
            for sname, sdoc, semail, sphone, scity in supplier_specs:
                sp = Supplier(
                    business_id=biz.id,
                    company_name=sname,
                    document_type="NIT",
                    document_id=sdoc,
                    email=semail,
                    phone=sphone,
                    city=scity,
                    country_iso2="CO",
                    is_active=True,
                )
                db.add(sp)
                sups.append(sp)
            await db.flush()

            # Ventas históricas en los últimos 180 días (más volumen en la sede principal)
            num_sales = 120 if b_idx == 0 else 45
            for s_idx in range(num_sales):
                # Distribuir entre hoy (0 días) y hace 179 días, con mayor densidad en los últimos 30 días
                if s_idx < int(num_sales * 0.2):
                    days_ago = rng.randint(0, 6)
                elif s_idx < int(num_sales * 0.5):
                    days_ago = rng.randint(7, 30)
                elif s_idx < int(num_sales * 0.78):
                    days_ago = rng.randint(31, 90)
                else:
                    days_ago = rng.randint(91, 179)

                sale_dt = now_naive - timedelta(
                    days=days_ago,
                    hours=rng.randint(0, 9),
                    minutes=rng.randint(0, 59),
                )
                picked_prods = rng.sample(prods, k=rng.randint(1, 3))
                subtotal = 0.0
                detail_rows = []
                for pr in picked_prods:
                    qty = rng.randint(1, 4)
                    uprice = float(pr.selling_price)
                    ltotal = round(qty * uprice, 2)
                    subtotal += ltotal
                    detail_rows.append((pr.id, qty, uprice, ltotal))

                disc = round(subtotal * rng.choice([0, 0, 0, 0.05, 0.1, 0.12]), 0)
                total = max(0.0, round(subtotal - disc, 2))
                cust = rng.choice(custs) if rng.random() > 0.15 else None
                pm = rng.choices(payment_methods, weights=[42, 28, 16, 14])[0]

                sale = Sale(
                    business_id=biz.id,
                    user_id=user.id,
                    customer_id=cust.id if cust else None,
                    sale_date=sale_dt.strftime("%Y-%m-%d"),
                    subtotal=subtotal,
                    discount=disc,
                    tax=0.0,
                    total=total,
                    payment_method=pm,
                    payment_status="PAID",
                    invoice_number=f"QA{b_idx+1}-{1000 + s_idx}",
                    notes="Venta histórica QA" if s_idx % 5 == 0 else None,
                    created_at=sale_dt,
                    updated_at=sale_dt,
                )
                db.add(sale)
                await db.flush()
                for pid, qty, uprice, ltotal in detail_rows:
                    db.add(
                        SaleDetail(
                            sale_id=sale.id,
                            product_id=pid,
                            quantity=qty,
                            unit_price=uprice,
                            discount=0.0,
                            total=ltotal,
                            created_at=sale_dt,
                            updated_at=sale_dt,
                        )
                    )
                total_sales_created += 1

            # Gastos históricos en los últimos 180 días
            num_expenses = 36 if b_idx == 0 else 16
            for e_idx in range(num_expenses):
                days_ago = rng.randint(0, 175)
                exp_dt = now_naive - timedelta(days=days_ago)
                cat_e = expense_categories[e_idx % len(expense_categories)]
                base_amt = {
                    "ARRIENDO": 1850000,
                    "NOMINA": 2400000,
                    "SERVICIOS": 340000,
                    "PROVEEDORES": 950000,
                    "MANTENIMIENTO": 280000,
                }[cat_e]
                amt = round(base_amt * rng.uniform(0.75, 1.25), -3)
                db.add(
                    Expense(
                        business_id=biz.id,
                        user_id=user.id,
                        supplier_id=rng.choice(sups).id if cat_e == "PROVEEDORES" else None,
                        category=cat_e,
                        description=f"Pago {cat_e.lower()} — periodo {exp_dt.strftime('%Y-%m')}",
                        amount=amt,
                        expense_date=exp_dt.date(),
                        payment_method=rng.choice(["EFECTIVO", "TRANSFERENCIA"]),
                        created_at=exp_dt,
                        updated_at=exp_dt,
                    )
                )

            # Solo en Sede Principal sembramos Deudas, Cotizaciones Kanban, Cupones, Combos y Reportes BI guardados
            if b_idx == 0:
                debt_entries = [
                    ("RECEIVABLE", "Factura crédito flota mensual", custs[0].name, 680000, 200000, 10),
                    ("RECEIVABLE", "Pedido repuestos transmisión", custs[2].name, 1250000, 0, 5),
                    ("RECEIVABLE", "Saldo orden de taller #OT-0002", custs[3].name, 420000, 120000, -2),
                    ("RECEIVABLE", "Compra mayorista frenos", custs[5].name, 890000, 0, 18),
                    ("RECEIVABLE", "Crédito lubricantes", custs[9].name, 540000, 240000, 7),
                    ("PAYABLE", "Reposición inventario BremMax", sups[2].company_name, 3200000, 1200000, 12),
                    ("PAYABLE", "Lote baterías gel VoltPower", sups[3].company_name, 2450000, 0, 20),
                    ("PAYABLE", "Pedido aceites Lubricaribe", sups[1].company_name, 1780000, 780000, 4),
                ]
                for dtype, concept, cname, tot, paid, due_offset in debt_entries:
                    bal = tot - paid
                    db.add(
                        Debt(
                            business_id=biz.id,
                            debt_type=dtype,
                            concept=concept,
                            contact_name=cname,
                            total_amount=tot,
                            paid_amount=paid,
                            balance=bal,
                            due_date=date.today() + timedelta(days=due_offset),
                            status="PARTIAL" if paid > 0 else "PENDING",
                        )
                    )

                doc_specs = [
                    ("QUOTE", "COT-0001", "DRAFT", custs[0], [prods[0], prods[5]]),
                    ("QUOTE", "COT-0002", "APPROVED", custs[2], [prods[2], prods[3], prods[4]]),
                    ("QUOTE", "COT-0003", "IN_PROGRESS", custs[5], [prods[8], prods[9]]),
                    ("WORK_ORDER", "OT-0001", "IN_PROGRESS", custs[1], [prods[0], prods[2]]),
                    ("WORK_ORDER", "OT-0002", "READY", custs[3], [prods[5], prods[12]]),
                    ("WORK_ORDER", "OT-0003", "DELIVERED", custs[7], [prods[1], prods[11]]),
                    ("DELIVERY_NOTE", "REM-0001", "READY", custs[9], [prods[15], prods[16]]),
                    ("DELIVERY_NOTE", "REM-0002", "DELIVERED", custs[11], [prods[5], prods[6]]),
                    ("WARRANTY", "GAR-0001", "APPROVED", custs[4], [prods[8]]),
                    ("WARRANTY", "GAR-0002", "READY", custs[6], [prods[15]]),
                ]
                for dtype, dnum, st, cu, plist in doc_specs:
                    d_items = [
                        {
                            "product_id": str(pr.id),
                            "name": pr.name,
                            "sku": pr.sku,
                            "quantity": 2.0,
                            "unit_price": float(pr.selling_price),
                            "total": round(2.0 * float(pr.selling_price), 2),
                        }
                        for pr in plist
                    ]
                    sub = sum(i["total"] for i in d_items)
                    db.add(
                        CommercialDocument(
                            business_id=biz.id,
                            owner_id=user.id,
                            created_by_user_id=user.id,
                            customer_id=cu.id,
                            doc_type=dtype,
                            doc_number=dnum,
                            status=st,
                            customer_name=cu.name,
                            customer_phone=cu.phone,
                            customer_document=cu.document_id,
                            items=d_items,
                            subtotal=sub,
                            discount=0.0,
                            tax=0.0,
                            total=sub,
                            valid_until=date.today() + timedelta(days=15),
                            warranty_days=90 if dtype == "WARRANTY" else None,
                            notes=f"Documento QA {dnum} en etapa {st}",
                            terms_and_conditions="Validez de 15 días. Precios sujetos a disponibilidad.",
                        )
                    )

                for code, desc, dtype, dval, min_amt in [
                    ("PROMO10", "10% de descuento general", "PERCENT", 10, 50000),
                    ("VIP15", "15% para talleres aliados", "PERCENT", 15, 150000),
                    ("AHORRO25K", "$25.000 de bono en compras > $200.000", "FIXED", 25000, 200000),
                    ("BIENVENIDO", "5% sin monto mínimo", "PERCENT", 5, 0),
                ]:
                    db.add(
                        Coupon(
                            business_id=biz.id,
                            owner_id=user.id,
                            code=code,
                            description=desc,
                            discount_type=dtype,
                            discount_value=dval,
                            min_purchase_amount=min_amt,
                            expires_at=now_utc + timedelta(days=180),
                            is_active=True,
                        )
                    )

                for bname, bsku, bprice, bprods in [
                    ("Kit Mantenimiento Preventivo Moto", "KIT-MANT-01", 112000, [prods[5], prods[11], prods[12]]),
                    ("Combo Frenos Seguridad Total", "KIT-FREN-02", 165000, [prods[2], prods[3], prods[4]]),
                    ("Pack Taller Eléctrico", "KIT-ELEC-03", 179000, [prods[8], prods[9]]),
                ]:
                    db.add(
                        ProductBundle(
                            business_id=biz.id,
                            owner_id=user.id,
                            name=bname,
                            sku=bsku,
                            bundle_price=bprice,
                            items=[{"product_id": str(pr.id), "product_name": pr.name, "quantity": 1} for pr in bprods],
                            is_active=True,
                        )
                    )

                for rname, src, grp, met, ctype, drng in [
                    ("Ventas por Categoría (Últimos 90 días)", "sales", "category", "sum_total", "bar", "90d"),
                    ("Evolución Mensual de Ventas (Año)", "sales", "month", "sum_total", "line", "year"),
                    ("Distribución por Método de Pago (30d)", "sales", "payment_method", "sum_total", "pie", "30d"),
                    ("Stock Valorizado por Marca", "products", "brand", "sum_total", "bar", "all"),
                ]:
                    db.add(
                        SavedBiReport(
                            business_id=biz.id,
                            owner_id=user.id,
                            name=rname,
                            data_source=src,
                            group_by=grp,
                            metric=met,
                            chart_type=ctype,
                            date_range=drng,
                        )
                    )

        await db.commit()
        print(
            f"[OK] Semilla QA completa: 3 sedes, {len(catalog_items)*3} productos, "
            f"{total_sales_created} ventas en 6 meses, gastos, deudas, cotizaciones, cupones, combos y reportes BI."
        )


if __name__ == "__main__":
    asyncio.run(seed_qa_owner())
