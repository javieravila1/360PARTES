import uuid
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models.document_sequence import DocumentSequence

DEFAULT_PREFIXES = {
    "SALE": "FAC-",
    "CREDIT_NOTE": "NC-",
    "DEBIT_NOTE": "ND-",
    "PURCHASE": "COM-",
    "SUPPORT_DOC": "DS-",
}


async def next_document_number(
    db: AsyncSession,
    business_id: uuid.UUID,
    doc_type: str = "SALE",
    default_prefix: Optional[str] = None,
) -> tuple[str, int]:
    """
    Obtiene el siguiente número secuencial atómico usando SELECT ... FOR UPDATE
    para evitar colisiones bajo concurrencia.
    """
    dtype = (doc_type or "SALE").upper()
    stmt = (
        select(DocumentSequence)
        .where(DocumentSequence.business_id == business_id, DocumentSequence.doc_type == dtype)
        .with_for_update()
    )
    seq = (await db.execute(stmt)).scalar_one_or_none()

    if not seq:
        seq = DocumentSequence(
            business_id=business_id,
            doc_type=dtype,
            prefix=default_prefix or DEFAULT_PREFIXES.get(dtype, "DOC-"),
            current_number=0,
            padding=5,
            is_active=True,
        )
        db.add(seq)
        await db.flush()

    next_num = int(seq.current_number or 0) + 1
    if seq.range_from and next_num < seq.range_from:
        next_num = int(seq.range_from)
    if seq.range_to and next_num > seq.range_to:
        raise ValueError(f"Se alcanzó el rango máximo ({seq.range_to}) del consecutivo {seq.prefix}")

    seq.current_number = next_num
    pad = max(1, min(10, int(seq.padding or 5)))
    formatted = f"{seq.prefix or ''}{str(next_num).zfill(pad)}"
    return formatted, next_num
