import * as authService from '../services/authService.js';

// Middleware de Autorización: intercepta la petición, extrae el token del header
// Authorization (Bearer Token) y valida su firma e integridad antes de dejar pasar la solicitud.

export const verificarAutenticacion = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : authHeader.trim();

  if (!token) {
    return res.status(401).json({ mensaje: 'No token provided' });
  }

  try {
    req.usuario = authService.verificarToken(token);
    next();
  } catch (error) {
    return res.status(403).json({ mensaje: 'Token inválido o expirado' });
  }
};
