from __future__ import annotations

import base64
from datetime import datetime, timezone
import hashlib
import io
from typing import Any, Dict, Optional
import uuid
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape as xml_escape
import zipfile

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.serialization import pkcs12
import httpx

from app.infrastructure.services.fiscal.base import (
    FiscalDocumentInput,
    FiscalEmitResult,
    FiscalProviderAdapter,
)

DIAN_WSDL_SANDBOX = "https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc"
DIAN_WSDL_PRODUCTION = "https://vpfe.dian.gov.co/WcfDianCustomerServices.svc"


def _fmt_dec(val: float) -> str:
    return f"{float(val or 0):.2f}"


def compute_cufe(
    full_number: str,
    issue_date: str,
    issue_time: str,
    val_fac: float,
    val_imp1: float,
    val_imp2: float,
    val_imp3: float,
    val_tot: float,
    nit_ofe: str,
    num_adq: str,
    technical_key: str,
    environment_code: str = "2",
) -> str:
    """
    Calcula el CUFE oficial DIAN (Anexo Técnico 1.9) usando SHA-384:
    NumFac + FecFac + HorFac + ValFac + 01 + ValImp1 + 04 + ValImp2 + 03 + ValImp3 + ValTot + NitOFE + NumAdq + ClTec + TipoAmbiente
    """
    raw = (
        f"{full_number}"
        f"{issue_date}"
        f"{issue_time}"
        f"{_fmt_dec(val_fac)}"
        f"01{_fmt_dec(val_imp1)}"
        f"04{_fmt_dec(val_imp2)}"
        f"03{_fmt_dec(val_imp3)}"
        f"{_fmt_dec(val_tot)}"
        f"{nit_ofe}"
        f"{num_adq}"
        f"{technical_key}"
        f"{environment_code}"
    )
    return hashlib.sha384(raw.encode("utf-8")).hexdigest()


def compute_cude(
    full_number: str,
    issue_date: str,
    issue_time: str,
    val_fac: float,
    val_imp1: float,
    val_imp2: float,
    val_imp3: float,
    val_tot: float,
    nit_ofe: str,
    num_adq: str,
    software_pin: str,
    environment_code: str = "2",
) -> str:
    """Calcula el CUDE oficial DIAN (SHA-384) para Nota Crédito, Nota Débito y Documento Soporte."""
    return compute_cufe(
        full_number=full_number,
        issue_date=issue_date,
        issue_time=issue_time,
        val_fac=val_fac,
        val_imp1=val_imp1,
        val_imp2=val_imp2,
        val_imp3=val_imp3,
        val_tot=val_tot,
        nit_ofe=nit_ofe,
        num_adq=num_adq,
        technical_key=software_pin,
        environment_code=environment_code,
    )


def compute_software_security_code(software_id: str, software_pin: str, full_number: str) -> str:
    """SoftwareSecurityCode DIAN = SHA-384(SoftwareID + Pin + NroDocumento)."""
    raw = f"{software_id}{software_pin}{full_number}"
    return hashlib.sha384(raw.encode("utf-8")).hexdigest()


def build_dian_qr_url(cufe: str, environment: str = "SANDBOX") -> str:
    env = (environment or "SANDBOX").upper()
    host = "catalogo-vpfe.dian.gov.co" if env == "PRODUCTION" else "catalogo-vpfe-hab.dian.gov.co"
    return f"https://{host}/document/searchqr?documentkey={cufe}"


