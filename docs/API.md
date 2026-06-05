# FarmDirect REST API Reference

**Base URL:** `http://localhost:8080/api`  
**Auth:** Bearer JWT in `Authorization` header  
**Swagger UI:** `http://localhost:8080/api/swagger-ui.html`

---

## Authentication

### POST /auth/register
Register a new farmer or customer.

**Request:**
```json
{
  "name": "Ravi Kumar",
  "email": "ravi@farm.com",
  "password": "Secure@123",
  "role": "FARMER",
  "phone": "+919876543210",
  "address": "Nashik, Maharashtra"
}
```
**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful! Awaiting admin approval.",
  "data": { "id": 2, "name": "Ravi Kumar", "role": "FARMER", "status": "PENDING" }
}
```

### POST /auth/login
```json
{ "email": "ravi@farm.com", "password": "Secure@123" }
```
**Response 200:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJI...",
    "refreshToken": "eyJhbGciOiJI...",
    "tokenType": "Bearer",
    "user": { "id": 2, "name": "Ravi Kumar", "role": "FARMER" }
  }
}
```

---

## Crops (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/crops` | Browse crops (filters: category, location, minPrice, maxPrice, search, page, size) |
| GET | `/crops/{id}` | Get crop detail |
| GET | `/crops/{id}/reviews` | Get reviews for a crop |
| POST | `/crops/{id}/reviews` | Post review (CUSTOMER) |

### GET /crops Query Params
```
?category=VEGETABLES&location=Nashik&minPrice=10&maxPrice=100&search=tomato&page=0&size=12&sortBy=pricePerKg&sortDir=asc
```

---

## Farmer Endpoints (Role: FARMER)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/farmer/crops` | My listings |
| POST   | `/farmer/crops` | Create listing |
| PUT    | `/farmer/crops/{id}` | Update listing |
| DELETE | `/farmer/crops/{id}` | Delete listing |
| POST   | `/farmer/crops/upload-image` | Upload image → Firebase |
| GET    | `/farmer/orders` | Orders for my crops |
| PATCH  | `/farmer/orders/{id}/status` | Update order status |

### POST /farmer/crops
```json
{
  "name": "Fresh Tomatoes",
  "category": "VEGETABLES",
  "pricePerKg": 45.00,
  "quantityKg": 200,
  "location": "Nashik, Maharashtra",
  "harvestDate": "2024-12-20",
  "description": "Organically grown, pesticide-free",
  "imageUrl": "https://storage.googleapis.com/..."
}
```

---

## Customer Endpoints (Role: CUSTOMER)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/customer/orders` | Place order |
| GET    | `/customer/orders` | My order history |
| GET    | `/customer/cart` | Get cart |
| POST   | `/customer/cart` | Add to cart |
| PUT    | `/customer/cart/{id}` | Update cart item |
| DELETE | `/customer/cart/{id}` | Remove from cart |

### POST /customer/orders
```json
{
  "items": [
    { "cropId": 5, "quantityKg": 10 },
    { "cropId": 8, "quantityKg": 5  }
  ],
  "deliveryAddress": "42 MG Road, Bangalore, KA 560001",
  "notes": "Call before delivery"
}
```

---

## Admin Endpoints (Role: ADMIN)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/admin/users` | All users (filter: ?role=FARMER) |
| PATCH  | `/admin/users/{id}/status` | Approve/suspend user |
| GET    | `/admin/crops` | All crop listings |
| DELETE | `/admin/crops/{id}` | Remove crop |
| GET    | `/admin/orders` | All orders |
| GET    | `/admin/analytics` | Platform stats |

---

## Order Status Flow

```
PENDING → CONFIRMED → SHIPPED → DELIVERED
                              ↘ CANCELLED (any stage before DELIVERED)
```

## Crop Categories
`VEGETABLES | FRUITS | GRAINS | PULSES | SPICES | DAIRY | OTHER`

## Error Format
```json
{ "success": false, "message": "Crop not found: 99", "data": null }
```

## Validation Error Format (422)
```json
{
  "success": false,
  "message": "Validation failed",
  "data": { "name": "Crop name is required", "pricePerKg": "Price must be positive" }
}
```
