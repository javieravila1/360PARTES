from __future__ import annotations

import re
from typing import Any, Mapping

_VAR_PATTERN = re.compile(r"\{([a-zA-Z0-9_]+)\}")


def render_message_template(template: str, variables: Mapping[str, Any]) -> str:
    """
    Reemplaza de forma segura placeholders {variable} en plantillas de WhatsApp y correo.
    Variables desconocidas o vacías se reemplazan por cadena vacía sin lanzar KeyError.
    """
    if not template:
        return ""

    def _replace(match: re.Match[str]) -> str:
        key = match.group(1)
        val = variables.get(key)
        if val is None:
            return ""
        return str(val)

    return _VAR_PATTERN.sub(_replace, template).strip()
