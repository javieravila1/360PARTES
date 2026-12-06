import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.core.security import get_password_hash

async def seed():
    async with AsyncSessionLocal() as db:
        admin_email = "admin@360partes.com"
        admin_pass = "AdminPassword123!"
        
        # Check if exists
        result = await db.execute(select(User).where(User.email == admin_email))
        user = result.scalar()
        
        if not user:
            user = User(
                email=admin_email,
                hashed_password=get_password_hash(admin_pass),
                first_name="Super",
                last_name="Admin",
                global_role=UserRoleGlobal.SUPERADMIN,
            )
            db.add(user)
            await db.commit()
            await db.refresh(user)
            print(f"SuperAdmin {admin_email} created successfully!")
        else:
            if user.global_role != UserRoleGlobal.SUPERADMIN:
                user.global_role = UserRoleGlobal.SUPERADMIN
                await db.commit()
                print(f"User {admin_email} promoted to SUPERADMIN!")
            else:
                print(f"SuperAdmin {admin_email} already exists!")

        # Asegurar que el admin no se quede atascado si no hay negocios, pero dejar que el usuario cree su primer negocio.
        pass

if __name__ == "__main__":
    asyncio.run(seed())
