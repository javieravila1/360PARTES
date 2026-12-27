import asyncio
from typing import Optional
from fastapi import WebSocket


class ConnectionManager:
    """
    Gestor WebSocket multi-worker sincronizado mediante PostgreSQL LISTEN/NOTIFY
    con aislamiento estricto por tenant/negocio.
    """

    CHANNEL = "ws_broadcast"
    MAX_CONNECTIONS = 1000

    def __init__(self):
        # Mapa websocket -> conjunto de business_id permitidos (None = SuperAdmin, recibe todo)
        self.active_connections: dict[WebSocket, Optional[set[str]]] = {}
        self._listener_task: Optional[asyncio.Task] = None
        self._pg_conn = None
        self._running = False

    async def connect(
        self,
        websocket: WebSocket,
        allowed_business_ids: Optional[set[str]] = None,
    ) -> bool:
        if len(self.active_connections) >= self.MAX_CONNECTIONS:
            await websocket.close(code=1013)
            return False
        await websocket.accept()
        self.active_connections[websocket] = allowed_business_ids
        return True

    def disconnect(self, websocket: WebSocket):
        self.active_connections.pop(websocket, None)

    async def broadcast_local(self, message: str):
        stale: list[WebSocket] = []
        msg_str = str(message)
        for connection, allowed_ids in list(self.active_connections.items()):
            # Aislamiento multi-tenant: solo enviar eventos del negocio autorizado (o SuperAdmin)
            if allowed_ids is not None and msg_str != "all" and msg_str not in allowed_ids:
                continue
            try:
                await connection.send_text(msg_str)
            except Exception:
                stale.append(connection)
        for conn in stale:
            self.disconnect(conn)

    async def start_listener(self, database_url: str):
        if self._running or "postgresql" not in (database_url or ""):
            return
        self._running = True
        dsn = database_url.replace("postgresql+asyncpg://", "postgresql://")
        self._listener_task = asyncio.create_task(self._listen_loop(dsn))

    async def _listen_loop(self, dsn: str):
        import asyncpg

        while self._running:
            conn = None
            try:
                conn = await asyncpg.connect(dsn)
                self._pg_conn = conn

                def _on_notify(_connection, _pid, _channel, payload):
                    asyncio.create_task(self.broadcast_local(str(payload)))

                await conn.add_listener(self.CHANNEL, _on_notify)
                while self._running and not conn.is_closed():
                    await asyncio.sleep(5)
            except asyncio.CancelledError:
                break
            except Exception:
                await asyncio.sleep(3)
            finally:
                if conn and not conn.is_closed():
                    try:
                        await conn.close()
                    except Exception:
                        pass
                self._pg_conn = None

    async def stop_listener(self):
        self._running = False
        if self._listener_task:
            self._listener_task.cancel()
            try:
                await self._listener_task
            except Exception:
                pass
            self._listener_task = None

    async def broadcast(self, message: str):
        # Si el listener PG está activo, enviamos NOTIFY para que TODOS los workers reciban el evento
        if self._running:
            try:
                from sqlalchemy import text
                from app.core.database import engine

                async with engine.begin() as conn:
                    await conn.execute(
                        text("SELECT pg_notify(:ch, :msg)"),
                        {"ch": self.CHANNEL, "msg": str(message)[:7500]},
                    )
                return
            except Exception:
                pass
        await self.broadcast_local(message)


manager = ConnectionManager()
