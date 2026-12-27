import asyncio
import os
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.core.security import get_password_hash


async def seed():
    async with AsyncSessionLocal() as db:
        admin_email = os.getenv("SUPERADMIN_INITIAL_EMAIL", "admin@360partes.com").strip().lower()
        admin_pass = (os.getenv("SUPERADMIN_INITIAL_PASSWORD") or "").strip()

        result = await db.execute(select(User).where(User.email == admin_email))
        user = result.scalar()

        if not user:
            if not admin_pass:
                print(
                    f"[SEED SKIP] SuperAdmin {admin_email} no existe y SUPERADMIN_INITIAL_PASSWORD no está configurada."
                )
                return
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


if __name__ == "__main__":
    asyncio.run(seed())
