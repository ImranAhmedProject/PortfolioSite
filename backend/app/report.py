import asyncio, sys
from . import main  # noqa: F401  (must load before tools)
from .tools import audit, markdown

data = asyncio.run(audit())
print(markdown(data))
sys.exit(any(i["problem"].startswith("HTTP") for i in data["issues"]))
