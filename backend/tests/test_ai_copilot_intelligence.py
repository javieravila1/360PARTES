import ast
from pathlib import Path


AI_COPILOT_PATH = (
    Path(__file__).resolve().parents[1]
    / "app"
    / "infrastructure"
    / "web"
    / "api"
    / "endpoints"
    / "ai_copilot.py"
)
CONFIG_PATH = Path(__file__).resolve().parents[1] / "app" / "core" / "config.py"


def _load_pure_ai_helpers():
    """Executes only the pure URL/provider helper functions from ai_copilot.py without DB imports."""
    src = AI_COPILOT_PATH.read_text(encoding="utf-8")
    tree = ast.parse(src)
    wanted = {
        "_is_local_ai_endpoint",
        "_resolve_ai_provider_label",
        "_build_chat_completions_url",
    }
    ns: dict = {}
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name in wanted:
            mod = ast.Module(body=[node], type_ignores=[])
            exec(compile(mod, str(AI_COPILOT_PATH), "exec"), ns)
    return ns


def test_ai_provider_helpers_support_groq_and_native_ollama():
    helpers = _load_pure_ai_helpers()
    is_local = helpers["_is_local_ai_endpoint"]
    label = helpers["_resolve_ai_provider_label"]
    build_url = helpers["_build_chat_completions_url"]

    assert is_local("http://127.0.0.1:11434/v1") is True
    assert is_local("http://ollama:11434/v1") is True
    assert is_local("http://100.64.0.12:8000/v1") is True
    assert is_local("https://api.groq.com/openai/v1") is False

    assert label("http://localhost:11434/v1") == "OLLAMA/LOCAL"
    assert label("http://192.168.1.50:8000/v1") == "IA LOCAL"
    assert label("https://api.groq.com/openai/v1") == "GROQ"
    assert label("https://api.openai.com/v1") == "OPENAI"

    assert build_url("https://api.groq.com/openai/v1") == "https://api.groq.com/openai/v1/chat/completions"
    assert build_url("http://localhost:11434/v1/") == "http://localhost:11434/v1/chat/completions"
    assert build_url("http://localhost:11434/v1/chat/completions") == "http://localhost:11434/v1/chat/completions"


def test_ai_copilot_exposes_deep_diagnostics_context_and_anti_repetition():
    src = AI_COPILOT_PATH.read_text(encoding="utf-8")
    cfg_src = CONFIG_PATH.read_text(encoding="utf-8")
    ast.parse(src)
    ast.parse(cfg_src)

    assert "AI_BASE_URL" in cfg_src
    assert "ai_base_url" in src
    assert "current_route" in src and "current_page_label" in src
    assert "diagnose_profit_and_margins" in src
    assert "forecast_restock_needs" in src
    assert "detect_business_anomalies" in src
    assert "frequency_penalty" in src and "presence_penalty" in src
    assert "provider_label" in src
