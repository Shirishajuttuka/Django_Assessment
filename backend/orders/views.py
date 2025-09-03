from decimal import Decimal
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.http import HttpResponse
from cart.models import Cart, CartItem
from .models import Order, OrderItem
from .serializers import OrderSerializer
from .tasks import send_order_confirmation
from .pdf import build_receipt_pdf

class OrderListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by("-created_at").prefetch_related("items", "items__product")

    def create(self, request, *args, **kwargs):
        user = request.user
        cart, _ = Cart.objects.get_or_create(user=user)
        items = cart.items.select_related("product").all()
        if not items:
            return Response({"detail":"Cart is empty"}, status=status.HTTP_400_BAD_REQUEST)

        order = Order.objects.create(user=user, total_amount=Decimal("0.00"))
        total = Decimal("0.00")
        for ci in items:
            OrderItem.objects.create(
                order=order,
                product=ci.product,
                quantity=ci.quantity,
                price=ci.product.price
            )
            total += ci.product.price * ci.quantity

        order.total_amount = total
        order.status = "created"
        order.save()

        # Clear cart
        items.delete()

        # Async confirmation
        send_order_confirmation.delay(user.email or "example@example.com", order.id, str(total))

        ser = OrderSerializer(order)
        return Response(ser.data, status=status.HTTP_201_CREATED)

class OrderReceiptPdfView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer
    queryset = Order.objects.all()

    def retrieve(self, request, *args, **kwargs):
        order = self.get_object()
        if order.user != request.user and not request.user.is_staff:
            return Response(status=status.HTTP_403_FORBIDDEN)
        pdf = build_receipt_pdf(order)
        resp = HttpResponse(pdf, content_type="application/pdf")
        resp["Content-Disposition"] = f'inline; filename="order_{order.id}_receipt.pdf"'
        return resp
