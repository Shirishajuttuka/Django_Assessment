from django.urls import path
from .views import OrderListCreateView, OrderReceiptPdfView

urlpatterns = [
    path("orders/", OrderListCreateView.as_view(), name="orders"),
    path("orders/<int:pk>/receipt/", OrderReceiptPdfView.as_view(), name="order-receipt"),
]
