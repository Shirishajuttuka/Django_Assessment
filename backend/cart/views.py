from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer

def get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart

class CartView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer

    def get_object(self):
        return get_or_create_cart(self.request.user)

class CartItemListCreate(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartItemSerializer

    def get_queryset(self):
        cart = get_or_create_cart(self.request.user)
        return CartItem.objects.filter(cart=cart).select_related("product")

    def perform_create(self, serializer):
        cart = get_or_create_cart(self.request.user)
        item, created = CartItem.objects.get_or_create(cart=cart, product=serializer.validated_data["product"])
        if not created:
            item.quantity += serializer.validated_data.get("quantity", 1)
            item.save()
        else:
            item.quantity = serializer.validated_data.get("quantity", 1)
            item.save()

class CartItemDetail(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartItemSerializer

    def get_queryset(self):
        cart = get_or_create_cart(self.request.user)
        return CartItem.objects.filter(cart=cart).select_related("product")
