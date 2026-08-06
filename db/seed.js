import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../src/config/db.js';

// Crea (o actualiza la contraseña de) un usuario de prueba para poder
// probar el login sin exponer nunca la contraseña en texto plano en la BD.

const email = process.env.SEED_USER_EMAIL || 'admin@sena.edu.co';
const password = process.env.SEED_USER_PASSWORD || 'Admin123!';
const nombre = process.env.SEED_USER_NOMBRE || 'Administrador Fichas';

const run = async () => {
  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [nombre, email, passwordHash]
  );

  console.log(`Usuario de prueba listo -> email: ${email} | password: ${password}`);
  process.exit(0);
};

run().catch((error) => {
  console.error('Error al crear el usuario de prueba:', error.message);
  process.exit(1);
});
