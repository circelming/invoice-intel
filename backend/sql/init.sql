CREATE DATABASE IF NOT EXISTS invoice_management
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE invoice_management;

CREATE TABLE IF NOT EXISTS invoices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(64),
  invoice_date DATE,
  amount DECIMAL(12,2),
  tax DECIMAL(12,2),
  buyer VARCHAR(255),
  seller VARCHAR(255),
  image_path VARCHAR(512) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_date (invoice_date),
  INDEX idx_number (invoice_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
