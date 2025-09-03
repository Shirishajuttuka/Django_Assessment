# Minimal E-commerce App (Django REST + React + Docker)

A compact, production-style e-commerce sample featuring:

- **Backend**: Django 5 + DRF + SimpleJWT, Postgres, Redis, Celery
- **Auth**: Registration/Login with JWT
- **Catalog**: Products & Categories (list/detail), creator can edit/delete; admin can manage all
- **Cart**: Add/Update/Remove items
- **Orders**: Checkout & order history
- **Payments**: Mock Stripe flow (create/confirm intent)
- **Async**: Celery task to send order confirmation email
- **PDF**: Receipt PDF generation endpoint
- **Frontend**: React + Vite, polished minimal UI
- **Tests**: Basic API tests
- **Docker**: `docker-compose` for dev

---

## Manual Setup (without Docker)

### Prereqs
- Python 3.11+
- Node 18+
- Postgres + Redis running locally (or adjust env)
- Create a `.env` at repo root from `.env.example`

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # (Windows: .venv\Scripts\activate)
pip install -U pip
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser  # optional (admin role: is_staff=True)
python manage.py runserver 0.0.0.0:8000
```

### Celery
In another terminal:
```bash
cd backend
source .venv/bin/activate
celery -A core worker -l info
# (Optional) Celery beat:
celery -A core beat -l info
```

### Frontend
```bash
cd frontend
npm install
npm run dev  # http://localhost:5173
```

---

## Docker Setup
```bash
# from repo root
cp .env.example .env   # adjust if needed
docker compose up --build
```
- **Frontend**: http://localhost:5173
- **API**: http://localhost:8000/api
- **Swagger/OpenAPI**: http://localhost:8000/api/schema/swagger-ui/

Initialize DB (first run):
```bash
docker compose exec web python manage.py migrate
docker compose exec web python manage.py createsuperuser
```

---

## API Docs & Postman
- Live docs: `/api/schema/swagger-ui/`
- Postman collection: `postman/minimart.postman_collection.json`

Key endpoints (prefix `/api/`):
- `auth/register/`, `auth/login/`
- `products/`, `products/<id>/`
- `categories/`, `categories/<id>/`
- `cart/` (GET current), `cart/items/` (POST add), `cart/items/<id>/` (PATCH/DELETE)
- `orders/` (POST place, GET history), `orders/<id>/receipt/` (GET PDF)
- `payments/stripe/intent/` (POST), `payments/stripe/confirm/` (POST)

---

## Tests
```bash
cd backend
pytest -q
```

---

## Notes
- Email uses console backend by default.
- Stripe is mocked; swap in real keys & intent calls if desired.
- The React app expects `VITE_API_BASE` (see `.env.example`).

Happy hacking!
