from datetime import datetime, timedelta, timezone

from app.core.promotions_engine import (
    calculate_loyalty_earned,
    calculate_loyalty_redemption,
    evaluate_coupon,
)
from app.core.webhooks_engine import (
    generate_api_key,
    hash_api_key,
    sign_webhook_payload,
    validate_webhook_url,
)


def test_evaluate_coupon_percent_fixed_and_guards():
    now = datetime(2026, 12, 25, 12, 0, tzinfo=timezone.utc)
    pct_coupon = {
        "code": "PROMO15",
        "discount_type": "PERCENT",
        "discount_value": 15,
        "min_purchase_amount": 50000,
        "max_uses": 10,
        "uses_count": 2,
        "expires_at": now + timedelta(days=5),
        "applies_to_catalog": True,
        "is_active": True,
    }
    res_ok = evaluate_coupon(pct_coupon, 100000, now_utc=now, for_catalog=True)
    assert res_ok["valid"] is True
    assert res_ok["discount_amount"] == 15000.0

    # Min purchase not met
    res_min = evaluate_coupon(pct_coupon, 30000, now_utc=now)
    assert res_min["valid"] is False

    # Expired
    expired = {**pct_coupon, "expires_at": now - timedelta(hours=1)}
    assert evaluate_coupon(expired, 100000, now_utc=now)["valid"] is False

    # Max uses reached
    exhausted = {**pct_coupon, "uses_count": 10}
    assert evaluate_coupon(exhausted, 100000, now_utc=now)["valid"] is False

    # Fixed amount capped at subtotal
    fixed = {**pct_coupon, "discount_type": "FIXED", "discount_value": 80000, "min_purchase_amount": 0}
    res_fixed = evaluate_coupon(fixed, 60000, now_utc=now)
    assert res_fixed["valid"] is True
    assert res_fixed["discount_amount"] == 60000.0


def test_loyalty_points_earning_and_redemption_cap():
    cfg = {
        "enabled": True,
        "points_per_step": 1,
        "currency_step": 1000,
        "point_redemption_value": 50,
        "min_points_to_redeem": 20,
        "max_redemption_pct": 50,
    }
    assert calculate_loyalty_earned(125500, cfg) == 125

    # Subtotal 100.000 -> max 50% = 50.000 -> max 1000 pts at $50/pt
    red = calculate_loyalty_redemption(
        points_requested=1200,
        available_points=1500,
        subtotal=100000,
        loyalty_config=cfg,
    )
    assert red["valid"] is True
    assert red["points_used"] == 1000
    assert red["discount_amount"] == 50000.0

    # Below minimum points
    too_few = calculate_loyalty_redemption(10, 500, 100000, cfg)
    assert too_few["valid"] is False


def test_api_key_generation_and_webhook_hmac_and_ssrf_protection():
    raw, prefix, khash = generate_api_key()
    assert raw.startswith("360p_live_")
    assert raw.startswith(prefix)
    assert hash_api_key(raw) == khash
    assert len(khash) == 64

    sig1 = sign_webhook_payload("whsec_abc", "1700000000", b'{"event":"sale.created"}')
    sig2 = sign_webhook_payload("whsec_abc", "1700000000", b'{"event":"sale.created"}')
    sig_other = sign_webhook_payload("whsec_xyz", "1700000000", b'{"event":"sale.created"}')
    assert sig1 == sig2
    assert sig1 != sig_other

    # SSRF guards
    assert validate_webhook_url("https://hooks.zapier.com/hooks/catch/123/abc")[0] is True
    assert validate_webhook_url("http://localhost:8000/internal")[0] is False
    assert validate_webhook_url("http://127.0.0.1/admin")[0] is False
    assert validate_webhook_url("http://169.254.169.254/latest/meta-data")[0] is False
    assert validate_webhook_url("http://192.168.1.50/hook")[0] is False
