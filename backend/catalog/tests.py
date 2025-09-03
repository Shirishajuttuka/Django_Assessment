import pytest
from django.urls import reverse
from rest_framework.test import APIClient

@pytest.mark.django_db
def test_product_crud_permissions(django_user_model):
    c = APIClient()
    # create users
    creator = django_user_model.objects.create_user(username="bob", password="Pass12345")
    other = django_user_model.objects.create_user(username="eve", password="Pass12345")
    admin = django_user_model.objects.create_user(username="admin", password="Pass12345", is_staff=True)

    # creator login
    r = c.post(reverse("login"), {"username":"bob","password":"Pass12345"}, format="json")
    token = r.data["access"]; c.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    # create category
    # need admin for category create
    c.credentials()
    r = c.post(reverse("login"), {"username":"admin","password":"Pass12345"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    cat = c.post("/api/categories/", {"name":"Electronics","slug":"electronics"}, format="json").data
    # back to creator
    r = c.post(reverse("login"), {"username":"bob","password":"Pass12345"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    prod = c.post("/api/products/", {"name":"Phone","price":"499.00","category_id":cat["id"]}, format="json").data
    # other cannot edit
    r = c.post(reverse("login"), {"username":"eve","password":"Pass12345"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    assert c.patch(f"/api/products/{prod['id']}/", {"price":"599.00"}, format="json").status_code == 403
    # admin can edit
    r = c.post(reverse("login"), {"username":"admin","password":"Pass12345"}, format="json")
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    assert c.patch(f"/api/products/{prod['id']}/", {"price":"579.00"}, format="json").status_code == 200
