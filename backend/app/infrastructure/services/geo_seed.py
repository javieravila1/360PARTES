import math
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models.geo import Country, GeoCity

COUNTRIES_SEED = [
    {"iso2": "CO", "iso3": "COL", "name": "Colombia", "phone_code": "+57", "default_currency": "COP", "currency_symbol": "$", "default_locale": "es-CO", "default_timezone": "America/Bogota", "default_tax_name": "IVA", "default_tax_rate": 19.0, "fiscal_authority": "DIAN", "latitude": 4.570868, "longitude": -74.297333},
    {"iso2": "MX", "iso3": "MEX", "name": "México", "phone_code": "+52", "default_currency": "MXN", "currency_symbol": "$", "default_locale": "es-MX", "default_timezone": "America/Mexico_City", "default_tax_name": "IVA", "default_tax_rate": 16.0, "fiscal_authority": "SAT", "latitude": 23.634501, "longitude": -102.552784},
    {"iso2": "PE", "iso3": "PER", "name": "Perú", "phone_code": "+51", "default_currency": "PEN", "currency_symbol": "S/", "default_locale": "es-PE", "default_timezone": "America/Lima", "default_tax_name": "IGV", "default_tax_rate": 18.0, "fiscal_authority": "SUNAT", "latitude": -9.189967, "longitude": -75.015152},
    {"iso2": "CL", "iso3": "CHL", "name": "Chile", "phone_code": "+56", "default_currency": "CLP", "currency_symbol": "$", "default_locale": "es-CL", "default_timezone": "America/Santiago", "default_tax_name": "IVA", "default_tax_rate": 19.0, "fiscal_authority": "SII", "latitude": -35.675147, "longitude": -71.542969},
    {"iso2": "EC", "iso3": "ECU", "name": "Ecuador", "phone_code": "+593", "default_currency": "USD", "currency_symbol": "$", "default_locale": "es-EC", "default_timezone": "America/Guayaquil", "default_tax_name": "IVA", "default_tax_rate": 15.0, "fiscal_authority": "SRI", "latitude": -1.831239, "longitude": -78.183406},
    {"iso2": "PA", "iso3": "PAN", "name": "Panamá", "phone_code": "+507", "default_currency": "USD", "currency_symbol": "$", "default_locale": "es-PA", "default_timezone": "America/Panama", "default_tax_name": "ITBMS", "default_tax_rate": 7.0, "fiscal_authority": "DGI", "latitude": 8.537981, "longitude": -80.782127},
    {"iso2": "DO", "iso3": "DOM", "name": "República Dominicana", "phone_code": "+1", "default_currency": "DOP", "currency_symbol": "RD$", "default_locale": "es-DO", "default_timezone": "America/Santo_Domingo", "default_tax_name": "ITBIS", "default_tax_rate": 18.0, "fiscal_authority": "DGII", "latitude": 18.735693, "longitude": -70.162651},
    {"iso2": "AR", "iso3": "ARG", "name": "Argentina", "phone_code": "+54", "default_currency": "ARS", "currency_symbol": "$", "default_locale": "es-AR", "default_timezone": "America/Argentina/Buenos_Aires", "default_tax_name": "IVA", "default_tax_rate": 21.0, "fiscal_authority": "AFIP", "latitude": -38.416097, "longitude": -63.616672},
    {"iso2": "US", "iso3": "USA", "name": "Estados Unidos", "phone_code": "+1", "default_currency": "USD", "currency_symbol": "$", "default_locale": "en-US", "default_timezone": "America/New_York", "default_tax_name": "Sales Tax", "default_tax_rate": 7.0, "fiscal_authority": "NONE", "latitude": 37.09024, "longitude": -95.712891},
    {"iso2": "ES", "iso3": "ESP", "name": "España", "phone_code": "+34", "default_currency": "EUR", "currency_symbol": "€", "default_locale": "es-ES", "default_timezone": "Europe/Madrid", "default_tax_name": "IVA", "default_tax_rate": 21.0, "fiscal_authority": "AEAT", "latitude": 40.463667, "longitude": -3.74922},
]

