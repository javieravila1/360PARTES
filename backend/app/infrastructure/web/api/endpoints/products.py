from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional
import uuid

from app.core.database import get_db
from app.core.permissions import get_effective_tenant_config, is_user_employee
from app.infrastructure.web.api.deps import get_current_business_id, get_current_user, require_access
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.business_user import BusinessUser
from app.infrastructure.database.models.user import User
from app.infrastructure.database.models.inventory import ProductBatch, InventoryMovement
from app.application.dtos.product import (
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    BulkProductRow,
    BulkProductImportRequest,
)

router = APIRouter()


def _sync_product_batches(product: Product, db: AsyncSession, edited_fields: set[str] | None = None) -> bool:
    """Garantiza que los lotes del producto sean consistentes con current_stock."""
    prod_stock = float(product.current_stock or 0)
    prod_cost = float(product.cost_price or 0)
    prod_price = float(product.selling_price or 0)
    batches = list(product.batches or [])
    changed = False

    if prod_stock <= 0:
        for b in batches:
            if float(b.current_stock or 0) != 0:
                b.current_stock = 0
                changed = True
        return changed

    if not batches:
        db.add(ProductBatch(
            business_id=product.business_id,
            product_id=product.id,
            current_stock=prod_stock,
            cost_price=prod_cost,
            selling_price=prod_price,
        ))
        return True

    positive_batches = [b for b in batches if float(b.current_stock or 0) > 0]

    # Si el producto tiene stock > 0 pero todos sus lotes están en 0, reactivar el último lote
    if not positive_batches:
        target = batches[-1]
        target.current_stock = prod_stock
        target.cost_price = prod_cost
        target.selling_price = prod_price
        return True

    # Si solo hay un lote activo, sincronizar su stock y precios con el producto
    if len(positive_batches) == 1:
        only_batch = positive_batches[0]
        if float(only_batch.current_stock or 0) != prod_stock:
            only_batch.current_stock = prod_stock
            changed = True
        if len(batches) == 1 or (edited_fields and "cost_price" in edited_fields):
            if float(only_batch.cost_price or 0) != prod_cost:
                only_batch.cost_price = prod_cost
                changed = True
        if len(batches) == 1 or (edited_fields and "selling_price" in edited_fields):
            if float(only_batch.selling_price or 0) != prod_price:
                only_batch.selling_price = prod_price
                changed = True
        return changed

    # Si hay varios lotes activos pero la suma no coincide con el stock general del producto, ajustar diferencia
    total_batch_stock = sum(float(b.current_stock or 0) for b in positive_batches)
    if total_batch_stock < prod_stock:
        diff = prod_stock - total_batch_stock
        matching = next(
            (b for b in positive_batches if float(b.cost_price or 0) == prod_cost and float(b.selling_price or 0) == prod_price),
            positive_batches[-1],
        )
        matching.current_stock = float(matching.current_stock or 0) + diff
        changed = True
    elif total_batch_stock > prod_stock:
        excess = total_batch_stock - prod_stock
        for b in positive_batches:
            if excess <= 0:
                break
            b_stock = float(b.current_stock or 0)
            deduct = min(b_stock, excess)
            b.current_stock = b_stock - deduct
            excess -= deduct
        changed = True

    return changed

