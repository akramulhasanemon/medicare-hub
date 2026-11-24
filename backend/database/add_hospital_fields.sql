-- ========================================================
-- Migration: Add Hospital, Branch, BMDC, and Symptom fields to Doctors table
-- ========================================================

USE medicare_db;

ALTER TABLE doctors
ADD COLUMN IF NOT EXISTS bmdc_reg VARCHAR(50) NULL AFTER doctor_code,
ADD COLUMN IF NOT EXISTS hospital_name VARCHAR(150) DEFAULT 'Popular Diagnostic Centre' AFTER image_url,
ADD COLUMN IF NOT EXISTS branch_name VARCHAR(100) DEFAULT 'Dhanmondi' AFTER hospital_name,
ADD COLUMN IF NOT EXISTS chamber_address TEXT NULL AFTER branch_name,
ADD COLUMN IF NOT EXISTS serial_phone VARCHAR(50) DEFAULT '09611530530' AFTER chamber_address,
ADD COLUMN IF NOT EXISTS symptoms_tags TEXT NULL AFTER serial_phone,
ADD COLUMN IF NOT EXISTS reviews_count INT DEFAULT 120 AFTER rating;
