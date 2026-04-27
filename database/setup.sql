-- Customer Management System - Database Setup Script (MariaDB)
-- Port: 3308
-- Database: customer_db

CREATE DATABASE IF NOT EXISTS customer_db;
USE customer_db;

-- 1. Master Data Tables
CREATE TABLE IF NOT EXISTS country (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS city (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country_id BIGINT,
    FOREIGN KEY (country_id) REFERENCES country(id) ON DELETE CASCADE
);

-- 2. Customer Table
CREATE TABLE IF NOT EXISTS customer (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    nic_number VARCHAR(20) NOT NULL UNIQUE,
    INDEX idx_customer_name (name)
);

-- 3. Mobile Numbers (Multiple)
CREATE TABLE IF NOT EXISTS mobile_number (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    number VARCHAR(15) NOT NULL,
    customer_id BIGINT,
    FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE CASCADE
);

-- 4. Addresses (Multiple)
CREATE TABLE IF NOT EXISTS address (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city_id BIGINT,
    country_id BIGINT,
    customer_id BIGINT,
    FOREIGN KEY (city_id) REFERENCES city(id),
    FOREIGN KEY (country_id) REFERENCES country(id),
    FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE CASCADE
);

-- 5. Family Relationship (Self-Referential Many-to-Many)
CREATE TABLE IF NOT EXISTS customer_family (
    customer_id BIGINT NOT NULL,
    family_member_id BIGINT NOT NULL,
    PRIMARY KEY (customer_id, family_member_id),
    FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE CASCADE,
    FOREIGN KEY (family_member_id) REFERENCES customer(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- MASTER DATA INITIALIZATION (DML)
-- ─────────────────────────────────────────────────────────────────────────────

-- Countries
INSERT INTO country (name) VALUES ('Sri Lanka'), ('India'), ('United Kingdom'), ('USA'), ('Australia')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Cities for Sri Lanka (Country ID: 1)
INSERT INTO city (name, country_id) VALUES 
('Colombo', 1), ('Kandy', 1), ('Galle', 1), ('Jaffna', 1), ('Negombo', 1)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Cities for UK (Country ID: 3)
INSERT INTO city (name, country_id) VALUES 
('London', 3), ('Manchester', 3), ('Birmingham', 3)
ON DUPLICATE KEY UPDATE name=VALUES(name);