@router.post("/", response_model=ProductResponse)
async def create_product(
    product_in: ProductCreate,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("inventory", "products", "create")),
    db: AsyncSession = Depends(get_db)
):
    data = product_in.model_dump(exclude={"extra_business_ids"})
    db_product = Product(**data, business_id=business_id)
    db.add(db_product)
    await db.flush()
    
    # Create initial batch
    initial_batch = ProductBatch(
        business_id=business_id,
        product=db_product,
        current_stock=data.get("current_stock", 0),
        cost_price=data.get("cost_price", 0),
        selling_price=data.get("selling_price", 0)
    )
    db.add(initial_batch)

    if data.get("current_stock", 0) > 0:
        movement = InventoryMovement(
            business_id=business_id,
            product=db_product,
            user_id=current_user.id,
            movement_type="ENTRADA_COMPRA",
            quantity=data.get("current_stock", 0),
            previous_stock=0,
            new_stock=data.get("current_stock", 0),
            reference_id="STOCK_INICIAL"
        )
        db.add(movement)

    # Copiar el producto a otros negocios del usuario
    extra_ids = {b for b in product_in.extra_business_ids if b != business_id}
    if extra_ids:
        stmt = select(BusinessUser.business_id).where(
            BusinessUser.user_id == current_user.id,
            BusinessUser.business_id.in_(extra_ids)
        )
        allowed = set((await db.execute(stmt)).scalars().all())
        if allowed != extra_ids:
            raise HTTPException(status_code=403, detail="No tienes acceso a uno de los negocios seleccionados")

        src_brand = await db.get(Brand, data["brand_id"]) if data.get("brand_id") else None
        src_category = await db.get(Category, data["category_id"]) if data.get("category_id") else None

        for target_id in extra_ids:
            copy_data = dict(data)
            copy_data["brand_id"] = None
            copy_data["category_id"] = None
            if src_brand:
                res = await db.execute(select(Brand).where(Brand.business_id == target_id, Brand.name == src_brand.name))
                brand = res.scalars().first()
                if not brand:
                    brand = Brand(business_id=target_id, name=src_brand.name, description=src_brand.description, logo=src_brand.logo)
                    db.add(brand)
                    await db.flush()
                copy_data["brand_id"] = brand.id
            if src_category:
                res = await db.execute(select(Category).where(Category.business_id == target_id, Category.name == src_category.name))
                category = res.scalars().first()
                if not category:
                    category = Category(business_id=target_id, name=src_category.name, description=src_category.description)
                    db.add(category)
                    await db.flush()
                copy_data["category_id"] = category.id
            new_prod = Product(**copy_data, business_id=target_id)
            db.add(new_prod)
            db.add(ProductBatch(
                business_id=target_id,
                product=new_prod,
                current_stock=copy_data.get("current_stock", 0),
                cost_price=copy_data.get("cost_price", 0),
                selling_price=copy_data.get("selling_price", 0)
            ))
            if copy_data.get("current_stock", 0) > 0:
                db.add(InventoryMovement(
                    business_id=target_id,
                    product=new_prod,
                    user_id=current_user.id,
                    movement_type="ENTRADA_COMPRA",
                    quantity=copy_data.get("current_stock", 0),
                    previous_stock=0,
                    new_stock=copy_data.get("current_stock", 0),
                    reference_id="STOCK_INICIAL"
                ))

    await db.commit()
    
    stmt = select(Product).options(selectinload(Product.batches)).where(Product.id == db_product.id)
    result = await db.execute(stmt)
    return result.scalar_one()

async def _should_hide_costs_for_user(db: AsyncSession, user: User, business_id: uuid.UUID) -> bool:
    if not await is_user_employee(db, user, business_id=business_id):
        return False
    cfg = await get_effective_tenant_config(db, user, business_id=business_id)
    rules = cfg.get("employee_rules") or {}
    return bool(rules.get("hide_costs_and_margins", False))


def _mask_product_costs(product: Product) -> dict:
    data = ProductResponse.model_validate(product).model_dump()
    data["cost_price"] = 0
    for b in data.get("batches") or []:
        b["cost_price"] = 0
    return data


@router.get("/", response_model=List[ProductResponse])
async def read_products(
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("inventory", "products", "view")),
    skip: int = 0,
    limit: Optional[int] = None,
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Product)
        .options(selectinload(Product.batches))
        .where(Product.business_id == business_id)
        .order_by(func.lower(Product.name).asc())
    )
    if skip > 0:
        stmt = stmt.offset(skip)
    if limit is not None:
        stmt = stmt.limit(limit)
    result = await db.execute(stmt)
    products = result.scalars().all()

    dirty = False
    for p in products:
        if _sync_product_batches(p, db):
            dirty = True
    if dirty:
        await db.commit()
        result = await db.execute(stmt)
        products = result.scalars().all()

    if await _should_hide_costs_for_user(db, current_user, business_id):
        return [_mask_product_costs(p) for p in products]

    return products

@router.get("/{product_id}", response_model=ProductResponse)
async def read_product(
    product_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Product).options(selectinload(Product.batches)).where(Product.id == product_id, Product.business_id == business_id)
    result = await db.execute(stmt)
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if _sync_product_batches(product, db):
        await db.commit()
        result = await db.execute(stmt)
        product = result.scalar_one()

    if await _should_hide_costs_for_user(db, current_user, business_id):
        return _mask_product_costs(product)
        
    return product

