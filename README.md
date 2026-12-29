# ShopEase — Full-Stack E-Commerce Platform

Full-stack E-Commerce Platform built with **Java 17, Spring Boot 3, Spring Security (JWT + Role-Based Authorization), Spring Data JPA, MySQL, React.js, and Axios**.

## Architecture & Highlights
- **Product Catalog & Shopping Cart:** Category filtering, live search, real-time stock tracking, persistent cart items.
- **Role-Based Authorization (`CUSTOMER` / `ADMIN`):** Enforced at the Spring Security REST API layer (`@PreAuthorize("hasRole('ADMIN')")` + URL matchers) with stateless JWT tokens.
- **Admin Dashboard:** Dedicated admin views for Product CRUD, Category CRUD, Order status updates, and store KPIs.
- **Transactional Checkout Flow (`@Transactional`):** Atomically verifies inventory, decrements product stock, creates normalized `orders` and `order_items` records, and clears `cart_items` (full rollback on stock shortage).
- **Database Support:** MySQL (`--spring.profiles.active=mysql` / `docker-compose.yml`) plus zero-config H2 MySQL-compatibility mode for instant cloud demo deployment.

## Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@shopease.com` | `Customer@123` |
| Admin | `admin@shopease.com` | `Admin@123` |

## REST API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/categories`, `GET /api/products`, `GET /api/products/{id}`
- `GET/POST/PUT/DELETE /api/cart` — Authenticated cart management
- `POST /api/orders/checkout`, `GET /api/orders/my` — Transactional order checkout & history
- `GET/POST/PUT/DELETE /api/admin/products`, `/api/admin/categories`, `GET /api/admin/orders`, `PATCH /api/admin/orders/{id}/status`, `GET /api/admin/stats`

## Run Locally
### With Docker Compose (Full Stack + MySQL)
```bash
docker compose up --build
```
Open `http://localhost:8081`.

### Separately (Dev Mode)
```bash
# Backend
cd backend && mvn spring-boot:run

# Frontend
cd frontend && npm install && npm run dev
```

## One-Click Cloud Deployment (Render)
Includes a multi-stage `Dockerfile` and `render.yaml` Blueprint. Connect this repository on [Render](https://render.com) as a **Blueprint** or **Docker Web Service** to deploy both the Spring Boot backend and React storefront under a single public URL.
