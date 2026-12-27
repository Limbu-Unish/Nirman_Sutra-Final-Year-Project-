"""Minimal email sender. Uses SMTP when SMTP_HOST is set, otherwise logs the message (development)."""
import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

log = logging.getLogger("nirmansutra.email")


def send_email(to: str, subject: str, body: str) -> None:
    if not settings.SMTP_HOST:
        log.warning("SMTP_HOST is not set, so this email was NOT sent. Dev copy:\nTo: %s\nSubject: %s\n\n%s",
                    to, subject, body)
        return
    msg = EmailMessage()
    msg["From"], msg["To"], msg["Subject"] = settings.SMTP_FROM, to, subject
    msg.set_content(body)
    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as smtp:
            if settings.SMTP_STARTTLS:
                smtp.starttls()
            if settings.SMTP_USER:
                smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            smtp.send_message(msg)
    except Exception:  # runs in a background task: never crash the request, but do record it
        log.exception("Failed to send email to %s", to)


def send_password_reset_email(to: str, link: str) -> None:
    send_email(
        to,
        "Reset your NirmanSutra password",
        f"We received a request to reset your NirmanSutra password.\n\n"
        f"Open this link to choose a new password (valid for {settings.RESET_TOKEN_MINUTES} minutes, one use):\n{link}\n\n"
        f"If you did not ask for this, you can ignore this email. Your password will not change.",
    )
