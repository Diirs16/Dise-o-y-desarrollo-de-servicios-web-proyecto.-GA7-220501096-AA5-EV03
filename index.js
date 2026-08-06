import 'dotenv/config';
import app from './src/app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor de la evidencia GA7-220501096-AA5-EV03 corriendo en http://localhost:${PORT}`);
});
