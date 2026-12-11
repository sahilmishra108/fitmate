import mysql from 'mysql2/promise';

// Set MYSQL_SSL=true for hosted MySQL that requires TLS (TiDB Cloud, PlanetScale, Aiven...).
export const db = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    connectionLimit: 5,
    enableKeepAlive: true,
    ssl: process.env.MYSQL_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
});
