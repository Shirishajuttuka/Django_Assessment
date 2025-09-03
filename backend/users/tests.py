import pytest
from django.urls import reverse
from rest_framework.test import APIClient

@pytest.mark.django_db
def test_register_and_login():
    c = APIClient()
    r = c.post(reverse("register"), {"username":"alice","password":"SuperSecret123"} , format="json")
    assert r.status_code == 201
    r = c.post(reverse("login"), {"username":"alice","password":"SuperSecret123"}, format="json")
    assert r.status_code == 200
    assert "access" in r.data