def build_ubl21_xml(
    doc: FiscalDocumentInput,
    cufe: str,
    software_id: str,
    software_security_code: str,
    environment: str = "SANDBOX",
    qr_url: str = "",
) -> str:
    """Construye XML UBL 2.1 conforme al Anexo Técnico 1.9 DIAN (Invoice, CreditNote, DebitNote, SupportDocument)."""
    env_code = "1" if (environment or "SANDBOX").upper() == "PRODUCTION" else "2"
    doc_type = (doc.doc_type or "INVOICE").upper()

    if doc_type == "CREDIT_NOTE":
        root_tag = "CreditNote"
        root_ns = "urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2"
        type_code = "91"
        line_tag = "CreditNoteLine"
        qty_tag = "CreditedQuantity"
        profile_id = "DIAN 2.1: Nota Crédito de Factura Electrónica de Venta"
        cufe_scheme = "CUDE-SHA384"
    elif doc_type == "DEBIT_NOTE":
        root_tag = "DebitNote"
        root_ns = "urn:oasis:names:specification:ubl:schema:xsd:DebitNote-2"
        type_code = "92"
        line_tag = "DebitNoteLine"
        qty_tag = "DebitedQuantity"
        profile_id = "DIAN 2.1: Nota Débito de Factura Electrónica de Venta"
        cufe_scheme = "CUDE-SHA384"
    elif doc_type == "SUPPORT_DOC":
        root_tag = "Invoice"
        root_ns = "urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
        type_code = "05"
        line_tag = "InvoiceLine"
        qty_tag = "InvoicedQuantity"
        profile_id = "DIAN 2.1: documento soporte en adquisiciones efectuadas a no obligados a facturar."
        cufe_scheme = "CUDS-SHA384"
    else:
        root_tag = "Invoice"
        root_ns = "urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
        type_code = "01"
        line_tag = "InvoiceLine"
        qty_tag = "InvoicedQuantity"
        profile_id = "DIAN 2.1: Factura Electrónica de Venta"
        cufe_scheme = "CUFE-SHA384"

    lines_xml = []
    for idx, item in enumerate(doc.items, start=1):
        line_ext = max(0.0, round(item.quantity * item.unit_price - item.discount, 2))
        line_tax = 0.0 if item.is_excluded else round(line_ext * (item.tax_rate / 100.0), 2)
        lines_xml.append(
            f"""
    <cac:{line_tag}>
        <cbc:ID>{idx}</cbc:ID>
        <cbc:{qty_tag} unitCode="{xml_escape(item.unit_code)}">{_fmt_dec(item.quantity)}</cbc:{qty_tag}>
        <cbc:LineExtensionAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(line_ext)}</cbc:LineExtensionAmount>
        <cac:TaxTotal>
            <cbc:TaxAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(line_tax)}</cbc:TaxAmount>
            <cac:TaxSubtotal>
                <cbc:TaxableAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(line_ext)}</cbc:TaxableAmount>
                <cbc:TaxAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(line_tax)}</cbc:TaxAmount>
                <cac:TaxCategory>
                    <cbc:Percent>{_fmt_dec(0.0 if item.is_excluded else item.tax_rate)}</cbc:Percent>
                    <cac:TaxScheme>
                        <cbc:ID>01</cbc:ID>
                        <cbc:Name>IVA</cbc:Name>
                    </cac:TaxScheme>
                </cac:TaxCategory>
            </cac:TaxSubtotal>
        </cac:TaxTotal>
        <cac:Item>
            <cbc:Description>{xml_escape(item.name)}</cbc:Description>
            <cac:StandardItemIdentification>
                <cbc:ID schemeID="999">{xml_escape(item.code or str(idx))}</cbc:ID>
            </cac:StandardItemIdentification>
        </cac:Item>
        <cac:Price>
            <cbc:PriceAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(item.unit_price)}</cbc:PriceAmount>
            <cbc:BaseQuantity unitCode="{xml_escape(item.unit_code)}">1.00</cbc:BaseQuantity>
        </cac:Price>
    </cac:{line_tag}>"""
        )

    billing_ref_xml = ""
    if doc_type in ("CREDIT_NOTE", "DEBIT_NOTE") and doc.referenced_full_number:
        billing_ref_xml = f"""
    <cac:DiscrepancyResponse>
        <cbc:ReferenceID>{xml_escape(doc.referenced_full_number)}</cbc:ReferenceID>
        <cbc:ResponseCode>{xml_escape(doc.correction_concept_code or '2')}</cbc:ResponseCode>
        <cbc:Description>{xml_escape(doc.observation or 'Anulación / Corrección')}</cbc:Description>
    </cac:DiscrepancyResponse>
    <cac:BillingReference>
        <cac:InvoiceDocumentReference>
            <cbc:ID>{xml_escape(doc.referenced_full_number)}</cbc:ID>
            <cbc:UUID schemeName="CUFE-SHA384">{xml_escape(doc.referenced_cufe or '')}</cbc:UUID>
            <cbc:IssueDate>{xml_escape(doc.referenced_issue_date or doc.issue_date)}</cbc:IssueDate>
        </cac:InvoiceDocumentReference>
    </cac:BillingReference>"""

    type_code_tag = (
        f"<cbc:InvoiceTypeCode>{type_code}</cbc:InvoiceTypeCode>"
        if root_tag == "Invoice"
        else ""
    )

    tax_pct = round((doc.tax_amount / doc.subtotal) * 100.0, 2) if doc.subtotal > 0 and doc.tax_amount > 0 else 0.0

    return f"""<?xml version="1.0" encoding="UTF-8"?>
<{root_tag} xmlns="{root_ns}"
    xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
    xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
    xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2"
    xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1"
    xmlns:ds="http://www.w3.org/2000/09/xmldsig#"
    xmlns:xades="http://uri.etsi.org/01903/v1.3.2#">
    <ext:UBLExtensions>
        <ext:UBLExtension>
            <ext:ExtensionContent>
                <sts:DianExtensions>
                    <sts:InvoiceControl>
                        <sts:InvoiceAuthorization>{xml_escape(doc.resolution_number or '18760000001')}</sts:InvoiceAuthorization>
                        <sts:AuthorizationPeriod>
                            <cbc:StartDate>{xml_escape(doc.valid_from or doc.issue_date)}</cbc:StartDate>
                            <cbc:EndDate>{xml_escape(doc.valid_to or doc.issue_date)}</cbc:EndDate>
                        </sts:AuthorizationPeriod>
                        <sts:AuthorizedInvoices>
                            <sts:Prefix>{xml_escape(doc.prefix)}</sts:Prefix>
                            <sts:From>{doc.range_from}</sts:From>
                            <sts:To>{doc.range_to}</sts:To>
                        </sts:AuthorizedInvoices>
                    </sts:InvoiceControl>
                    <sts:InvoiceSource>
                        <cbc:IdentificationCode listAgencyID="6">CO</cbc:IdentificationCode>
                    </sts:InvoiceSource>
                    <sts:SoftwareProvider>
                        <sts:ProviderID schemeID="{xml_escape(doc.issuer_dv or '0')}" schemeName="31">{xml_escape(doc.issuer_nit)}</sts:ProviderID>
                        <sts:SoftwareID>{xml_escape(software_id)}</sts:SoftwareID>
                    </sts:SoftwareProvider>
                    <sts:SoftwareSecurityCode>{xml_escape(software_security_code)}</sts:SoftwareSecurityCode>
                    <sts:AuthorizationProvider>
                        <sts:AuthorizationProviderID schemeID="4" schemeName="31">800197268</sts:AuthorizationProviderID>
                    </sts:AuthorizationProvider>
                    <sts:QRCode>{xml_escape(qr_url or build_dian_qr_url(cufe, environment))}</sts:QRCode>
                </sts:DianExtensions>
            </ext:ExtensionContent>
        </ext:UBLExtension>
        <ext:UBLExtension>
            <ext:ExtensionContent><!-- XADES_SIGNATURE_PLACEHOLDER --></ext:ExtensionContent>
        </ext:UBLExtension>
    </ext:UBLExtensions>
    <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
    <cbc:CustomizationID>10</cbc:CustomizationID>
    <cbc:ProfileID>{xml_escape(profile_id)}</cbc:ProfileID>
    <cbc:ProfileExecutionID>{env_code}</cbc:ProfileExecutionID>
    <cbc:ID>{xml_escape(doc.full_number)}</cbc:ID>
    <cbc:UUID schemeID="{env_code}" schemeName="{cufe_scheme}">{xml_escape(cufe)}</cbc:UUID>
    <cbc:IssueDate>{xml_escape(doc.issue_date)}</cbc:IssueDate>
    <cbc:IssueTime>{xml_escape(doc.issue_time)}</cbc:IssueTime>
    {type_code_tag}
    <cbc:Note>{xml_escape(doc.observation or 'Documento electrónico generado por plataforma ERP')}</cbc:Note>
    <cbc:DocumentCurrencyCode>{xml_escape(doc.currency)}</cbc:DocumentCurrencyCode>
    <cbc:LineCountNumeric>{len(doc.items)}</cbc:LineCountNumeric>{billing_ref_xml}
    <cac:AccountingSupplierParty>
        <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
        <cac:Party>
            <cac:PartyName><cbc:Name>{xml_escape(doc.issuer_name)}</cbc:Name></cac:PartyName>
            <cac:PhysicalLocation>
                <cac:Address>
                    <cbc:ID>{xml_escape(doc.issuer_city_code)}</cbc:ID>
                    <cac:AddressLine><cbc:Line>{xml_escape(doc.issuer_address or 'Colombia')}</cbc:Line></cac:AddressLine>
                    <cac:Country><cbc:IdentificationCode>CO</cbc:IdentificationCode></cac:Country>
                </cac:Address>
            </cac:PhysicalLocation>
            <cac:PartyTaxScheme>
                <cbc:RegistrationName>{xml_escape(doc.issuer_name)}</cbc:RegistrationName>
                <cbc:CompanyID schemeID="{xml_escape(doc.issuer_dv or '0')}" schemeName="31">{xml_escape(doc.issuer_nit)}</cbc:CompanyID>
                <cbc:TaxLevelCode listName="{xml_escape(doc.issuer_tax_regime or '48')}">R-99-PN</cbc:TaxLevelCode>
                <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
            </cac:PartyTaxScheme>
            <cac:Contact>
                <cbc:ElectronicMail>{xml_escape(doc.issuer_email)}</cbc:ElectronicMail>
            </cac:Contact>
        </cac:Party>
    </cac:AccountingSupplierParty>
    <cac:AccountingCustomerParty>
        <cbc:AdditionalAccountID>{xml_escape(doc.customer_person_type or '2')}</cbc:AdditionalAccountID>
        <cac:Party>
            <cac:PartyName><cbc:Name>{xml_escape(doc.customer_name)}</cbc:Name></cac:PartyName>
            <cac:PhysicalLocation>
                <cac:Address>
                    <cbc:ID>{xml_escape(doc.customer_municipality_code)}</cbc:ID>
                    <cac:AddressLine><cbc:Line>{xml_escape(doc.customer_address or 'Colombia')}</cbc:Line></cac:AddressLine>
                    <cac:Country><cbc:IdentificationCode>CO</cbc:IdentificationCode></cac:Country>
                </cac:Address>
            </cac:PhysicalLocation>
            <cac:PartyTaxScheme>
                <cbc:RegistrationName>{xml_escape(doc.customer_name)}</cbc:RegistrationName>
                <cbc:CompanyID schemeID="{xml_escape(doc.customer_dv or '')}" schemeName="{xml_escape(doc.customer_doc_type or '13')}">{xml_escape(doc.customer_doc_id)}</cbc:CompanyID>
                <cbc:TaxLevelCode>R-99-PN</cbc:TaxLevelCode>
                <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
            </cac:PartyTaxScheme>
            <cac:Contact>
                <cbc:ElectronicMail>{xml_escape(doc.customer_email)}</cbc:ElectronicMail>
            </cac:Contact>
        </cac:Party>
    </cac:AccountingCustomerParty>
    <cac:PaymentMeans>
        <cbc:ID>{xml_escape(doc.payment_form_code)}</cbc:ID>
        <cbc:PaymentMeansCode>{xml_escape(doc.payment_method_code)}</cbc:PaymentMeansCode>
    </cac:PaymentMeans>
    <cac:TaxTotal>
        <cbc:TaxAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.tax_amount)}</cbc:TaxAmount>
        <cac:TaxSubtotal>
            <cbc:TaxableAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.subtotal)}</cbc:TaxableAmount>
            <cbc:TaxAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.tax_amount)}</cbc:TaxAmount>
            <cac:TaxCategory>
                <cbc:Percent>{_fmt_dec(tax_pct)}</cbc:Percent>
                <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
            </cac:TaxCategory>
        </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:LegalMonetaryTotal>
        <cbc:LineExtensionAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.subtotal)}</cbc:LineExtensionAmount>
        <cbc:TaxExclusiveAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.subtotal)}</cbc:TaxExclusiveAmount>
        <cbc:TaxInclusiveAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.total)}</cbc:TaxInclusiveAmount>
        <cbc:AllowanceTotalAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.discount)}</cbc:AllowanceTotalAmount>
        <cbc:PayableAmount currencyID="{xml_escape(doc.currency)}">{_fmt_dec(doc.total)}</cbc:PayableAmount>
    </cac:LegalMonetaryTotal>{''.join(lines_xml)}
</{root_tag}>"""


