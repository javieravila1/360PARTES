import asyncio
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock, patch
from xml.etree import ElementTree as ET

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

from app.infrastructure.services.fiscal import (
    DianDirectAdapter,
    FactusFiscalAdapter,
    FiscalDocumentInput,
    FiscalLineItem,
    build_dian_qr_url,
    build_dian_soap_envelope,
    build_ubl21_xml,
    compute_cude,
    compute_cufe,
    compute_software_security_code,
    sign_xml_xades_bes,
)
from app.infrastructure.services.fiscal.factus_adapter import (
    build_factus_bill_payload,
    build_factus_credit_note_payload,
    build_factus_support_doc_payload,
)


def _generate_test_p12(password: str = "test1234") -> bytes:
    """Genera un certificado PKCS#12 (.p12) RSA-2048 autofirmado en memoria para pruebas de firma XAdES-BES."""
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    subject = issuer = x509.Name(
        [
            x509.NameAttribute(NameOID.COUNTRY_NAME, "CO"),
            x509.NameAttribute(NameOID.ORGANIZATION_NAME, "EMPRESA PRUEBA SAS"),
            x509.NameAttribute(NameOID.COMMON_NAME, "900123456"),
        ]
    )
    now = datetime.now(timezone.utc)
    cert = (
        x509.CertificateBuilder()
        .subject_name(subject)
        .issuer_name(issuer)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - timedelta(days=1))
        .not_valid_after(now + timedelta(days=365))
        .sign(key, hashes.SHA256())
    )
    return pkcs12.serialize_key_and_certificates(
        name=b"test-dian",
        key=key,
        cert=cert,
        cas=None,
        encryption_algorithm=serialization.BestAvailableEncryption(password.encode("utf-8")),
    )


def _sample_doc(doc_type: str = "INVOICE") -> FiscalDocumentInput:
    return FiscalDocumentInput(
        doc_type=doc_type,
        prefix="SETP",
        number=990000001,
        full_number="SETP990000001",
        issue_date="2026-12-18",
        issue_time="14:30:00-05:00",
        currency="COP",
        subtotal=100000.0,
        discount=0.0,
        tax_amount=19000.0,
        total=119000.0,
        payment_method_code="10",
        payment_form_code="1",
        issuer_nit="900123456",
        issuer_dv="7",
        issuer_name="EMPRESA PRUEBA SAS",
        issuer_email="facturacion@empresaprueba.co",
        issuer_city_code="11001",
        customer_doc_type="CC",
        customer_doc_id="1045678901",
        customer_name="Juan Pérez",
        customer_email="juan@cliente.co",
        resolution_number="18760000001",
        range_from=990000000,
        range_to=995000000,
        technical_key="fc8eac422eba16e22ffd8c6f94b3f40a6e38162c",
        external_range_id=8,
        referenced_full_number="SETP990000000" if doc_type == "CREDIT_NOTE" else None,
        referenced_cufe="a" * 96 if doc_type == "CREDIT_NOTE" else None,
        referenced_external_id="555" if doc_type == "CREDIT_NOTE" else None,
        items=[
            FiscalLineItem(
                code="REP-001",
                name="Kit de arrastre moto 150cc",
                quantity=1,
                unit_price=100000.0,
                tax_rate=19.0,
            )
        ],
    )


