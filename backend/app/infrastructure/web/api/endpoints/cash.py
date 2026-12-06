from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
import uuid

from app.core.database import get_db
from app.infrastructure.web.api.deps import get_current_business_id, get_current_user, require_access
from app.infrastructure.database.models.user import User
from app.application.dtos.cash_dto import (
    CashSessionOpenDTO,
    CashSessionCloseDTO,
    CashSessionResponseDTO,
    ExpenseCreateDTO,
    ExpenseUpdateDTO,
    ExpenseResponseDTO,
)
from app.application.use_cases.cash_service import CashService

router = APIRouter()

def get_cash_service(db: AsyncSession = Depends(get_db)) -> CashService:
    return CashService(db)

# ================= CAJA =================
@router.get("/sessions/current", response_model=Optional[CashSessionResponseDTO])
async def get_current_session(
    business_id: uuid.UUID = Depends(get_current_business_id),
    service: CashService = Depends(get_cash_service)
):
    return await service.get_current_session(business_id)

@router.get("/sessions", response_model=List[CashSessionResponseDTO])
async def get_all_sessions(
    business_id: uuid.UUID = Depends(get_current_business_id),
    service: CashService = Depends(get_cash_service)
):
    return await service.get_all_sessions(business_id)

@router.post("/sessions/open", response_model=CashSessionResponseDTO)
async def open_session(
    dto: CashSessionOpenDTO,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    service: CashService = Depends(get_cash_service)
):
    try:
        return await service.open_session(business_id, current_user, dto)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/sessions/{session_id}/close", response_model=CashSessionResponseDTO)
async def close_session(
    session_id: uuid.UUID,
    dto: CashSessionCloseDTO,
    business_id: uuid.UUID = Depends(get_current_business_id),
    service: CashService = Depends(get_cash_service)
):
    try:
        return await service.close_session(session_id, business_id, dto)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# ================= GASTOS =================
@router.get("/expenses", response_model=List[ExpenseResponseDTO])
async def read_expenses(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm=Depends(require_access("purchases_expenses", "expenses", "view")),
    service: CashService = Depends(get_cash_service)
):
    return await service.get_expenses(business_id)

@router.post("/expenses", response_model=ExpenseResponseDTO)
async def create_expense(
    dto: ExpenseCreateDTO,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm=Depends(require_access("purchases_expenses", "expenses", "create")),
    service: CashService = Depends(get_cash_service)
):
    return await service.create_expense(business_id, current_user, dto)

@router.put("/expenses/{expense_id}", response_model=ExpenseResponseDTO)
async def update_expense(
    expense_id: uuid.UUID,
    dto: ExpenseUpdateDTO,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm=Depends(require_access("purchases_expenses", "expenses", "edit")),
    service: CashService = Depends(get_cash_service)
):
    try:
        return await service.update_expense(business_id, expense_id, dto)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/expenses/{expense_id}", status_code=204)
async def delete_expense(
    expense_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm=Depends(require_access("purchases_expenses", "expenses", "delete")),
    service: CashService = Depends(get_cash_service)
):
    try:
        await service.delete_expense(business_id, expense_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
