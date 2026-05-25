# KS Solutions — Backend API

REST API for the KS Solutions web development agency site.  
Built with **Node.js · Express · lowdb (JSON file store) · JWT auth**.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy and configure environment
cp .env.example .env
# Edit .env — set JWT_SECRET and SMTP credentials

# 3. Seed the database (creates admin + sample data)
npm run seed

# 4. Start the server
npm start           # production
npm run dev         # development (auto-restarts on file changes)
```

Server runs at: `http://localhost:3000`

---

## Admin Login

| Field    | Value                          |
|----------|-------------------------------|
| Email    | katlegosesinyi142@gmail.com   |
| Password | Admin@123!                    |
| Phone    | +27 63 302 2058               |

> ⚠️ Change your password after first login via `POST /api/auth/change-password`

---

## Environment Variables

| Variable          | Description                                  |
|-------------------|----------------------------------------------|
| `PORT`            | Server port (default: 3000)                  |
| `JWT_SECRET`      | Secret key for JWT signing — make it long    |
| `JWT_EXPIRES_IN`  | Token expiry e.g. `7d`                       |
| `ADMIN_EMAIL`     | Initial admin email for seed script          |
| `ADMIN_PASSWORD`  | Initial admin password for seed script       |
| `SMTP_HOST`       | SMTP host e.g. `smtp.gmail.com`              |
| `SMTP_PORT`       | SMTP port e.g. `587`                         |
| `SMTP_USER`       | SMTP username / Gmail address                |
| `SMTP_PASS`       | Gmail App Password (not your Gmail password) |
| `EMAIL_FROM`      | From address in sent emails                  |
| `EMAIL_NOTIFY`    | Where to send notification emails            |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins                 |

### Gmail App Password Setup
1. Go to myaccount.google.com → Security → 2-Step Verification
2. At the bottom: App passwords → create one for "Mail"
3. Paste that 16-character password into `SMTP_PASS`

---

## API Reference

### Auth
| Method | Endpoint                      | Auth | Description              |
|--------|-------------------------------|------|--------------------------|
| POST   | `/api/auth/login`             | ✗    | Login, get JWT token     |
| GET    | `/api/auth/me`                | ✓    | Get current admin info   |
| POST   | `/api/auth/change-password`   | ✓    | Change admin password    |

**Login example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"katlegosesinyi142@gmail.com","password":"Admin@123!"}'
```

---

### Contacts (from the contact form)
| Method | Endpoint           | Auth | Description                       |
|--------|--------------------|------|-----------------------------------|
| POST   | `/api/contacts`    | ✗    | Submit a contact message          |
| GET    | `/api/contacts`    | ✓    | List all contacts (paginated)     |
| GET    | `/api/contacts/:id`| ✓    | Get single contact (marks as read)|
| PATCH  | `/api/contacts/:id`| ✓    | Update status / notes             |
| DELETE | `/api/contacts/:id`| ✓    | Delete a contact                  |

**POST body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I'd like to discuss a project...",
  "phone": "0821234567",      // optional
  "company": "Acme Ltd"       // optional
}
```

**Status values:** `new` → `read` → `replied` → `archived`

---

### Enquiries (from the project enquiry form)
| Method | Endpoint              | Auth | Description                   |
|--------|-----------------------|------|-------------------------------|
| POST   | `/api/enquiries`      | ✗    | Submit a project enquiry      |
| GET    | `/api/enquiries`      | ✓    | List all enquiries            |
| GET    | `/api/enquiries/stats`| ✓    | Stats by status/type/budget   |
| GET    | `/api/enquiries/:id`  | ✓    | Get single enquiry            |
| PATCH  | `/api/enquiries/:id`  | ✓    | Update status, notes, quote   |
| DELETE | `/api/enquiries/:id`  | ✓    | Delete an enquiry             |

**POST body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@company.com",
  "projectType": "Web Application",
  "budget": "R25,000 – R60,000",
  "description": "We need a booking system...",
  "timeline": "1–2 months",    // optional
  "company": "Smith & Co",     // optional
  "phone": "0831234567"        // optional
}
```

**projectType options:** `Web Application` · `E-Commerce Store` · `Marketing Website` · `API / Backend` · `Mobile App` · `Other`  
**budget options:** `R10,000 – R25,000` · `R25,000 – R60,000` · `R60,000 – R150,000` · `R150,000+`  
**status options:** `new` · `reviewing` · `quoted` · `won` · `lost` · `on-hold`

---

### Projects (portfolio)
| Method | Endpoint            | Auth | Description                      |
|--------|---------------------|------|----------------------------------|
| GET    | `/api/projects`     | ✗    | List published projects          |
| GET    | `/api/projects/all` | ✓    | List all projects (incl. drafts) |
| GET    | `/api/projects/:slug`| ✗   | Get single published project     |
| POST   | `/api/projects`     | ✓    | Create project                   |
| PUT    | `/api/projects/:id` | ✓    | Update project                   |
| DELETE | `/api/projects/:id` | ✓    | Delete project                   |

**Query params (GET /api/projects):** `?featured=true` · `?tag=Fintech`

---

### Testimonials
| Method | Endpoint                  | Auth | Description                |
|--------|---------------------------|------|----------------------------|
| GET    | `/api/testimonials`       | ✗    | List published testimonials|
| GET    | `/api/testimonials/all`   | ✓    | List all testimonials      |
| POST   | `/api/testimonials`       | ✓    | Create testimonial         |
| PUT    | `/api/testimonials/:id`   | ✓    | Update testimonial         |
| DELETE | `/api/testimonials/:id`   | ✓    | Delete testimonial         |

---

### Settings
| Method | Endpoint        | Auth | Description              |
|--------|-----------------|------|--------------------------|
| GET    | `/api/settings` | ✗    | Get public site settings |
| PUT    | `/api/settings` | ✓    | Update settings          |

---

### Dashboard
| Method | Endpoint          | Auth | Description               |
|--------|-------------------|------|---------------------------|
| GET    | `/api/dashboard`  | ✓    | Summary stats for admin   |

---

### Health
```
GET /health  →  { status: "ok", uptime: "...", timestamp: "..." }
```

---

## Using Auth in Requests

After login, include the token in every protected request:

```bash
TOKEN="your-jwt-token-here"
curl http://localhost:3000/api/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

---

## Data Storage

All data is stored in `data/db.json` — a plain JSON file.  
Back it up regularly: `cp data/db.json data/db.backup.json`

For production, consider migrating to PostgreSQL or MongoDB.

---

## Rate Limits

| Scope         | Limit              |
|---------------|--------------------|
| Global        | 200 req / 15 min   |
| Form submits  | 10 req / hour      |
| Auth / login  | 20 req / 15 min    |

---

## Deployment (quick)

```bash
# On your VPS / server
git clone <your-repo>
cd ks-solutions-backend
npm install
cp .env.example .env   # fill in production values
npm run seed
npm start

# Or with PM2 for process management
npm install -g pm2
pm2 start src/index.js --name "ks-api"
pm2 save
```
