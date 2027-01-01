# NOVA Store — E-Commerce Web API + Storefront

A complete e-commerce solution built with **ASP.NET Core 11 (`net11.0`)**, **Entity Framework Core**, **SQL Server / SQLite**, **ASP.NET Identity + JWT**, and a polished, dependency-free **storefront SPA** served from `wwwroot`.

The API and storefront share one origin when you run the project — open the root URL to shop and `/swagger` to explore the API. The same frontend is also published to **GitHub Pages** (see [Live deployment](#live-deployment)).

---

## Live deployment

| What | Where | Notes |
|---|---|---|
| Storefront (static SPA) | **https://minakamel214.github.io/E-Commerce/** | Deployed by GitHub Actions from `wwwroot` |
| API + Swagger | Local: `http://localhost:5045` · Hosted: deploy to Railway (steps below) | Dockerfile included |

> **Preview mode:** until the repository variable `VITE_API_BASE_URL` points to a deployed API, the GitHub Pages build runs in **browser preview mode** — the full storefront, cart, checkout, reviews and admin dashboard work against an in-browser copy of the API (`wwwroot/js/demo-api.js`, data stored in `localStorage`). A banner on the page makes this clear. As soon as `VITE_API_BASE_URL` is set and the workflow is re-run, the hosted frontend talks to the real ASP.NET Core API instead.

---

## Features

### Backend
- **Catalog** — products & categories with DTO mapping, validation and category relation
- **Identity & JWT auth** — registration, login, role-based authorization (`Admin` / `User`), 7-day signed JWT tokens
- **Shopping cart** — per-user cart, cumulative stock validation, increment / decrement / remove
- **Orders** — checkout from cart with stock deduction, order history, admin status management
- **Order access control** — customers can only view their own orders; admins see all
- **Reviews** — one review per customer per product, star ratings (1–5), owner/admin delete
- **Automatic schema setup & seeding** — migrations applied on startup (SQL Server) or schema created from the model (SQLite); roles, default admin and demo catalog are seeded automatically
- **Swagger UI** with JWT Bearer authorization (enabled in every environment)
- **Configurable CORS** for a separately hosted frontend (`Cors:AllowedOrigins`)
- **Dual database provider** — SQL Server locally, SQLite for free container hosting (chosen automatically from the connection string)

### Frontend (`wwwroot/`)
- **Storefront** — hero, category chips, live search, sorting, product grid, quick-view modal
- **Product detail** — quantity stepper, stock badges, perks, customer reviews with star picker
- **Cart drawer** — slide-over cart, quantity controls, free-shipping progress note, checkout
- **Accounts** — sign in / register pages with validation feedback and demo-admin shortcut
- **My Orders** — order cards with status badges and line items
- **Admin dashboard** — overview stats, low-stock alerts, product/category management, order status control
- **Responsive** layout, skeleton loaders, toasts, empty states, accessible labels

No build step or Node.js needed — plain HTML/CSS/JS with hash routing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | .NET 11 (`net11.0`) |
| Web | ASP.NET Core Web API |
| ORM | EF Core 11 + SQL Server (local) / SQLite (container) |
| Auth | ASP.NET Identity + JWT Bearer |
| API Docs | Swashbuckle / OpenAPI |
| Frontend | Vanilla HTML, CSS, JavaScript (SPA in `wwwroot`) |
| CI/CD | GitHub Actions → GitHub Pages; Dockerfile for Railway/Render |

---

## Getting Started

### Prerequisites
- [.NET 11 SDK](https://dotnet.microsoft.com/)
- SQL Server (LocalDB / Express / Developer) — or skip it and use SQLite
- Optional: `dotnet-ef` global tool to create new migrations
  ```bash
  dotnet tool install --global dotnet-ef
  ```

### 1. Configure the connection string
`E-Commerce/appsettings.json` defaults to SQL Server with Windows authentication:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=ECommerceDB;Trusted_Connection=True;TrustServerCertificate=True"
}
```
To run on SQLite instead (no SQL Server needed), pass a SQLite connection string:
```powershell
$env:ConnectionStrings__DefaultConnection = 'Data Source=./ecommerce.db'
```
The provider is selected automatically: strings containing `Data Source=` and no SQL Server keywords use SQLite.

### 2. Run
```bash
cd E-Commerce/E-Commerce
dotnet run --launch-profile http
```
On startup the app applies pending EF migrations (SQL Server) or creates the schema (SQLite), then seeds roles, the admin account and the demo catalog if the database is empty.

| URL | Description |
|---|---|
| `http://localhost:5045/` | Storefront |
| `http://localhost:5045/swagger` | API documentation |

Migrations can also be applied manually on SQL Server:
```bash
dotnet ef database update
```

---

## Admin Account

| Field | Value |
|---|---|
| Email | `admin@ecommerce.com` |
| Password | `Admin@123` |
| Username | `admin` |

You can override these on startup via configuration (`SeedAdmin:Email` / `SeedAdmin:Password`). The login page also has a **"Use admin"** shortcut button.

---

## Project Structure

```
E-Commerce/
├── E-Commerce.slnx
├── .github/workflows/deploy-pages.yml   # GitHub Pages deployment
└── E-Commerce/
    ├── Controllers/        # Auth, Products, Categories, Cart, Orders, Reviews
    ├── Data/               # ApplicationDbContext (Identity), DbSeeder
    ├── DTOs/               # Request/response models per feature
    ├── Migrations/         # EF Core migrations (InitialCreate)
    ├── Models/             # Product, Category, Cart, CartItem, Order, OrderItem, Review, ApplicationUser
    ├── Repositories/       # Data access per aggregate
    ├── Services/           # Business logic + mapping + TokenService
    ├── wwwroot/            # Frontend SPA
    │   ├── index.html
    │   ├── config.js       # Runtime config (API base URL / demo flag)
    │   ├── css/styles.css
    │   ├── js/api.js       # API client
    │   ├── js/demo-api.js  # In-browser preview API (static hosting only)
    │   ├── js/app.js       # Routing, views, interactions
    │   └── images/products # Local SVG product illustrations
    ├── Dockerfile          # Container image for free hosting (SQLite by default)
    ├── Program.cs
    └── appsettings.json
```

---

## API Endpoints

### Auth
| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account (assigns `User` role) and return JWT |
| POST | `/api/auth/login` | Public | Sign in and return JWT |

### Products
| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List products with category name |
| GET | `/api/products/{id}` | Public | Product by id |
| POST | `/api/products` | Admin | Create product |
| DELETE | `/api/products/{id}` | Admin | Delete product |

### Categories
| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/api/categories` | Public | List categories |
| GET | `/api/categories/{id}` | Public | Category by id |
| POST | `/api/categories` | Admin | Create category |
| DELETE | `/api/categories/{id}` | Admin | Delete category |

### Cart (authenticated)
| Method | Route | Description |
|---|---|---|
| GET | `/api/cart` | Current user's cart |
| POST | `/api/cart` | Add product / increase quantity (checks total stock) |
| DELETE | `/api/cart/{productId}` | Remove product from cart |

### Orders
| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/api/orders` | Admin | All orders with customer info |
| GET | `/api/orders/my-orders` | Auth | Current user's orders |
| GET | `/api/orders/{id}` | Owner / Admin | Order details (403 otherwise) |
| POST | `/api/orders` | Auth | Create order from cart, deduct stock, clear cart |
| PUT | `/api/orders/{id}/status` | Admin | Update status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) |

### Reviews
| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/api/reviews/product/{productId}` | Public | Reviews for a product |
| POST | `/api/reviews` | Auth | Create review (1–5 rating, one per user per product) |
| DELETE | `/api/reviews/{id}` | Owner / Admin | Delete review |

---

## Deployment

### Frontend → GitHub Pages (already configured)

`.github/workflows/deploy-pages.yml` publishes `E-Commerce/E-Commerce/wwwroot` on every push to `main` (and on manual **Run workflow**).

1. Repo **Settings → Pages → Build and deployment → Source**: `GitHub Actions` (already enabled).
2. Optional repo **Settings → Secrets and variables → Actions → Variables**:
   - `VITE_API_BASE_URL` = public URL of the deployed API, e.g. `https://your-api.up.railway.app` (no trailing slash).
   - When left empty, the workflow injects `demo: true` into `dist/config.js` so the site runs in browser preview mode.
3. Live at **https://minakamel214.github.io/E-Commerce/**.

The frontend uses relative asset paths and hash routing, so it works under the `/E-Commerce/` sub-path without a 404 fallback.

### API → Railway (free plan, Docker + SQLite)

The API is container-ready (`E-Commerce/E-Commerce/Dockerfile`):

1. On [Railway](https://railway.app): **New Project → Deploy from GitHub repo → `minakamel214/E-Commerce`**.
2. Service **Settings**:
   - **Root Directory**: `E-Commerce/E-Commerce`
   - **Build**: Dockerfile (auto-detected)
3. **Variables** (all optional — the image already defaults sensibly):

   | Variable | Recommended value | Purpose |
   |---|---|---|
   | `ConnectionStrings__DefaultConnection` | `Data Source=/data/ecommerce.db` | SQLite file path. `/tmp/ecommerce.db` is used if unset, which is **wiped on every redeploy**. Attach a Railway **Volume** mounted at `/data` to persist products, orders and accounts. |
   | `Jwt__Key` | a long random secret (32+ chars) | Signs JWTs. Change it from the demo value in `appsettings.json`. |
   | `Jwt__Issuer` / `Jwt__Audience` | `E_CommerceApi` / `E_CommerceClient` | Optional overrides (defaults match). |
   | `Cors__AllowedOrigins` | `https://minakamel214.github.io` | Already the default in `appsettings.json`; add more origins separated by `;` or `,`. |
   | `ASPNETCORE_ENVIRONMENT` | `Production` | Default in the Dockerfile. |

4. **Settings → Networking → Generate Domain** — copy the public URL (e.g. `https://e-commerce-api-production-xxxx.up.railway.app`).
5. Verify `https://<your-api-domain>/swagger` and `https://<your-api-domain>/api/products`.
6. Back in GitHub: set the Actions variable `VITE_API_BASE_URL` to that URL, then **Actions → Deploy frontend to GitHub Pages → Run workflow**. The Pages site now uses the real API (same `admin@ecommerce.com` / `Admin@123` credentials).

> **Free-tier note:** Railway's free plan gives ephemeral storage unless a volume is attached, so without a volume the SQLite database resets to the seeded catalog + admin on each redeploy. The API also serves the storefront at its own root URL, so `https://<api-domain>/` works standalone too.

Other Docker-friendly hosts (Render, Fly.io, etc.) work the same way: build context `E-Commerce/E-Commerce`, port `8080` (from `ASPNETCORE_HTTP_PORTS`), SQLite connection string in `ConnectionStrings__DefaultConnection`.

---

## Notes
- `appsettings.json` contains demo JWT settings; override `Jwt:Key` with an environment variable in production.
- Deleting a category cascades to its products.
- SQL Server connection uses Windows authentication (`Trusted_Connection=True`); switch to SQL auth if required.
- SQLite is intended for local demos / free hosting. On SQL Server, schema changes go through normal EF migrations; on SQLite the schema is created from the model on first start.
