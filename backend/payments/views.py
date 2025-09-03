from rest_framework import views, permissions, status
from rest_framework.response import Response
from orders.models import Order

class CreateIntentView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        amount = request.data.get("amount")
        order_id = request.data.get("order_id")
        # In real stripe, create a PaymentIntent and return client_secret
        return Response({"client_secret":"mock_client_secret", "order_id": order_id, "amount": amount})

class ConfirmPaymentView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        order_id = request.data.get("order_id")
        try:
            order = Order.objects.get(id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        order.status = "paid"
        order.save()
        return Response({"status":"succeeded"})
