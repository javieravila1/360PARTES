from typing import Optional
import uuid
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.geo import Country, GeoCity
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.services.geo_seed import ensure_geo_seeded, haversine_km
from app.infrastructure.web.api.deps import get_current_user, require_access, require_superadmin

router = APIRouter()


class CountryPayload(BaseModel):
    iso2: str = Field(..., min_length=2, max_length=2)
    iso3: str = Field(..., min_length=3, max_length=3)
    name: str
    phone_code: str = "+57"
    default_currency: str = "COP"
    currency_symbol: str = "$"
    default_locale: str = "es-CO"
    default_timezone: str = "America/Bogota"
    default_tax_name: str = "IVA"
    default_tax_rate: float = 19.0
    fiscal_authority: str = "NONE"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: bool = True


class CityPayload(BaseModel):
    country_iso2: str = "CO"
    region_code: Optional[str] = None
    region_name: Optional[str] = None
    code: str
    factus_id: Optional[int] = None
    name: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None


@router.get("/countries")
async def list_countries(
    include_inactive: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    await ensure_geo_seeded(db)
    stmt = select(Country).order_by(Country.name.asc())
    if not include_inactive:
        stmt = stmt.where(Country.is_active == True)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        {
            "id": str(c.id),
            "iso2": c.iso2,
            "iso3": c.iso3,
            "name": c.name,
            "phone_code": c.phone_code,
            "default_currency": c.default_currency,
            "currency_symbol": c.currency_symbol,
            "default_locale": c.default_locale,
            "default_timezone": c.default_timezone,
            "default_tax_name": c.default_tax_name,
            "default_tax_rate": float(c.default_tax_rate or 0),
            "fiscal_authority": c.fiscal_authority,
            "latitude": float(c.latitude) if c.latitude is not None else None,
            "longitude": float(c.longitude) if c.longitude is not None else None,
            "is_active": c.is_active,
        }
        for c in rows
    ]


