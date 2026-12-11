import mysql from 'mysql2/promise';
import { config } from '../config.js';

export const pool = mysql.createPool({
  ...config.db,
  connectionLimit: 5,
  charset: 'utf8mb4',
  namedPlaceholders: true,
});
