import * as authService from '../services/authService.js';

// Capa de Controladores: gestiona la solicitud/respuesta de Express (req, res).
// No accede a la base de datos ni firma tokens directamente, delega en el servicio.

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        mensaje: "Error de validación: 'email' y 'password' son requeridos."
      });
    }

    const usuario = await authService.validarCredenciales(email, password);

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const token = authService.generarToken(usuario);

    res.status(200).json({
      mensaje: '¡Autenticación exitosa!',
      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre
      },
      token: `Bearer ${token}`
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor durante la autenticación' });
  }
};
