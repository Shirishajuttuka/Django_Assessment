from django.urls import path
from .views import CartView, CartItemListCreate, CartItemDetail

urlpatterns = [
    path("cart/", CartView.as_view(), name="cart"),
    path("cart/items/", CartItemListCreate.as_view(), name="cart-items"),
    path("cart/items/<int:pk>/", CartItemDetail.as_view(), name="cart-item-detail"),
]
