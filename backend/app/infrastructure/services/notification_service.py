import uuid
from typing import Any, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models.saas_platform import Notification
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole


async def emit_business_notification(
    db: AsyncSession,
    business_id: uuid.UUID,
    category: str,
    title: str,
    message: str,
    severity: str = "info",
    link_url: Optional[str] = None,
    payload: Optional[dict[str, Any]] = None,
    target_user_id: Optional[uuid.UUID] = None,
) -> list[Notification]:
    """Crea notificaciones persistentes para el dueño (o usuario específico) de una sede."""
    recipient_ids: list[uuid.UUID] = []
    if target_user_id:
        recipient_ids = [target_user_id]
    else:
        owners = (
            await db.execute(
                select(BusinessUser.user_id).where(
                    BusinessUser.business_id == business_id,
                    BusinessUser.role == BusinessRole.OWNER,
                )
            )
        ).scalars().all()
        recipient_ids = list({uid for uid in owners})

    created: list[Notification] = []
    for uid in recipient_ids:
        n = Notification(
            user_id=uid,
            business_id=business_id,
            category=category,
            severity=severity,
            title=title[:160],
            message=message,
            link_url=link_url,
            payload=payload or {},
            is_read=False,
        )
        db.add(n)
        created.append(n)
    return created