@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: uuid.UUID,
    product_in: ProductUpdate,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("inventory", "products", "edit")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Product).options(selectinload(Product.batches)).where(Product.id == product_id, Product.business_id == business_id)
    result = await db.execute(stmt)
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    update_data = product_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(product, key, value)

    _sync_product_batches(product, db, edited_fields=set(update_data.keys()))
        
    await db.commit()
    
    stmt = select(Product).options(selectinload(Product.batches)).where(Product.id == product_id, Product.business_id == business_id)
    result = await db.execute(stmt)
    return result.scalar_one()

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("inventory", "products", "delete")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Product).where(Product.id == product_id, Product.business_id == business_id)
    result = await db.execute(stmt)
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    await db.delete(product)
    await db.commit()

from pydantic import BaseModel
from typing import Optional

class StockIncrement(BaseModel):
    quantity: float
    cost_price: Optional[float] = None
    selling_price: Optional[float] = None

@router.patch("/{product_id}/stock", response_model=ProductResponse)
async def increment_stock(
    product_id: uuid.UUID,
    data: StockIncrement,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("inventory", "products", "adjust_stock")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Product).options(selectinload(Product.batches)).where(Product.id == product_id, Product.business_id == business_id)
    result = await db.execute(stmt)
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    previous_stock = product.current_stock
    
    # Cast to float or Decimal if necessary, assuming it behaves correctly
    product.current_stock = float(previous_stock) + data.quantity
    
    # Handle batches
    cost = data.cost_price if data.cost_price is not None else product.cost_price
    price = data.selling_price if data.selling_price is not None else product.selling_price
    
    # Check if a batch with same cost and price exists
    existing_batch = next((b for b in product.batches if float(b.cost_price) == cost and float(b.selling_price) == price), None)
    if existing_batch:
        existing_batch.current_stock = float(existing_batch.current_stock) + data.quantity
    else:
        new_batch = ProductBatch(
            business_id=business_id,
            product_id=product.id,
            current_stock=data.quantity,
            cost_price=cost,
            selling_price=price
        )
        db.add(new_batch)
    
    if product.track_inventory:
        movement = InventoryMovement(
            business_id=business_id,
            product_id=product.id,
            user_id=current_user.id,
            movement_type="ENTRADA_COMPRA",
            quantity=data.quantity,
            previous_stock=previous_stock,
            new_stock=product.current_stock,
            reference_id="AGREGADO_DIRECTO"
        )
        db.add(movement)

    await db.commit()
    
    stmt = select(Product).options(selectinload(Product.batches)).where(Product.id == product_id, Product.business_id == business_id)
    result = await db.execute(stmt)
    return result.scalar_one()

