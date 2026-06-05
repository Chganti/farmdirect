# FarmDirect — Complete Setup Guide

## Prerequisites
| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| Angular CLI | 17+ |
| MySQL | 8.x |
| Git | any |

---

## Step 1 — Clone & Database Setup

```bash
git clone https://github.com/your-org/farmdirect.git
cd farmdirect

# Create DB
mysql -u root -p
CREATE DATABASE farmdirect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Run schema
mysql -u root -p farmdirect < docs/schema.sql
```

---

## Step 2 — Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create project → **Storage** → enable (start in test mode for dev)
3. **Project Settings → Service Accounts → Generate new private key** → download JSON
4. Copy JSON to:
   ```
   backend/src/main/resources/firebase-service-account.json
   ```
5. Note your **Storage bucket** (e.g. `my-project.appspot.com`)

---

## Step 3 — Backend Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/farmdirect?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

jwt.secret=ReplaceThisWithA256BitSecretKeyForProduction2024!

firebase.service-account-path=classpath:firebase-service-account.json
firebase.storage-bucket=YOUR_PROJECT_ID.appspot.com
```

---

## Step 4 — Run Backend

```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run

# Should print: Started FarmDirectApplication on port 8080
# Swagger UI: http://localhost:8080/api/swagger-ui.html
```

---

## Step 5 — Frontend Configuration

Edit `frontend/src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  firebase: {
    apiKey: 'your-api-key',
    authDomain: 'your-project.firebaseapp.com',
    projectId: 'your-project-id',
    storageBucket: 'your-project.appspot.com',
    messagingSenderId: '123456789',
    appId: 'your-app-id'
  }
};
```

---

## Step 6 — Run Frontend

```bash
cd frontend
npm install
ng serve

# Open: http://localhost:4200
```

---

## Step 7 — First Login

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@farmdirect.com | Admin@123 |

Use Admin to approve farmer accounts before they can log in.

---

## Production Deployment

### Backend (Spring Boot JAR)
```bash
mvn clean package -Pprod
java -jar target/farmdirect-backend-1.0.0.jar \
  --spring.profiles.active=prod \
  --MYSQL_PASSWORD=secret \
  --JWT_SECRET=your-256-bit-key
```

### Frontend (Angular build)
```bash
ng build --configuration production
# Deploy dist/ folder to Nginx, Netlify, or Firebase Hosting
```

### Nginx Config (example)
```nginx
server {
  listen 80;
  server_name farmdirect.app;
  root /var/www/farmdirect/dist;
  index index.html;
  location / { try_files $uri $uri/ /index.html; }
  location /api/ { proxy_pass http://localhost:8080/api/; }
}
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `Access Denied` on login | Check farmer account is ACTIVE in admin panel |
| Firebase upload fails | Verify service-account.json path + bucket name |
| CORS error | Check `cors.allowed-origins` in application.properties |
| JWT expired | Re-login to get new token |
| MySQL connection refused | Start MySQL: `sudo service mysql start` |
