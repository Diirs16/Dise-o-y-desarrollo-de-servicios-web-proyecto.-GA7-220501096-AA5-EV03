CREATE DATABASE IF NOT EXISTS fichas_db;
USE fichas_db;

CREATE TABLE IF NOT EXISTS fichas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numeroFicha VARCHAR(50) NOT NULL UNIQUE,
    programa VARCHAR(150) NOT NULL,
    tieneAlerta TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Datos de ejemplo (Sistema de alertas tempranas para calificación de evidencias)
INSERT INTO fichas (numeroFicha, programa, tieneAlerta) VALUES
    ('2874012', 'ADSO', 0),
    ('2901345', 'ADSO', 1);
