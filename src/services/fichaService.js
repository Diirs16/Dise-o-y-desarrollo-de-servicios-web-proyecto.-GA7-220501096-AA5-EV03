import pool from '../config/db.js';

// Capa de Servicios: única responsable de la gestión de los datos (acceso a la base de datos)

export const obtenerTodasLasFichas = async () => {
  try {
    const [rows] = await pool.query('SELECT * FROM fichas');
    return rows;
  } catch (error) {
    throw new Error('Error al obtener las fichas de la base de datos: ' + error.message);
  }
};

export const crearFicha = async (datosFicha) => {
  const { numeroFicha, programa } = datosFicha;
  try {
    const [result] = await pool.query(
      'INSERT INTO fichas (numeroFicha, programa) VALUES (?, ?)',
      [numeroFicha, programa]
    );
    return { id: result.insertId, numeroFicha, programa, tieneAlerta: false };
  } catch (error) {
    throw new Error('Error al guardar la ficha: ' + error.message);
  }
};
