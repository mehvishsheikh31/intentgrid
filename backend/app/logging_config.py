"""Simple structured logs with emails and phone numbers hidden (step 8.3)."""
import logging
import re

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
PHONE_RE = re.compile(r"(?<![\w.:-])\+?\d[\d ()-]{8,}\d(?![\w.:-])")


def scrub(text: str) -> str:
    return PHONE_RE.sub("[phone]", EMAIL_RE.sub("[email]", text))


class SafeFormatter(logging.Formatter):
    def __init__(self) -> None:
        super().__init__("%(asctime)s level=%(levelname)s logger=%(name)s %(message)s")

    def formatMessage(self, record):
        record.message = scrub(record.message)
        return super().formatMessage(record)

    def formatException(self, exc_info):
        return scrub(super().formatException(exc_info))


def setup_logging() -> None:
    root = logging.getLogger()
    if not any(h.get_name() == "intentgrid" for h in root.handlers):
        handler = logging.StreamHandler()
        handler.set_name("intentgrid")
        handler.setFormatter(SafeFormatter())
        root.addHandler(handler)
    root.setLevel(logging.INFO)
    for handler in logging.getLogger("uvicorn").handlers:
        handler.setFormatter(SafeFormatter())
    # uvicorn's access log prints query strings (search text); ours prints the path only.
    logging.getLogger("uvicorn.access").disabled = True
    # HTTP clients log full URLs at INFO, which would expose the Discord webhook.
    for name in ("httpx", "httpcore", "httpx2", "httpcore2"):
        logging.getLogger(name).setLevel(logging.WARNING)