COLOMBIA_CITIES_SEED = [
    {"code": "11001", "factus_id": 149, "region_code": "11", "region_name": "Bogotá D.C.", "name": "Bogotá D.C.", "latitude": 4.710989, "longitude": -74.072092},
    {"code": "05001", "factus_id": 1, "region_code": "05", "region_name": "Antioquia", "name": "Medellín", "latitude": 6.244203, "longitude": -75.581212},
    {"code": "76001", "factus_id": 1004, "region_code": "76", "region_name": "Valle del Cauca", "name": "Cali", "latitude": 3.451647, "longitude": -76.531985},
    {"code": "08001", "factus_id": 126, "region_code": "08", "region_name": "Atlántico", "name": "Barranquilla", "latitude": 10.96854, "longitude": -74.78132},
    {"code": "13001", "factus_id": 150, "region_code": "13", "region_name": "Bolívar", "name": "Cartagena", "latitude": 10.391049, "longitude": -75.479426},
    {"code": "68001", "factus_id": 841, "region_code": "68", "region_name": "Santander", "name": "Bucaramanga", "latitude": 7.119349, "longitude": -73.122742},
    {"code": "66001", "factus_id": 826, "region_code": "66", "region_name": "Risaralda", "name": "Pereira", "latitude": 4.81333, "longitude": -75.69611},
    {"code": "17001", "factus_id": 318, "region_code": "17", "region_name": "Caldas", "name": "Manizales", "latitude": 5.06889, "longitude": -75.51738},
    {"code": "47001", "factus_id": 623, "region_code": "47", "region_name": "Magdalena", "name": "Santa Marta", "latitude": 11.24079, "longitude": -74.19904},
    {"code": "54001", "factus_id": 745, "region_code": "54", "region_name": "Norte de Santander", "name": "Cúcuta", "latitude": 7.89391, "longitude": -72.50782},
    {"code": "73001", "factus_id": 956, "region_code": "73", "region_name": "Tolima", "name": "Ibagué", "latitude": 4.43889, "longitude": -75.23222},
    {"code": "50001", "factus_id": 653, "region_code": "50", "region_name": "Meta", "name": "Villavicencio", "latitude": 4.142, "longitude": -73.62664},
    {"code": "41001", "factus_id": 570, "region_code": "41", "region_name": "Huila", "name": "Neiva", "latitude": 2.9273, "longitude": -75.28189},
    {"code": "23001", "factus_id": 438, "region_code": "23", "region_name": "Córdoba", "name": "Montería", "latitude": 8.74798, "longitude": -75.88143},
    {"code": "20001", "factus_id": 388, "region_code": "20", "region_name": "Cesar", "name": "Valledupar", "latitude": 10.46314, "longitude": -73.25322},
    {"code": "52001", "factus_id": 682, "region_code": "52", "region_name": "Nariño", "name": "Pasto", "latitude": 1.21361, "longitude": -77.28111},
    {"code": "63001", "factus_id": 814, "region_code": "63", "region_name": "Quindío", "name": "Armenia", "latitude": 4.53389, "longitude": -75.68111},
    {"code": "19001", "factus_id": 346, "region_code": "19", "region_name": "Cauca", "name": "Popayán", "latitude": 2.43823, "longitude": -76.61316},
    {"code": "70001", "factus_id": 930, "region_code": "70", "region_name": "Sucre", "name": "Sincelejo", "latitude": 9.30472, "longitude": -75.39778},
    {"code": "15001", "factus_id": 196, "region_code": "15", "region_name": "Boyacá", "name": "Tunja", "latitude": 5.53528, "longitude": -73.36778},
    {"code": "44001", "factus_id": 608, "region_code": "44", "region_name": "La Guajira", "name": "Riohacha", "latitude": 11.54444, "longitude": -72.90722},
    {"code": "08758", "factus_id": 146, "region_code": "08", "region_name": "Atlántico", "name": "Soledad", "latitude": 10.91843, "longitude": -74.76459},
    {"code": "05088", "factus_id": 18, "region_code": "05", "region_name": "Antioquia", "name": "Bello", "latitude": 6.33732, "longitude": -75.55795},
    {"code": "05266", "factus_id": 44, "region_code": "05", "region_name": "Antioquia", "name": "Envigado", "latitude": 6.17591, "longitude": -75.59174},
    {"code": "05360", "factus_id": 57, "region_code": "05", "region_name": "Antioquia", "name": "Itagüí", "latitude": 6.18461, "longitude": -75.59913},
    {"code": "76520", "factus_id": 1029, "region_code": "76", "region_name": "Valle del Cauca", "name": "Palmira", "latitude": 3.53944, "longitude": -76.30361},
    {"code": "25754", "factus_id": 537, "region_code": "25", "region_name": "Cundinamarca", "name": "Soacha", "latitude": 4.57937, "longitude": -74.21682},
]


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(max(0.0, min(1.0, a))))


async def ensure_geo_seeded(db: AsyncSession) -> None:
    count = (await db.execute(select(func.count(Country.id)))).scalar() or 0
    if count == 0:
        for c in COUNTRIES_SEED:
            db.add(Country(**c, is_active=True))
        await db.flush()

    city_count = (await db.execute(select(func.count(GeoCity.id)))).scalar() or 0
    if city_count == 0:
        for city in COLOMBIA_CITIES_SEED:
            db.add(GeoCity(country_iso2="CO", **city, is_active=True))
        await db.flush()
    await db.commit()
