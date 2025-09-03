import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

@pytest.mark.django_db
def test_cart_to_order_flow():
    c = APIClient()
    U = get_user_model()
    user = U.objects.create_user(username="buyer", password="Pass12345")
    admin = U.objects.create_user(username="admin", password="Pass12345", is_staff=True)
    # login admin to create category/product
    r = c.post(reverse("login"), {"username":"admin","password":"Pass12345"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    cat = c.post("/api/categories/", {"name":"Books","slug":"books"}, format="json").data
    prod = c.post("/api/products/", {"name":"Novel","price":"10.00","category_id":cat["id"]}, format="json").data
    # buyer add to cart
    r = c.post(reverse("login"), {"username":"buyer","password":"Pass12345"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    c.post("/api/cart/items/", {"product_id": prod["id"], "quantity": 2}, format="json")
    # place order
    r = c.post("/api/orders/", {}, format="json")
    assert r.status_code == 201
    assert r.data["total_amount"] == "20.00"
