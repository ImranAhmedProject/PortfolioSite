import asyncio, os, smtplib, sys
from email.message import EmailMessage
from .extras import CRONS
from .tools import audit, markdown

def kind_of(schedule: str) -> str:
    return next((k for k, c in CRONS.items() if c == schedule), "manual")

def should_send(kind: str, data: dict) -> bool:
    """Daily mail only for availability problems; weekly, monthly and manual runs always."""
    return kind != "daily" or any(i["problem"].startswith("HTTP") for i in data["issues"])

def send(text: str, kind: str = "manual") -> bool:
    """Optional: only when SMTP_HOST, SMTP_USER, SMTP_PASSWORD and REPORT_TO are all set."""
    host, user, password, to = (os.getenv(k) for k in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "REPORT_TO"))
    if not (host and user and password and to): return False
    mail = EmailMessage()
    mail["Subject"], mail["From"], mail["To"] = f"Site report ({kind})", user, to
    mail.set_content(text)
    with smtplib.SMTP_SSL(host, int(os.getenv("SMTP_PORT") or 465), timeout=30) as smtp:
        smtp.login(user, password)
        smtp.send_message(mail)
    return True

if __name__ == "__main__":
    kind = kind_of(os.getenv("SCHEDULE", ""))
    data = asyncio.run(audit())
    text = markdown(data).replace("# Site report", f"# Site report ({kind})", 1)
    print(text)
    if should_send(kind, data): send(text, kind)
    sys.exit(any(i["problem"].startswith("HTTP") for i in data["issues"]))
