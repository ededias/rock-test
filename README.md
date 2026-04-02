# E-commerce Catalog

A product catalog with authentication built with Laravel (API) + React (SPA) + MySQL, containerized with Docker.

## Architecture

| Service | Tech | URL |
|---------|------|-----|
| Backend API | Laravel 13 + PHP 8.3-FPM + Nginx | http://localhost:8000 |
| Frontend SPA | React 18 + Vite + Material UI | http://localhost:5173 |
| Database | MySQL 8.0 | localhost:3306 |

## Prerequisites

- [Docker Engine](https://docs.docker.com/engine/install/) + Docker Compose v2
- Git

## First-time Setup

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd rock-test

# 2. Copy the environment file
cp .env.example .env

# 3. Build and start all containers
docker compose up -d --build

# 4. Generate the application key
docker compose exec app php artisan key:generate

# 5. Run migrations and seed the database
docker compose exec app php artisan migrate --seed
```

## Accessing the Application

- **Frontend:** http://localhost:5173
- **API:** http://localhost:8000/api
- **Default user:** `test@example.com` / `Password1`

## Stopping the Application

```bash
# Stop containers (data preserved)
docker compose down

# Stop containers and delete database volume
docker compose down -v
```

## API Endpoints

All responses are JSON. Authenticated endpoints require the header:
```
Authorization: Bearer <token>
```

---

### Authentication

#### `POST /api/register`
Register a new user.

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password1",
  "password_confirmation": "Password1"
}
```

**Response `201`:**
```json
{
  "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
  "token": "1|abc123..."
}
```

---

#### `POST /api/login`
Authenticate and receive a token.

**Request body:**
```json
{
  "email": "john@example.com",
  "password": "Password1"
}
```

**Response `200`:**
```json
{
  "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
  "token": "1|abc123..."
}
```

**Response `401`** — invalid credentials.

---

#### `POST /api/logout` 🔒
Revoke the current token.

**Response `204`** — no content.

---

### Products

#### `GET /api/products`
List products with pagination.

**Query parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | integer | Page number (default: `1`) |
| `per_page` | integer | Items per page, max `100` (default: `15`) |
| `category` | integer | Filter by category ID |
| `search` | string | Search by name or description |

**Response `200`:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Product Name",
      "description": "Product description",
      "price": "49.99",
      "image_url": "https://example.com/image.jpg",
      "category": { "id": 2, "name": "Electronics" },
      "created_at": "2026-04-01T00:00:00.000000Z"
    }
  ],
  "links": { "first": "...", "last": "...", "prev": null, "next": "..." },
  "meta": {
    "current_page": 1,
    "last_page": 5,
    "per_page": 15,
    "total": 72
  }
}
```

---

#### `GET /api/products/{id}`
Get a single product.

**Response `200`:**
```json
{
  "data": {
    "id": 1,
    "name": "Product Name",
    "description": "Product description",
    "price": "49.99",
    "image_url": "https://example.com/image.jpg",
    "category": { "id": 2, "name": "Electronics" },
    "created_at": "2026-04-01T00:00:00.000000Z"
  }
}
```

**Response `404`** — product not found.

---

#### `POST /api/products` 🔒
Create a product.

**Request body:**
```json
{
  "name": "Product Name",
  "description": "Optional description",
  "price": 49.99,
  "category_id": 2,
  "image_url": "https://example.com/image.jpg"
}
```

| Field | Required | Rules |
|-------|----------|-------|
| `name` | ✅ | string, max 255 |
| `description` | ❌ | string |
| `price` | ✅ | numeric, min 0 |
| `category_id` | ✅ | must exist in `categories` |
| `image_url` | ❌ | valid URL, max 2048 chars |

**Response `201`** — created product (same shape as `GET /api/products/{id}`).

**Response `422`** — validation errors.

---

#### `PUT /api/products/{id}` 🔒
#### `PATCH /api/products/{id}` 🔒
Update a product. All fields are optional — only sent fields are updated.

**Request body** (any subset of fields):
```json
{
  "name": "Updated Name",
  "price": 59.99
}
```

**Response `200`** — updated product.

**Response `404`** — product not found.

**Response `422`** — validation errors.

---

#### `DELETE /api/products/{id}` 🔒
Delete a product.

**Response `204`** — no content.

**Response `404`** — product not found.

---

### Categories

#### `GET /api/categories`
List all categories ordered by name.

**Response `200`:**
```json
{
  "data": [
    { "id": 1, "name": "Books" },
    { "id": 2, "name": "Electronics" }
  ]
}
```

---

#### `POST /api/categories` 🔒
Create a category.

**Request body:**
```json
{
  "name": "New Category"
}
```

| Field | Required | Rules |
|-------|----------|-------|
| `name` | ✅ | string, max 255, unique |

**Response `201`:**
```json
{
  "data": { "id": 3, "name": "New Category" }
}
```

**Response `422`** — validation errors.

---

#### `PUT /api/categories/{id}` 🔒
#### `PATCH /api/categories/{id}` 🔒
Update a category.

**Request body:**
```json
{
  "name": "Updated Name"
}
```

**Response `200`** — updated category.

**Response `404`** — category not found.

**Response `422`** — validation errors (e.g. name already taken).

---

#### `DELETE /api/categories/{id}` 🔒
Delete a category.

**Response `204`** — no content.

**Response `404`** — category not found.

## Architecture Patterns

- **Repository Pattern** — `app/Repositories/` handles all database queries
- **Service Layer** — `app/Services/` encapsulates business logic
- **API Resources** — `app/Http/Resources/` standardizes JSON responses

## Running Tests

```bash
docker compose exec app php artisan test --compact
```

## Local Development (without Docker)

```bash
# Requires PHP 8.3, Composer, Node 20, MySQL
composer install
cp .env.example .env
php artisan key:generate
# Update .env: DB_HOST=127.0.0.1, set your MySQL credentials
php artisan migrate --seed
php artisan serve

# In another terminal
cd frontend
npm install
npm run dev
```