@router.post("/countries", status_code=status.HTTP_201_CREATED)
async def upsert_country(
    payload: CountryPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    iso2 = payload.iso2.upper()
    existing = (await db.execute(select(Country).where(Country.iso2 == iso2))).scalar_one_or_none()
    if existing:
        for k, v in payload.model_dump().items():
            setattr(existing, k, v.upper() if k in ("iso2", "iso3", "default_currency", "fiscal_authority") else v)
        obj = existing
    else:
        data = payload.model_dump()
        data["iso2"] = iso2
        data["iso3"] = payload.iso3.upper()
        data["default_currency"] = payload.default_currency.upper()
        data["fiscal_authority"] = payload.fiscal_authority.upper()
        obj = Country(**data)
        db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return {"status": "ok", "iso2": obj.iso2, "name": obj.name}


@router.get("/cities")
async def list_cities(
    country_iso2: str = Query(default="CO"),
    q: Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    await ensure_geo_seeded(db)
    stmt = select(GeoCity).where(
        GeoCity.country_iso2 == country_iso2.upper(),
        GeoCity.is_active == True,
    )
    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        stmt = stmt.where(
            func.lower(GeoCity.name).like(like)
            | func.lower(func.coalesce(GeoCity.region_name, "")).like(like)
            | func.lower(GeoCity.code).like(like)
        )
    stmt = stmt.order_by(GeoCity.name.asc()).limit(100)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        {
            "id": str(r.id),
            "country_iso2": r.country_iso2,
            "region_code": r.region_code,
            "region_name": r.region_name,
            "code": r.code,
            "factus_id": r.factus_id,
            "name": r.name,
            "latitude": float(r.latitude) if r.latitude is not None else None,
            "longitude": float(r.longitude) if r.longitude is not None else None,
        }
        for r in rows
    ]


@router.post("/cities", status_code=status.HTTP_201_CREATED)
async def create_city(
    payload: CityPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    city = GeoCity(
        country_iso2=payload.country_iso2.upper(),
        region_code=payload.region_code,
        region_name=payload.region_name,
        code=payload.code.strip(),
        factus_id=payload.factus_id,
        name=payload.name.strip(),
        latitude=payload.latitude,
        longitude=payload.longitude,
        is_active=True,
    )
    db.add(city)
    await db.commit()
    await db.refresh(city)
    return {"status": "ok", "id": str(city.id), "code": city.code, "name": city.name}


@router.get("/businesses-map")
async def get_businesses_map(
    country_iso2: Optional[str] = Query(default=None),
    current_user: User = Depends(require_access("geo_maps")),
    db: AsyncSession = Depends(get_db),
):
    """Retorna todas las sedes accesibles con su georreferenciación y resumen de stock para render en mapa."""
    if current_user.global_role == UserRoleGlobal.SUPERADMIN:
        stmt = select(Business).where(Business.is_active == True)
    else:
        stmt = (
            select(Business)
            .join(BusinessUser, Business.id == BusinessUser.business_id)
            .where(BusinessUser.user_id == current_user.id, Business.is_active == True)
        )
    if country_iso2:
        stmt = stmt.where(Business.country_iso2 == country_iso2.upper())
    businesses = (await db.execute(stmt.order_by(Business.name.asc()))).scalars().all()

    out = []
    for b in businesses:
        prod_stats = (
            await db.execute(
                select(func.count(Product.id), func.coalesce(func.sum(Product.current_stock), 0))
                .where(Product.business_id == b.id, Product.is_active == True)
            )
        ).first()
        owner_row = (
            await db.execute(
                select(User.id, User.first_name, User.last_name, User.email)
                .join(BusinessUser, User.id == BusinessUser.user_id)
                .where(BusinessUser.business_id == b.id, BusinessUser.role == BusinessRole.OWNER)
            )
        ).first()
        owner_id = str(owner_row[0]) if owner_row else None
        owner_name = f"{owner_row[1]} {owner_row[2]}".strip() if owner_row else "Sin dueño"
        owner_email = owner_row[3] if owner_row else None
        out.append({
            "id": str(b.id),
            "name": b.name,
            "currency": b.currency,
            "document_id": b.document_id,
            "phone": b.phone,
            "address": b.formatted_address or b.address,
            "formatted_address": b.formatted_address or b.address,
            "city": b.city,
            "department": b.department,
            "country": b.country,
            "country_iso2": b.country_iso2 or "CO",
            "city_dane_code": b.city_dane_code,
            "latitude": float(b.latitude) if b.latitude is not None else None,
            "longitude": float(b.longitude) if b.longitude is not None else None,
            "coverage_radius_km": float(b.coverage_radius_km) if b.coverage_radius_km is not None else None,
            "owner_id": owner_id,
            "owner_name": owner_name,
            "owner_email": owner_email,
            "products_count": int(prod_stats[0] or 0) if prod_stats else 0,
            "total_stock": float(prod_stats[1] or 0) if prod_stats else 0.0,
        })
    return out


class BusinessLocationUpdate(BaseModel):
    country_iso2: Optional[str] = None
    city_dane_code: Optional[str] = None
    city: Optional[str] = None
    formatted_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    coverage_radius_km: Optional[float] = None


@router.put("/businesses/{business_id}/location")
async def update_business_location(
    business_id: uuid.UUID,
    payload: BusinessLocationUpdate,
    current_user: User = Depends(require_access("geo_maps")),
    db: AsyncSession = Depends(get_db),
):
    """Permite al SuperAdmin o al dueño actualizar la ubicación GPS y ciudad DANE de cualquier sede."""
    biz = (await db.execute(select(Business).where(Business.id == business_id))).scalar_one_or_none()
    if not biz:
        raise HTTPException(status_code=404, detail="Sede no encontrada.")

    if current_user.global_role != UserRoleGlobal.SUPERADMIN:
        bu = (
            await db.execute(
                select(BusinessUser).where(
                    BusinessUser.business_id == business_id,
                    BusinessUser.user_id == current_user.id,
                    BusinessUser.role == BusinessRole.OWNER,
                )
            )
        ).scalar_one_or_none()
        if not bu:
            raise HTTPException(status_code=403, detail="Solo el SuperAdmin o el dueño puede georreferenciar esta sede.")

    if payload.country_iso2 is not None:
        biz.country_iso2 = payload.country_iso2.upper()
    if payload.city_dane_code is not None:
        biz.city_dane_code = payload.city_dane_code
    if payload.city is not None:
        biz.city = payload.city
    if payload.formatted_address is not None:
        biz.formatted_address = payload.formatted_address
        if payload.formatted_address.strip():
            biz.address = payload.formatted_address
    if payload.latitude is not None:
        biz.latitude = payload.latitude
    if payload.longitude is not None:
        biz.longitude = payload.longitude
    if payload.coverage_radius_km is not None:
        biz.coverage_radius_km = payload.coverage_radius_km

    await db.commit()
    await db.refresh(biz)
    return {
        "id": str(biz.id),
        "name": biz.name,
        "country_iso2": biz.country_iso2,
        "city_dane_code": biz.city_dane_code,
        "city": biz.city,
        "address": biz.formatted_address or biz.address,
        "latitude": float(biz.latitude) if biz.latitude is not None else None,
        "longitude": float(biz.longitude) if biz.longitude is not None else None,
        "coverage_radius_km": float(biz.coverage_radius_km) if biz.coverage_radius_km is not None else None,
    }


@router.get("/nearby-stock")
async def search_nearby_stock(
    q: str = Query(..., min_length=1),
    lat: float = Query(...),
    lng: float = Query(...),
    max_km: float = Query(default=250.0, gt=0),
    current_user: User = Depends(require_access("geo_maps")),
    db: AsyncSession = Depends(get_db),
):
    """Encuentra sedes con stock disponible del producto ordenadas por cercanía geográfica (Haversine)."""
    if current_user.global_role == UserRoleGlobal.SUPERADMIN:
        biz_rows = (await db.execute(select(Business).where(Business.is_active == True))).scalars().all()
    else:
        biz_rows = (
            await db.execute(
                select(Business)
                .join(BusinessUser, Business.id == BusinessUser.business_id)
                .where(BusinessUser.user_id == current_user.id, Business.is_active == True)
            )
        ).scalars().all()

    biz_by_id = {b.id: b for b in biz_rows}
    if not biz_by_id:
        return []

    like = f"%{q.strip().lower()}%"
    prods = (
        await db.execute(
            select(Product).where(
                Product.business_id.in_(list(biz_by_id.keys())),
                Product.is_active == True,
                Product.current_stock > 0,
                func.lower(Product.name).like(like) | func.lower(func.coalesce(Product.sku, "")).like(like),
            )
        )
    ).scalars().all()

    matches = []
    for p in prods:
        b = biz_by_id.get(p.business_id)
        if not b or b.latitude is None or b.longitude is None:
            continue
        dist = round(haversine_km(lat, lng, float(b.latitude), float(b.longitude)), 2)
        if dist <= max_km:
            matches.append({
                "product_id": str(p.id),
                "product_name": p.name,
                "sku": p.sku,
                "selling_price": float(p.selling_price or 0),
                "current_stock": float(p.current_stock or 0),
                "business_id": str(b.id),
                "business_name": b.name,
                "city": b.city,
                "address": b.formatted_address or b.address,
                "latitude": float(b.latitude),
                "longitude": float(b.longitude),
                "distance_km": dist,
            })

    matches.sort(key=lambda item: item["distance_km"])
    return matches[:50]


@router.get("/geocode")
async def geocode_address(
    q: str = Query(..., min_length=3),
    country_iso2: Optional[str] = Query(default=None),
    _user: User = Depends(get_current_user),
):
    """Geocodificación directa vía OpenStreetMap Nominatim (gratuita, sin API Key obligatoria)."""
    params = {"q": q.strip(), "format": "json", "limit": 5, "addressdetails": 1}
    if country_iso2:
        params["countrycodes"] = country_iso2.lower()
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            res = await client.get(
                "https://nominatim.openstreetmap.org/search",
                params=params,
                headers={"User-Agent": "360PARTES-ERP/1.0 (https://360partes.cloud)"},
            )
            res.raise_for_status()
            rows = res.json()
            return [
                {
                    "display_name": r.get("display_name"),
                    "latitude": float(r["lat"]),
                    "longitude": float(r["lon"]),
                    "city": r.get("address", {}).get("city")
                    or r.get("address", {}).get("town")
                    or r.get("address", {}).get("municipality"),
                    "department": r.get("address", {}).get("state"),
                    "country_iso2": (r.get("address", {}).get("country_code") or "").upper(),
                }
                for r in rows
            ]
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"No se pudo geocodificar la dirección: {exc}")


@router.get("/my-location")
async def get_client_approximate_location(
    request: Request,
    _user: User = Depends(get_current_user),
):
    """Fallback de ubicación real por IP/Cloudflare cuando el dispositivo/navegador no provee GPS."""
    cf_lat = request.headers.get("cf-iplatitude")
    cf_lng = request.headers.get("cf-iplongitude")
    if cf_lat and cf_lng:
        try:
            return {
                "source": "cloudflare",
                "latitude": float(cf_lat),
                "longitude": float(cf_lng),
                "city": request.headers.get("cf-ipcity") or "",
                "country_iso2": (request.headers.get("cf-ipcountry") or "CO").upper(),
            }
        except ValueError:
            pass

    raw_ip = (
        request.headers.get("cf-connecting-ip")
        or request.headers.get("x-real-ip")
        or (request.headers.get("x-forwarded-for") or "").split(",")[0].strip()
        or (request.client.host if request.client else "")
    )
    ip_path = raw_ip if (raw_ip and not raw_ip.startswith(("127.", "10.", "172.", "192.168.", "::1"))) else ""
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            r = await client.get(f"https://ipwho.is/{ip_path}")
            if r.status_code == 200:
                data = r.json()
                if data.get("success") and data.get("latitude") is not None and data.get("longitude") is not None:
                    return {
                        "source": "ip",
                        "latitude": float(data["latitude"]),
                        "longitude": float(data["longitude"]),
                        "city": data.get("city") or "",
                        "region": data.get("region") or "",
                        "country_iso2": (data.get("country_code") or "CO").upper(),
                    }
    except Exception:
        pass

    return {
        "source": "default",
        "latitude": 4.711,
        "longitude": -74.0721,
        "city": "Bogotá D.C.",
        "country_iso2": "CO",
    }