def sign_xml_xades_bes(xml_str: str, p12_bytes: bytes, p12_password: str) -> str:
    """
    Firma digitalmente el XML UBL 2.1 con XAdES-BES (RSA-SHA256 + X.509 CertDigest + SigningTime)
    usando el certificado PKCS#12 (.p12) del contribuyente.
    """
    private_key, cert, _additional = pkcs12.load_key_and_certificates(
        p12_bytes,
        p12_password.encode("utf-8") if p12_password else None,
    )
    if private_key is None or cert is None:
        raise ValueError("El archivo .p12 no contiene llave privada y certificado X.509 válidos.")

    sig_id = f"xmldsig-{uuid.uuid4()}"
    cert_der = cert.public_bytes(serialization.Encoding.DER)
    cert_b64 = base64.b64encode(cert_der).decode("ascii")
    cert_digest_b64 = base64.b64encode(hashlib.sha256(cert_der).digest()).decode("ascii")
    signing_time = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    issuer_name = cert.issuer.rfc4514_string()
    serial_number = str(cert.serial_number)

    # Digest del documento UBL (sin la firma)
    doc_digest_b64 = base64.b64encode(hashlib.sha256(xml_str.encode("utf-8")).digest()).decode("ascii")

    signed_props_xml = f"""<xades:SignedProperties Id="{sig_id}-signedprops">
        <xades:SignedSignatureProperties>
            <xades:SigningTime>{signing_time}</xades:SigningTime>
            <xades:SigningCertificate>
                <xades:Cert>
                    <xades:CertDigest>
                        <ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>
                        <ds:DigestValue>{cert_digest_b64}</ds:DigestValue>
                    </xades:CertDigest>
                    <xades:IssuerSerial>
                        <ds:X509IssuerName>{xml_escape(issuer_name)}</ds:X509IssuerName>
                        <ds:X509SerialNumber>{serial_number}</ds:X509SerialNumber>
                    </xades:IssuerSerial>
                </xades:Cert>
            </xades:SigningCertificate>
            <xades:SignaturePolicyIdentifier>
                <xades:SignaturePolicyId>
                    <xades:SigPolicyId>
                        <xades:Identifier>https://facturaelectronica.dian.gov.co/politicadefirma/v2/politicadefirmav2.pdf</xades:Identifier>
                    </xades:SigPolicyId>
                </xades:SignaturePolicyId>
            </xades:SignaturePolicyIdentifier>
        </xades:SignedSignatureProperties>
    </xades:SignedProperties>"""

    props_digest_b64 = base64.b64encode(hashlib.sha256(signed_props_xml.encode("utf-8")).digest()).decode("ascii")

    signed_info_xml = f"""<ds:SignedInfo>
        <ds:CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>
        <ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/>
        <ds:Reference Id="{sig_id}-ref0" URI="">
            <ds:Transforms>
                <ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/>
            </ds:Transforms>
            <ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>
            <ds:DigestValue>{doc_digest_b64}</ds:DigestValue>
        </ds:Reference>
        <ds:Reference Type="http://uri.etsi.org/01903#SignedProperties" URI="#{sig_id}-signedprops">
            <ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>
            <ds:DigestValue>{props_digest_b64}</ds:DigestValue>
        </ds:Reference>
    </ds:SignedInfo>"""

    raw_sig = private_key.sign(
        signed_info_xml.encode("utf-8"),
        padding.PKCS1v15(),
        hashes.SHA256(),
    )
    sig_val_b64 = base64.b64encode(raw_sig).decode("ascii")

    signature_block = f"""<ds:Signature Id="{sig_id}">
    {signed_info_xml}
    <ds:SignatureValue Id="{sig_id}-sigvalue">{sig_val_b64}</ds:SignatureValue>
    <ds:KeyInfo>
        <ds:X509Data><ds:X509Certificate>{cert_b64}</ds:X509Certificate></ds:X509Data>
    </ds:KeyInfo>
    <ds:Object>
        <xades:QualifyingProperties Target="#{sig_id}">
            {signed_props_xml}
        </xades:QualifyingProperties>
    </ds:Object>
</ds:Signature>"""

    if "<!-- XADES_SIGNATURE_PLACEHOLDER -->" in xml_str:
        return xml_str.replace("<!-- XADES_SIGNATURE_PLACEHOLDER -->", signature_block, 1)
    return xml_str


def zip_xml_base64(filename: str, xml_str: str) -> str:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(filename, xml_str.encode("utf-8"))
    return base64.b64encode(buf.getvalue()).decode("ascii")


def build_dian_soap_envelope(
    action: str,
    file_name: str,
    content_zip_b64: str,
    test_set_id: Optional[str] = None,
) -> str:
    """Construye sobre SOAP 1.2 para WcfDianCustomerServices (SendBillSync / SendTestSetAsync)."""
    if action == "SendTestSetAsync" and test_set_id:
        body = f"""<wcf:SendTestSetAsync>
            <wcf:fileName>{xml_escape(file_name)}</wcf:fileName>
            <wcf:contentFile>{content_zip_b64}</wcf:contentFile>
            <wcf:testSetId>{xml_escape(test_set_id)}</wcf:testSetId>
        </wcf:SendTestSetAsync>"""
    else:
        body = f"""<wcf:SendBillSync>
            <wcf:fileName>{xml_escape(file_name)}</wcf:fileName>
            <wcf:contentFile>{content_zip_b64}</wcf:contentFile>
        </wcf:SendBillSync>"""

    return f"""<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:wcf="http://wcf.dian.colombia">
    <soap:Header/>
    <soap:Body>{body}</soap:Body>
</soap:Envelope>"""


