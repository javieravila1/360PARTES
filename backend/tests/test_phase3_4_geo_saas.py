from app.infrastructure.services.geo_seed import (
    COLOMBIA_CITIES_SEED,
    COUNTRIES_SEED,
    haversine_km,
)


def test_haversine_distance_accuracy():
    # Distancia aproximada Bogotá (4.7110, -74.0721) -> Medellín (6.2476, -75.5658) ~ 238 km
    d_bog_med = haversine_km(4.7110, -74.0721, 6.2476, -75.5658)
    assert 225.0 <= d_bog_med <= 255.0

    # Distancia Barranquilla -> Cartagena ~ 100 km
    d_baq_ctg = haversine_km(10.9685, -74.7813, 10.3910, -75.4794)
    assert 90.0 <= d_baq_ctg <= 115.0

    # Mismo punto = 0 km
    assert haversine_km(4.7110, -74.0721, 4.7110, -74.0721) == 0.0


def test_geo_seed_catalogs_complete():
    isos = {c["iso2"] for c in COUNTRIES_SEED}
    assert {"CO", "MX", "PE", "CL", "EC", "PA", "DO", "AR", "US", "ES"}.issubset(isos)

    co = next(c for c in COUNTRIES_SEED if c["iso2"] == "CO")
    assert co["default_currency"] == "COP"
    assert co["fiscal_authority"] == "DIAN"

    # Ciudades colombianas con código DANE + factus_id + coordenadas
    assert len(COLOMBIA_CITIES_SEED) >= 20
    bog = next(c for c in COLOMBIA_CITIES_SEED if c["code"] == "11001")
    assert bog["name"] == "Bogotá D.C."
    assert bog["factus_id"] > 0
    assert -75 < bog["longitude"] < -73
