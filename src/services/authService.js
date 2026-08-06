import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const SALT_ROUNDS = 10;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET no está configurado. Defínelo en el archivo .env');
}

// Capa de Servicios: única responsable de la lógica de negocio y el acceso a datos de autenticación.

export const buscarUsuarioPorEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  return rows[0] || null;
};

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

export const validarCredenciales = async (email, password) => {
  const usuario = await buscarUsuarioPorEmail(email);
  if (!usuario) return null;

  const coincide = await bcrypt.compare(password, usuario.password_hash);
  if (!coincide) return null;

  return usuario;
};

export const generarToken = (usuario) => {
  return jwt.sign(
    { sub: usuario.id, email: usuario.email, nombre: usuario.nombre },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

export const verificarToken = (token) => jwt.verify(token, JWT_SECRET);
