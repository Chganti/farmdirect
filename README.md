# 🌾 FarmDirect — Farmer-to-Customer Crop Marketplace

A production-ready, role-based web application enabling farmers to sell directly to customers — no middlemen.

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17+, Tailwind CSS, Angular Material |
| Backend | Spring Boot 3.x, Spring Security, JWT |
| Database | MySQL 8.x |
| Storage | Firebase Storage (crop images) |
| Auth | JWT (primary) + Firebase Auth (optional) |
| Notifications | Firebase Cloud Messaging (optional) |

---

## 🏗️ Architecture Overview

```
farmdirect/
├── frontend/          # Angular 17 application
├── backend/           # Spring Boot 3 application
├── docs/              # API docs, DB schema, Postman collection
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+, Angular CLI 17+
- Java 17+, Maven 3.8+
- MySQL 8.x
- Firebase project (Storage enabled)

### 1. Database Setup
```sql
CREATE DATABASE farmdirect;
-- Then run: docs/schema.sql
```

### 2. Backend
```bash
cd backend
# Edit src/main/resources/application.properties
mvn clean install
mvn spring-boot:run
# Runs on http://localhost:8080
```

### 3. Frontend
```bash
cd frontend
npm install
# Edit src/environments/environment.ts
ng serve
# Runs on http://localhost:4200
```

---

## 👥 Roles & Access

| Role | Access |
|------|--------|
| **FARMER** | Dashboard, crop CRUD, order management |
| **CUSTOMER** | Browse, search, cart, orders |
| **ADMIN** | User management, approvals, analytics |

---

## 🔐 Default Credentials (Dev)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@farmdirect.com | Admin@123 |
| Farmer (test) | farmer@test.com | Farmer@123 |
| Customer (test) | customer@test.com | Customer@123 |

---

## 📡 API Base URL
```
http://localhost:8080/api
```

See `docs/API.md` for full endpoint reference.

---

## 🔥 Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Storage and (optionally) Authentication
3. Copy config to `frontend/src/environments/environment.ts`
4. Set `FIREBASE_*` env vars in backend `application.properties`

---

## 🧪 Testing with Postman

Import `docs/FarmDirect.postman_collection.json` and set:
- `base_url`: `http://localhost:8080/api`
- `token`: JWT from `/auth/login`

---

## 📈 Scalability Notes

- Stateless JWT → horizontal scaling ready
- Firebase Storage → CDN-backed, globally distributed
- Service layer abstracted → microservice split possible
- See `docs/SCALABILITY.md` for migration path

---

## 🤝 Contributing

1. Fork → feature branch → PR
2. Follow Angular style guide & Spring Boot conventions
3. All PRs need passing tests

---

## 📄 License
MIT © FarmDirect 2024