def test_dian_cufe_cude_ubl21_xades_and_soap():
    doc = _sample_doc("INVOICE")
    cufe = compute_cufe(
        full_number=doc.full_number,
        issue_date=doc.issue_date,
        issue_time=doc.issue_time,
        val_fac=doc.subtotal,
        val_imp1=doc.tax_amount,
        val_imp2=0.0,
        val_imp3=0.0,
        val_tot=doc.total,
        nit_ofe=doc.issuer_nit,
        num_adq=doc.customer_doc_id,
        technical_key=doc.technical_key,
        environment_code="2",
    )
    assert len(cufe) == 96  # SHA-384 hex

    cude = compute_cude(
        full_number="NC1",
        issue_date=doc.issue_date,
        issue_time=doc.issue_time,
        val_fac=doc.subtotal,
        val_imp1=doc.tax_amount,
        val_imp2=0.0,
        val_imp3=0.0,
        val_tot=doc.total,
        nit_ofe=doc.issuer_nit,
        num_adq=doc.customer_doc_id,
        software_pin="12345",
        environment_code="2",
    )
    assert len(cude) == 96 and cude != cufe

    sec_code = compute_software_security_code("soft-uuid-1", "12345", doc.full_number)
    assert len(sec_code) == 96
    assert "catalogo-vpfe-hab.dian.gov.co" in build_dian_qr_url(cufe, "SANDBOX")
    assert "catalogo-vpfe.dian.gov.co" in build_dian_qr_url(cufe, "PRODUCTION")

    xml_str = build_ubl21_xml(doc, cufe, "soft-uuid-1", sec_code, "SANDBOX")
    ET.fromstring(xml_str.encode("utf-8"))  # XML válido antes de firmar

    p12_bytes = _generate_test_p12("mi_clave_p12")
    signed_xml = sign_xml_xades_bes(xml_str, p12_bytes, "mi_clave_p12")
    assert "<ds:Signature " in signed_xml
    assert "<ds:SignatureValue " in signed_xml
    assert "<xades:SignedProperties " in signed_xml
    ET.fromstring(signed_xml.encode("utf-8"))  # XML válido después de firmar

    # Nota Crédito UBL 2.1 válida
    cn_xml = build_ubl21_xml(_sample_doc("CREDIT_NOTE"), cude, "soft-uuid-1", sec_code, "SANDBOX")
    assert "<CreditNote " in cn_xml
    ET.fromstring(cn_xml.encode("utf-8"))

    # SOAP envelope
    soap = build_dian_soap_envelope("SendTestSetAsync", "z900.zip", "UEsDB...", "test-set-123")
    assert "<wcf:SendTestSetAsync>" in soap
    ET.fromstring(soap.encode("utf-8"))

    # Adaptador DIAN Directo end-to-end (sin transmisión HTTP externa)
    adapter = DianDirectAdapter()
    result = asyncio.run(
        adapter.emit_document(
            doc,
            {
                "environment": "SANDBOX",
                "software_id": "soft-uuid-1",
                "software_pin": "12345",
                "certificate_p12_bytes": p12_bytes,
                "certificate_password": "mi_clave_p12",
                "skip_remote_api": True,
            },
        )
    )
    assert result.ok is True
    assert result.cufe == cufe
    assert result.xml_content and "<ds:SignatureValue " in result.xml_content


def test_factus_payload_mapping_and_mocked_emission():
    bill_payload = build_factus_bill_payload(_sample_doc("INVOICE"))
    assert bill_payload["numbering_range_id"] == 8
    assert bill_payload["customer"]["identification"] == "1045678901"
    assert len(bill_payload["items"]) == 1
    assert bill_payload["items"][0]["tax_rate"] == "19.00"

    cn_payload = build_factus_credit_note_payload(_sample_doc("CREDIT_NOTE"))
    assert cn_payload["bill_id"] == 555
    assert cn_payload["customization_id"] == 20

    ds_payload = build_factus_support_doc_payload(_sample_doc("SUPPORT_DOC"))
    assert "provider" in ds_payload

    # Emisión Factus con HTTP mockeado (OAuth2 + /v1/bills/validate)
    oauth_resp = MagicMock(status_code=200)
    oauth_resp.json.return_value = {
        "access_token": "factus_access_tok",
        "refresh_token": "factus_refresh_tok",
        "expires_in": 3600,
    }
    validate_resp = MagicMock(status_code=201, content=b"{}")
    validate_resp.json.return_value = {
        "status": "Created",
        "data": {
            "bill": {
                "id": 8842,
                "number": "SETP990000001",
                "cufe": "f" * 96,
                "qr": "https://catalogo-vpfe-hab.dian.gov.co/document/searchqr?documentkey=" + ("f" * 96),
                "public_url": "https://sandbox.factus.com.co/bills/SETP990000001",
            }
        },
    }

    mock_client = AsyncMock()
    mock_client.post = AsyncMock(side_effect=[oauth_resp, validate_resp])
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=False)

    adapter = FactusFiscalAdapter()
    with patch("app.infrastructure.services.fiscal.factus_adapter.httpx.AsyncClient", return_value=mock_client):
        res = asyncio.run(
            adapter.emit_document(
                _sample_doc("INVOICE"),
                {
                    "environment": "SANDBOX",
                    "factus_client_id": "client_1",
                    "factus_client_secret": "secret_1",
                    "factus_username": "sandbox@factus.com.co",
                    "factus_password": "password",
                },
            )
        )
    assert res.ok is True
    assert res.status == "ACCEPTED"
    assert res.full_number == "SETP990000001"
    assert res.cufe == "f" * 96
    assert res.external_id == "8842"
    assert res.updated_tokens and res.updated_tokens["access_token"] == "factus_access_tok"
