from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings

@shared_task
def send_order_confirmation(email, order_id, total):
    send_mail(
        subject=f"{settings.SITE_NAME} - Order #{order_id} Confirmation",
        message=f"Thanks for your order #{order_id}! Total: {total}",
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )
