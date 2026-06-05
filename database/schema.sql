CREATE DATABASE IF NOT EXISTS farmdirect;
USE farmdirect;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('FARMER','CUSTOMER','ADMIN') NOT NULL,
  status ENUM('PENDING','APPROVED','REJECTED','BLOCKED') NOT NULL DEFAULT 'APPROVED',
  location VARCHAR(180),
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE IF NOT EXISTS crops (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  farmer_id BIGINT NOT NULL,
  name VARCHAR(140) NOT NULL,
  category ENUM('VEGETABLES','FRUITS','GRAINS','PULSES','SPICES','OILSEEDS','OTHER') NOT NULL,
  price_per_kg DECIMAL(10,2) NOT NULL,
  quantity_available INT NOT NULL,
  image_url VARCHAR(700),
  description TEXT,
  location VARCHAR(160) NOT NULL,
  harvest_date DATE NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  rating_average DOUBLE DEFAULT 0,
  rating_count INT DEFAULT 0,
  created_at DATETIME,
  updated_at DATETIME,
  CONSTRAINT fk_crops_farmer FOREIGN KEY (farmer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  status ENUM('PENDING','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME,
  updated_at DATETIME,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  crop_id BIGINT NOT NULL,
  farmer_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  status ENUM('PENDING','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_order_items_crop FOREIGN KEY (crop_id) REFERENCES crops(id),
  CONSTRAINT fk_order_items_farmer FOREIGN KEY (farmer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  crop_id BIGINT NOT NULL,
  customer_id BIGINT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment VARCHAR(1000),
  created_at DATETIME,
  CONSTRAINT fk_reviews_crop FOREIGN KEY (crop_id) REFERENCES crops(id),
  CONSTRAINT fk_reviews_customer FOREIGN KEY (customer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS crop_price_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  crop_id BIGINT NOT NULL,
  old_price DECIMAL(10,2) NOT NULL,
  new_price DECIMAL(10,2) NOT NULL,
  changed_at DATETIME,
  CONSTRAINT fk_price_crop FOREIGN KEY (crop_id) REFERENCES crops(id)
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  sender_id BIGINT NOT NULL,
  receiver_id BIGINT NOT NULL,
  crop_id BIGINT,
  message VARCHAR(1500) NOT NULL,
  read_status BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME,
  CONSTRAINT fk_chat_sender FOREIGN KEY (sender_id) REFERENCES users(id),
  CONSTRAINT fk_chat_receiver FOREIGN KEY (receiver_id) REFERENCES users(id),
  CONSTRAINT fk_chat_crop FOREIGN KEY (crop_id) REFERENCES crops(id)
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_crops_category ON crops(category);
CREATE INDEX idx_crops_location ON crops(location);
CREATE INDEX idx_order_items_farmer ON order_items(farmer_id);