@router.get("/{product_id}/history", response_model=List[dict])
async def get_product_history(
    product_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(InventoryMovement).where(
        InventoryMovement.product_id == product_id,
        InventoryMovement.business_id == business_id
    ).order_by(InventoryMovement.created_at.desc())
    
    result = await db.execute(stmt)
    movements = result.scalars().all()
    
    return [
        {
            "id": str(m.id),
            "movement_type": m.movement_type,
            "quantity": float(m.quantity),
            "previous_stock": float(m.previous_stock),
            "new_stock": float(m.new_stock),
            "reason": m.reason,
            "reference_id": m.reference_id,
            "created_at": m.created_at
        } for m in movements
    ]





@router.post("/bulk-import")
async def bulk_import_products(
    payload: BulkProductImportRequest,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("inventory", "products", "create")),
    db: AsyncSession = Depends(get_db),
):
    """
    Importación masiva de catálogo desde Excel (Onboarding Express en minutos).
    Auto-crea categorías y marcas faltantes, crea lotes iniciales y evita duplicados por SKU.
    """
    if not payload.rows:
        raise HTTPException(status_code=400, detail="El archivo no contiene filas para importar.")
    if len(payload.rows) > 2000:
        raise HTTPException(status_code=400, detail="Máximo 2.000 productos por importación.")

    # Cargar catálogos actuales de la sede
    cats = (await db.execute(select(Category).where(Category.business_id == business_id))).scalars().all()
    cat_map = {c.name.strip().lower(): c for c in cats if c.name}

    brands = (await db.execute(select(Brand).where(Brand.business_id == business_id))).scalars().all()
    brand_map = {b.name.strip().lower(): b for b in brands if b.name}

    existing_products = (
        await db.execute(
            select(Product).options(selectinload(Product.batches)).where(Product.business_id == business_id)
        )
    ).scalars().all()
    sku_map = {p.sku.strip().lower(): p for p in existing_products if p.sku}

    created = 0
    updated = 0
    skipped = 0
    errors: List[str] = []

    for idx, row in enumerate(payload.rows, start=1):
        name = (row.name or "").strip()
        if not name:
            skipped += 1
            errors.append(f"Fila {idx}: nombre vacío, omitida.")
            continue

        cat_id = None
        if row.category_name and row.category_name.strip():
            cname = row.category_name.strip()
            ckey = cname.lower()
            cat = cat_map.get(ckey)
            if not cat:
                cat = Category(business_id=business_id, name=cname)
                db.add(cat)
                await db.flush()
                cat_map[ckey] = cat
            cat_id = cat.id

        brand_id = None
        if row.brand_name and row.brand_name.strip():
            bname = row.brand_name.strip()
            bkey = bname.lower()
            brand = brand_map.get(bkey)
            if not brand:
                brand = Brand(business_id=business_id, name=bname)
                db.add(brand)
                await db.flush()
                brand_map[bkey] = brand
            brand_id = brand.id

        sku_clean = (row.sku or "").strip() or None
        existing = sku_map.get(sku_clean.lower()) if sku_clean else None

        if existing:
            if not payload.update_existing_by_sku:
                skipped += 1
                continue
            existing.name = name
            if row.description is not None:
                existing.description = row.description.strip() or None
            if row.barcode is not None:
                existing.barcode = row.barcode.strip() or None
            if cat_id is not None:
                existing.category_id = cat_id
            if brand_id is not None:
                existing.brand_id = brand_id
            if row.cost_price >= 0:
                existing.cost_price = row.cost_price
            if row.selling_price >= 0:
                existing.selling_price = row.selling_price
            if row.min_stock >= 0:
                existing.min_stock = row.min_stock
            if row.location is not None:
                existing.location = row.location.strip() or None
            if row.current_stock > 0:
                existing.current_stock = float(existing.current_stock or 0) + float(row.current_stock)
                db.add(
                    ProductBatch(
                        business_id=business_id,
                        product_id=existing.id,
                        current_stock=row.current_stock,
                        cost_price=row.cost_price,
                        selling_price=row.selling_price,
                    )
                )
            updated += 1
        else:
            prod = Product(
                business_id=business_id,
                sku=sku_clean,
                barcode=(row.barcode or "").strip() or None,
                name=name,
                description=(row.description or "").strip() or None,
                category_id=cat_id,
                brand_id=brand_id,
                cost_price=max(0.0, float(row.cost_price or 0)),
                selling_price=max(0.0, float(row.selling_price or 0)),
                current_stock=max(0.0, float(row.current_stock or 0)),
                min_stock=max(0.0, float(row.min_stock or 5)),
                location=(row.location or "").strip() or None,
            )
            db.add(prod)
            await db.flush()
            if sku_clean:
                sku_map[sku_clean.lower()] = prod
            if prod.current_stock > 0:
                db.add(
                    ProductBatch(
                        business_id=business_id,
                        product_id=prod.id,
                        current_stock=prod.current_stock,
                        cost_price=prod.cost_price,
                        selling_price=prod.selling_price,
                    )
                )
                db.add(
                    InventoryMovement(
                        business_id=business_id,
                        product_id=prod.id,
                        user_id=current_user.id,
                        movement_type="ENTRADA_EXCEL",
                        quantity=prod.current_stock,
                        previous_stock=0,
                        new_stock=prod.current_stock,
                        reason="Carga inicial por importación masiva Excel",
                    )
                )
            created += 1

    await db.commit()
    return {
        "status": "ok",
        "created": created,
        "updated": updated,
        "skipped": skipped,
        "errors": errors[:25],
    }
