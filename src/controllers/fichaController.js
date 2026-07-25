import * as fichaService from '../services/fichaService.js';

// Capa de Controladores: gestiona la solicitud/respuesta de Express (req, res).
// No procesa datos directamente ni contiene lógica de negocio, delega en el servicio.

export const getFichas = async (req, res) => {
  try {
    const fichas = await fichaService.obtenerTodasLasFichas();

    res.status(200).json({
      mensaje: 'Lista de fichas recuperada con éxito',
      total: fichas.length,
      datos: fichas
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor al obtener las fichas' });
  }
};

export const createFicha = async (req, res) => {
  try {
    if (!req.body.numeroFicha || !req.body.programa) {
      return res.status(400).json({
        mensaje: "Error de validación: 'numeroFicha' y 'programa' son requeridos."
      });
    }

    const nuevaFicha = await fichaService.crearFicha(req.body);

    res.status(201).json({
      mensaje: 'Ficha registrada correctamente en el sistema',
      fichaCreada: nuevaFicha
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor al registrar la ficha' });
  }
};
