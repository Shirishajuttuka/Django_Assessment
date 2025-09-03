from django.urls import path
from .views import CreateIntentView, ConfirmPaymentView

urlpatterns = [
    path("payments/stripe/intent/", CreateIntentView.as_view() , name="stripe-intent"),
    path("payments/stripe/confirm/", ConfirmPaymentView.as_view(), name="stripe-confirm"),
]
