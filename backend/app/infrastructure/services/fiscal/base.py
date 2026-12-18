from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


@dataclass
class FiscalLineItem:
    code: str
    name: str
    quantity: float
    unit_price: float
    tax_rate: float = 19.0
    discount: float = 0.0
    unit_code: str = "94"  # UNECE / DIAN unit (94 = Unidad)
    factus_unit_measure_id: int = 70  # 70 = Unidad en Factus
    is_excluded: bool = False


@dataclass
class FiscalDocumentInput:
    doc_type: str  # INVOICE | CREDIT_NOTE | DEBIT_NOTE | SUPPORT_DOC
    prefix: str
    number: int
    full_number: str
    issue_date: str  # YYYY-MM-DD
    issue_time: str  # HH:MM:SS-05:00
    currency: str = "COP"
    subtotal: float = 0.0
    discount: float = 0.0
    tax_amount: float = 0.0
    total: float = 0.0
    payment_method_code: str = "10"  # 10=Efectivo, 47=Transferencia, 48=Tarjeta Crédito, 49=Débito
    payment_form_code: str = "1"  # 1=Contado, 2=Crédito
    observation: str = ""
    reference_code: str = ""
    # Emisor
    issuer_nit: str = ""
    issuer_dv: str = ""
    issuer_name: str = ""
    issuer_email: str = ""
    issuer_address: str = ""
    issuer_city_code: str = "11001"
    issuer_tax_regime: str = "48"
    # Adquiriente / Cliente (o Proveedor en Documento Soporte)
    customer_doc_type: str = "13"  # 13=CC, 31=NIT
    customer_doc_id: str = "222222222222"
    customer_dv: str = ""
    customer_name: str = "Consumidor Final"
    customer_email: str = "consumidor@final.co"
    customer_phone: str = ""
    customer_address: str = "Colombia"
    customer_municipality_code: str = "11001"
    customer_factus_municipality_id: int = 980
    customer_person_type: str = "2"  # 1=Jurídica, 2=Natural
    # Resolución / Rango
    resolution_number: str = ""
    range_from: int = 1
    range_to: int = 5000
    valid_from: str = ""
    valid_to: str = ""
    technical_key: str = ""
    external_range_id: Optional[int] = None
    # Referencia para Nota Crédito / Débito
    referenced_full_number: Optional[str] = None
    referenced_cufe: Optional[str] = None
    referenced_issue_date: Optional[str] = None
    referenced_external_id: Optional[str] = None
    correction_concept_code: str = "2"  # 2 = Anulación de factura electrónica
    items: List[FiscalLineItem] = field(default_factory=list)


@dataclass
class FiscalEmitResult:
    ok: bool
    provider_mode: str
    status: str  # ACCEPTED | SENT | QUEUED | CONTINGENCY | REJECTED
    full_number: str
    cufe: Optional[str] = None
    qr_content: Optional[str] = None
    xml_content: Optional[str] = None
    external_id: Optional[str] = None
    pdf_url: Optional[str] = None
    government_response: Dict[str, Any] = field(default_factory=dict)
    error_message: Optional[str] = None
    updated_tokens: Optional[Dict[str, Any]] = None


class FiscalProviderAdapter(ABC):
    provider_mode: str = "NONE"

    @abstractmethod
    async def emit_document(
        self,
        doc: FiscalDocumentInput,
        config: Dict[str, Any],
    ) -> FiscalEmitResult:
        """Emite un documento electrónico (FE, NC, ND o Documento Soporte)."""
