import asyncio, os, smtplib, sys
from email.message import EmailMessage
from . import main  # noqa: F401  (must load before tools)
from .tools import audit, markdown

def send(text: str) -> bool:
    """Optional: only when SMTP_HOST, SMTP_USER, SMTP_PASSWORD and REPORT_TO are all set."""
    host, user, password, to = (os.getenv(k) for k in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "REPORT_TO"))
    if not (host and user and password and to): return False
    mail = EmailMessage()
    mail["Subject"], mail["From"], mail["To"] = "Site report", user, to
    mail.set_content(text)
    with smtplib.SMTP_SSL(host, int(os.getenv("SMTP_PORT") or 465), timeout=30) as smtp:
        smtp.login(user, password)
        smtp.send_message(mail)
    return True

if __name__ == "__main__":
    data = asyncio.run(audit())
    print(markdown(data))
    send(markdown(data))
    sys.exit(any(i["problem"].startswith("HTTP") for i in data["issues"]))
