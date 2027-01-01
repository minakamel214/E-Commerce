# NOVA Store — E-Commerce Web API + Storefront

A complete e-commerce solution built with **ASP.NET Core 11 (net11.0)**, **Entity Framework Core**, **SQL Server**, **ASP.NET Identity + JWT**, and a polished, dependency-free **storefront SPA** served from `wwwroot`.

The API and frontend are served from the same origin — run the project and open the root URL to shop; browse `/swagger` for the API explorer.

---

## Features

### Backend
- **Catalog** — products & categories with DTO mapping, validation and category relation
- **Identity & JWT auth** — registration, login, role-based authorization (`Admin` / `User`), 7-day signed JWT tokens
- **Shopping cart** — per-user cart, cumulative stock validation, increment / decrement / remove
- **Orders** — checkout from cart with stock deduction, order history, admin status management
- **Order access control** — customers can only view their own orders; admins see all
- **Reviews** — one review per customer per product, star ratings (1–5), owner/admin delete
- **Automatic migrations & seeding** — roles, default admin (with existing credentials), demo catalog with local SVG product art
- **Swagger UI** with JWT Bearer authorization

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
| ORM | EF Core 11 + SQL Server |
| Auth | ASP.NET Identity + JWT Bearer |
| API Docs | Swashbuckle / OpenAPI |
| Frontend | Vanilla HTML, CSS, JavaScript (SPA in `wwwroot`) |

---

## Getting Started

### Prerequisites
- [.NET 11 SDK](https://dotnet.microsoft.com/)
- SQL Server (LocalDB / Express / Developer) and `dotnet-ef` tool:
  ```bash
  dotnet tool install --global dotnet-ef
  ```

### 1. Configure the connection string
Edit `E-Commerce/appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=ECommerceDB;Trusted_Connection=True;TrustServerCertificate=True"
}
```

### 2. Apply database migrations
```bash
cd E-Commerce/E-Commerce
dotnet ef database update
```
Migrations also seed roles, the admin account and demo catalog on first run.

### 3. Run
```bash
dotnet run --launch-profile http
```
| URL | Description |
|---|---|
| `http://localhost:5045/` | Storefront |
| `http://localhost:5045/swagger` | API documentation |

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
└── E-Commerce/
    ├── Controllers/        # Auth, Products, Categories, Cart, Orders, Reviews
    ├── Data/               # ApplicationDbContext (Identity), DbSeeder
    ├── DTOs/               # Request/response models per feature
    ├── Migrations/         # EF Core migrations (fresh InitialCreate)
    ├── Models/             # Product, Category, Cart, CartItem, Order, OrderItem, Review, ApplicationUser
    ├── Repositories/       # Data access per aggregate
    ├── Services/           # Business logic + mapping + TokenService
    ├── wwwroot/            # Frontend SPA
    │   ├── index.html
    │   ├── css/styles.css
    │   ├── js/api.js       # API client
    │   ├── js/app.js       # Routing, views, interactions
    │   └── images/products # Local SVG product illustrations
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

## Notes
- `appsettings.json` contains demo JWT settings; use User Secrets / environment variables for production.
- Deleting a category cascades to its products.
- SQL Server connection uses Windows authentication (`Trusted_Connection=True`); switch to SQL auth if required.
