// Genera poblacion-2027-ejemplo.xlsx (números inventados) para las capturas de la guía 36. Se corre dentro del
// contenedor del backend, que trae exceljs, con /tmp/munis.txt = los nombres de los municipios 1201 a 1230 (uno por
// línea). No toca la base de datos.
import { createRequire } from 'node:module';
const ExcelJS = createRequire('/app/')('exceljs');
import fs from 'node:fs';
const nombres = fs.readFileSync('/tmp/munis.txt', 'utf8').trim().split('\n');
const sinTilde = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const libro = new ExcelJS.Workbook();
const hoja = libro.addWorksheet('Poblacion');
hoja.addRow(['POBLACION 2027 - DEPARTAMENTO DE SAN MARCOS (DATOS DE EJEMPLO)']);
hoja.addRow([]);
const edades = ['<1 AÑO', '1 A 4', '5 A 9', '10 A 14', '15 A 19', '20 A 24', '25 A 39', '40 A 49', '50 A 59', '60 A MAS'];
hoja.addRow(['MUNICIPIO', ...edades, 'TOTAL', 'MUJERES DE 15-49 AÑOS', 'MUJERES DE 10-54 AÑOS', 'TOTAL MUJERES', 'TOTAL HOMBRES']);
const pesos = [24, 92, 110, 105, 98, 86, 190, 90, 70, 65];
nombres.forEach((n, i) => {
  const escala = 8 + ((i * 37) % 23);
  const g = pesos.map((p, k) => p * escala + ((i * 7 + k * 3) % 17));
  const total = g.reduce((a, b) => a + b, 0);
  const mujeres = Math.round(total * 0.51);
  hoja.addRow([sinTilde(n), ...g, total, Math.round(total * 0.25), Math.round(total * 0.3), mujeres, total - mujeres]);
});
await libro.xlsx.writeFile('/tmp/poblacion-2027-ejemplo.xlsx');
console.log('ok', nombres.length);
