-- ============================================================
-- FarmDirect Database Schema
-- MySQL 8.x
-- ============================================================

CREATE DATABASE IF NOT EXISTS farmdirect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE farmdirect;

-- --------------------------------------------------------
-- Table: users
-- --------------------------------------------------------
CREATE TABLE users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)        NOT NULL,
    email       VARCHAR(150)        NOT NULL UNIQUE,
    password    VARCHAR(255)        NOT NULL,          -- BCrypt hashed
    role        ENUM('FARMER','CUSTOMER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    status      ENUM('PENDING','ACTIVE','SUSPENDED') NOT NULL DEFAULT 'PENDING',
    phone       VARCHAR(20),
    address     VARCHAR(255),
    avatar_url  VARCHAR(500),
    created_at  DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Table: crops
-- --------------------------------------------------------
CREATE TABLE crops (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    farmer_id       BIGINT              NOT NULL,
    name            VARCHAR(150)        NOT NULL,
    category        ENUM('VEGETABLES','FRUITS','GRAINS','PULSES','SPICES','DAIRY','OTHER') NOT NULL,
    price_per_kg    DECIMAL(10,2)       NOT NULL,
    quantity_kg     DECIMAL(10,2)       NOT NULL,
    image_url       VARCHAR(500),
    description     TEXT,
    location        VARCHAR(255)        NOT NULL,
    harvest_date    DATE                NOT NULL,
    is_available    BOOLEAN             NOT NULL DEFAULT TRUE,
    avg_rating      DECIMAL(3,2)        DEFAULT 0.00,
    total_reviews   INT                 DEFAULT 0,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_crop_farmer FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table: orders
-- --------------------------------------------------------
CREATE TABLE orders (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id     BIGINT              NOT NULL,
    total_price     DECIMAL(12,2)       NOT NULL,
    status          ENUM('PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
    delivery_address VARCHAR(500)       NOT NULL,
    notes           TEXT,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table: order_items
-- --------------------------------------------------------
CREATE TABLE order_items (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT          NOT NULL,
    crop_id     BIGINT          NOT NULL,
    quantity_kg DECIMAL(10,2)   NOT NULL,
    price_per_kg DECIMAL(10,2)  NOT NULL,   -- snapshot at time of order
    subtotal    DECIMAL(12,2)   NOT NULL,
    CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_crop  FOREIGN KEY (crop_id)  REFERENCES crops(id)  ON DELETE RESTRICT
);

-- --------------------------------------------------------
-- Table: reviews
-- --------------------------------------------------------
CREATE TABLE reviews (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    crop_id     BIGINT          NOT NULL,
    customer_id BIGINT          NOT NULL,
    rating      TINYINT         NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_review (crop_id, customer_id),
    CONSTRAINT fk_review_crop     FOREIGN KEY (crop_id)     REFERENCES crops(id)  ON DELETE CASCADE,
    CONSTRAINT fk_review_customer FOREIGN KEY (customer_id) REFERENCES users(id)  ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table: cart_items  (persisted cart)
-- --------------------------------------------------------
CREATE TABLE cart_items (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT          NOT NULL,
    crop_id     BIGINT          NOT NULL,
    quantity_kg DECIMAL(10,2)   NOT NULL DEFAULT 1,
    added_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cart (customer_id, crop_id),
    CONSTRAINT fk_cart_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_crop     FOREIGN KEY (crop_id)     REFERENCES crops(id)  ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table: messages  (farmer–customer chat)
-- --------------------------------------------------------
CREATE TABLE messages (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id   BIGINT          NOT NULL,
    receiver_id BIGINT          NOT NULL,
    crop_id     BIGINT,                         -- optional context
    content     TEXT            NOT NULL,
    is_read     BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_msg_sender   FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Indexes for performance
-- --------------------------------------------------------
CREATE INDEX idx_crops_category    ON crops(category);
CREATE INDEX idx_crops_location    ON crops(location);
CREATE INDEX idx_crops_farmer      ON crops(farmer_id);
CREATE INDEX idx_crops_price       ON crops(price_per_kg);
CREATE INDEX idx_orders_customer   ON orders(customer_id);
CREATE INDEX idx_orders_status     ON orders(status);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id, is_read);

-- --------------------------------------------------------
-- Seed: Admin user  (password: Admin@123 — BCrypt)
-- --------------------------------------------------------
INSERT INTO users (name, email, password, role, status) VALUES
  ('Platform Admin', 'admin@farmdirect.com',
   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh7y',
   'ADMIN', 'ACTIVE');

-- --------------------------------------------------------
-- Seed: Test Users (Dev Only)
-- password for all: Test@1234
-- BCrypt hash of "Test@1234"
-- --------------------------------------------------------
INSERT INTO users (name, email, password, role, status, phone, address) VALUES
  ('Test Farmer', 'farmer@test.com',
   '$2a$10$slYQmyNdgTY18LXJ2vZbFuwFhBGrfMC9qeOqkWHCbQJvJLrSUbYYu',
   'FARMER', 'ACTIVE', '9876543210', 'Nashik, Maharashtra'),
  ('Test Customer', 'customer@test.com',
   '$2a$10$slYQmyNdgTY18LXJ2vZbFuwFhBGrfMC9qeOqkWHCbQJvJLrSUbYYu',
   'CUSTOMER', 'ACTIVE', '9876543211', 'Mumbai, Maharashtra');

-- Seed: Sample Crops
INSERT INTO crops (farmer_id, name, category, price_per_kg, quantity_kg, location, harvest_date, description, is_available) VALUES
  (2, 'Fresh Tomatoes',   'VEGETABLES', 45.00, 500, 'Nashik, Maharashtra',   '2024-12-20', 'Organically grown, no pesticides', TRUE),
  (2, 'Red Onions',       'VEGETABLES', 28.00, 800, 'Nashik, Maharashtra',   '2024-12-15', 'Premium quality red onions', TRUE),
  (2, 'Alphonso Mango',   'FRUITS',     180.00, 200, 'Ratnagiri, Maharashtra','2024-12-10', 'GI-tagged Alphonso mangoes', TRUE),
  (2, 'Basmati Rice',     'GRAINS',     95.00, 1000, 'Punjab',               '2024-11-30', 'Long grain aromatic basmati', TRUE),
  (2, 'Fresh Spinach',    'VEGETABLES', 35.00, 100, 'Pune, Maharashtra',     '2024-12-22', 'Freshly harvested baby spinach', TRUE),
  (2, 'Turmeric Powder',  'SPICES',     220.00, 50, 'Sangli, Maharashtra',   '2024-11-25', 'Pure organic turmeric', TRUE);
