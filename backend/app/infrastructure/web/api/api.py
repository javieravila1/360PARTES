from fastapi import APIRouter
from app.infrastructure.web.api.endpoints import (
    auth,
    businesses,
    brands,
    categories,
    products,
    sales,
    dashboard,
    payables,
    contacts,
    purchases,
    cash,
    files,
    debts,
    catalog,
    staff,
    superadmin,
    ai_copilot,
    settings_ops,
    geo,
    payments,
    fiscal,
    accounting,
    billing_webhooks,
    public_catalog,
    automations,
    commercial_docs,
    promotions,
    integrations,
    reports_bi,
    customer_portal,
    tenant_backup,
    public_signup,
    roles_admin,
)

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(businesses.router, prefix="/businesses", tags=["businesses"])
api_router.include_router(brands.router, prefix="/brands", tags=["brands"])
api_router.include_router(categories.router, prefix="/categories", tags=["categories"])
api_router.include_router(products.router, prefix="/products", tags=["products"])
api_router.include_router(sales.router, prefix="/sales", tags=["sales"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(payables.router, prefix="/payables", tags=["payables"])
api_router.include_router(contacts.router, prefix="/contacts", tags=["contacts"])
api_router.include_router(purchases.router, prefix="/purchases", tags=["purchases"])
api_router.include_router(cash.router, prefix="/cash", tags=["cash"])
api_router.include_router(files.router, prefix="/files", tags=["files"])
api_router.include_router(debts.router, prefix="/debts", tags=["debts"])
api_router.include_router(catalog.router, prefix="/catalog", tags=["catalog"])
api_router.include_router(staff.router, prefix="/staff", tags=["staff"])
api_router.include_router(superadmin.router, prefix="/superadmin", tags=["superadmin"])
api_router.include_router(roles_admin.router, prefix="/superadmin/roles", tags=["superadmin_roles"])
api_router.include_router(ai_copilot.router, prefix="/ai", tags=["ai"])
api_router.include_router(settings_ops.router, prefix="/settings", tags=["settings"])
api_router.include_router(geo.router, prefix="/geo", tags=["geo"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
api_router.include_router(fiscal.router, prefix="/fiscal", tags=["fiscal"])
api_router.include_router(accounting.router, prefix="/accounting", tags=["accounting"])
api_router.include_router(billing_webhooks.router, prefix="/billing", tags=["billing"])
api_router.include_router(public_catalog.router, prefix="/public", tags=["public_catalog"])
api_router.include_router(automations.router, prefix="/automations", tags=["automations"])
api_router.include_router(commercial_docs.router, prefix="/commercial-docs", tags=["commercial_docs"])
api_router.include_router(promotions.router, prefix="/promotions", tags=["promotions"])
api_router.include_router(integrations.router, prefix="/integrations", tags=["integrations"])
api_router.include_router(reports_bi.router, prefix="/reports-bi", tags=["reports_bi"])
api_router.include_router(customer_portal.router, prefix="/portal", tags=["customer_portal"])
api_router.include_router(tenant_backup.router, prefix="/tenant", tags=["tenant_backup"])
api_router.include_router(public_signup.router, prefix="/public/signup", tags=["public_signup"])








