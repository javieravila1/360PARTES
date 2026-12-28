from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core.config import settings
from app.core.rls import register_rls_session_hooks

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True,
    pool_size=12,
    max_overflow=10,
    pool_pre_ping=True,
)

AsyncSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

register_rls_session_hooks(AsyncSessionLocal.kw.get("sync_session_class") or AsyncSession.sync_session_class)


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            session.info.pop("rls_ctx", None)