class DianDirectAdapter(FiscalProviderAdapter):
    """Adaptador de Conexión Directa DIAN Colombia (UBL 2.1 + CUFE/CUDE SHA-384 + XAdES-BES .p12 + SOAP)."""

    provider_mode = "DIAN_DIRECT"

    async def emit_document(
        self,
        doc: FiscalDocumentInput,
        config: Dict[str, Any],
    ) -> FiscalEmitResult:
        env = str(config.get("environment") or "SANDBOX").upper()
        env_code = "1" if env == "PRODUCTION" else "2"
        software_id = str(config.get("software_id") or "")
        software_pin = str(config.get("software_pin") or "")
        test_set_id = str(config.get("test_set_id") or "")
        p12_bytes: Optional[bytes] = config.get("certificate_p12_bytes")
        p12_password = str(config.get("certificate_password") or "")

        if doc.doc_type == "INVOICE":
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
                technical_key=doc.technical_key or software_pin,
                environment_code=env_code,
            )
        else:
            cufe = compute_cude(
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
                software_pin=software_pin,
                environment_code=env_code,
            )

        sec_code = compute_software_security_code(software_id, software_pin, doc.full_number)
        qr_url = build_dian_qr_url(cufe, env)
        xml_str = build_ubl21_xml(doc, cufe, software_id, sec_code, env, qr_url)

        signed = False
        if p12_bytes:
            try:
                xml_str = sign_xml_xades_bes(xml_str, p12_bytes, p12_password)
                signed = True
            except Exception as exc:
                return FiscalEmitResult(
                    ok=False,
                    provider_mode="DIAN_DIRECT",
                    status="REJECTED",
                    full_number=doc.full_number,
                    cufe=cufe,
                    qr_content=qr_url,
                    xml_content=xml_str,
                    error_message=f"Error firmando XML con certificado .p12: {exc}",
                )

        # Validar que el XML resultante esté bien formado
        try:
            ET.fromstring(xml_str.encode("utf-8"))
        except Exception as exc:
            return FiscalEmitResult(
                ok=False,
                provider_mode="DIAN_DIRECT",
                status="REJECTED",
                full_number=doc.full_number,
                cufe=cufe,
                error_message=f"XML UBL 2.1 mal formado: {exc}",
            )

        zip_name = f"z{doc.issuer_nit}{doc.full_number}.zip"
        xml_name = f"fv{doc.issuer_nit}{doc.full_number}.xml"
        zip_b64 = zip_xml_base64(xml_name, xml_str)
        soap_action = "SendTestSetAsync" if (env == "SANDBOX" and test_set_id) else "SendBillSync"
        soap_xml = build_dian_soap_envelope(soap_action, zip_name, zip_b64, test_set_id or None)

        # Si faltan credenciales DIAN o certificado para transmisión SOAP en vivo, queda listo en contingencia/cola
        if not signed or not software_id or config.get("skip_remote_api"):
            return FiscalEmitResult(
                ok=True,
                provider_mode="DIAN_DIRECT",
                status="CONTINGENCY" if not signed else "SENT",
                full_number=doc.full_number,
                cufe=cufe,
                qr_content=qr_url,
                xml_content=xml_str,
                government_response={
                    "signed_xades": signed,
                    "environment": env,
                    "soap_action": soap_action,
                    "message": (
                        "XML UBL 2.1 generado y firmado localmente (listo para transmisión SOAP DIAN)."
                        if signed
                        else "XML UBL 2.1 + CUFE generados. Sube tu certificado .p12 y Software ID para firmar y transmitir directamente a la DIAN."
                    ),
                },
            )

        endpoint = DIAN_WSDL_PRODUCTION if env == "PRODUCTION" else DIAN_WSDL_SANDBOX
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(
                    endpoint,
                    headers={
                        "Content-Type": f'application/soap+xml;charset=UTF-8;action="http://wcf.dian.colombia/IWcfDianCustomerServices/{soap_action}"',
                    },
                    content=soap_xml.encode("utf-8"),
                )
                body_text = resp.text[:4000]
                is_valid = resp.status_code == 200 and (
                    "<b:IsValid>true</b:IsValid>" in body_text or "ZipKey" in body_text
                )
                return FiscalEmitResult(
                    ok=is_valid,
                    provider_mode="DIAN_DIRECT",
                    status="ACCEPTED" if is_valid else ("SENT" if resp.status_code == 200 else "QUEUED"),
                    full_number=doc.full_number,
                    cufe=cufe,
                    qr_content=qr_url,
                    xml_content=xml_str,
                    government_response={
                        "http_status": resp.status_code,
                        "soap_action": soap_action,
                        "raw_excerpt": body_text[:1000],
                    },
                    error_message=None if is_valid else f"Respuesta DIAN HTTP {resp.status_code}",
                )
        except Exception as exc:
            # Contingencia: nunca bloquear el POS si DIAN no responde
            return FiscalEmitResult(
                ok=False,
                provider_mode="DIAN_DIRECT",
                status="CONTINGENCY",
                full_number=doc.full_number,
                cufe=cufe,
                qr_content=qr_url,
                xml_content=xml_str,
                government_response={"signed_xades": signed, "soap_action": soap_action},
                error_message=f"DIAN temporalmente inaccesible (guardado en contingencia para reintento): {exc}",
            )
