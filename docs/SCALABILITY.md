# FarmDirect — Scalability & Architecture Notes

## Current Architecture (Monolith)

```
Angular SPA → Spring Boot Monolith → MySQL + Firebase Storage
```

## Horizontal Scaling (Quick Wins)

### 1. Stateless JWT → Load Balancer Ready
All requests are stateless (JWT-validated). Add any number of Spring Boot instances behind Nginx or AWS ALB.

### 2. Database Connection Pooling
Already using HikariCP (Spring Boot default). For high traffic:
```properties
spring.datasource.hikari.maximum-pool-size=50
spring.datasource.hikari.minimum-idle=10
```

### 3. Redis Caching (Add when needed)
```java
@Cacheable(value = "crops", key = "#filter")
public PageResponse<CropResponse> getAvailableCrops(CropFilterRequest filter) { ... }
```

### 4. MySQL Read Replicas
Point `@Transactional(readOnly = true)` methods to a replica datasource.

---

## Microservices Split (Phase 2)

```
┌─────────────────────────────────────────────────────────┐
│                    API Gateway (Kong/Nginx)              │
└─────┬──────┬──────┬───────┬──────────┬──────────────────┘
      │      │      │       │          │
   Auth   Crop   Order  Notification  Chat
  Service Service Service  Service   Service
      │      │      │       │          │
    MySQL  MySQL  MySQL  Firebase    MongoDB
     (users)(crops)(orders)  FCM     (messages)
```

**Split strategy:**
1. Extract `AuthService` → standalone with its own DB
2. Extract `OrderService` + `CropService` → domain services
3. Use Kafka/RabbitMQ for async events (OrderPlaced → SendEmail, DeductStock)
4. `ChatService` → WebSocket server + MongoDB for message history

---

## Cloud Deployment (AWS)

```
Route 53 → CloudFront → S3 (Angular build)
                      → ALB → EC2/ECS (Spring Boot)
                            → RDS MySQL (Multi-AZ)
                      → Firebase Storage (images)
                      → ElastiCache Redis (cache)
```

**Estimated cost (small scale, ~10k users):**
- EC2 t3.small × 2: ~$30/mo
- RDS db.t3.micro: ~$20/mo
- CloudFront + S3: ~$5/mo
- Firebase Spark: Free up to 5GB

---

## Real-Time Price Updates (WebSocket)

Currently WS is set up for chat. Extend for price updates:

```java
// Backend: broadcast when farmer updates price
messagingTemplate.convertAndSend(
    "/topic/price/" + cropId,
    new PriceUpdate(cropId, newPrice, LocalDateTime.now())
);
```

```typescript
// Frontend: subscribe in product-detail
this.stompClient.subscribe(`/topic/price/${cropId}`, (msg) => {
  const update = JSON.parse(msg.body);
  this.crop.update(c => ({ ...c, pricePerKg: update.price }));
});
```

---

## Security Hardening (Production Checklist)

- [ ] Replace JWT secret with env variable (never hardcode)
- [ ] Enable HTTPS (SSL certificate via Let's Encrypt)
- [ ] Add rate limiting (Nginx or Spring's `@RateLimiter`)
- [ ] Enable MySQL SSL connection
- [ ] Set Firebase Storage rules (authenticated users only)
- [ ] Add OWASP dependency checker to Maven build
- [ ] Enable Spring Boot Actuator with auth
- [ ] Configure CORS to production domain only
