// const { Sequelize } = require('sequelize');
// const path = require('path');
// const { execSync } = require('child_process');
// require('dotenv').config();

// const storagePath = path.join(__dirname, '..', '..', 'internmatch_ai.sqlite');

// let dialect = (process.env.DB_DIALECT || 'mysql').toLowerCase();
// const dbUser = process.env.DB_USER || 'root';
// const dbPassword = process.env.DB_PASSWORD || '';
// const dbHost = process.env.DB_HOST || 'localhost';
// const dbPort = process.env.DB_PORT || 3306;
// const dbName = process.env.DB_NAME || 'internmatch_ai';

// // Preflight check for MySQL connection if dialect is mysql
// let useSqlite = dialect === 'sqlite';

// if (dialect === 'mysql' && process.env.AUTO_SQLITE_FALLBACK !== 'false') {
//   try {
//     const net = require('net');
//     // Fast socket check if MySQL port is open and credentials work
//     const mysql = require('mysql2');
//     // Test direct connection
//     const testConnection = () => {
//       return new Promise((resolve) => {
//         const conn = mysql.createConnection({
//           host: dbHost,
//           port: parseInt(dbPort),
//           user: dbUser,
//           password: dbPassword,
//           connectTimeout: 1000
//         });
//         conn.connect((err) => {
//           if (err) {
//             resolve(false);
//           } else {
//             conn.end();
//             resolve(true);
//           }
//         });
//       });
//     };

//     // We do a fast child process check to avoid async module loading race
//     const testScript = `
//       const mysql = require('mysql2');
//       const conn = mysql.createConnection({
//         host: '${dbHost}',
//         port: ${dbPort},
//         user: '${dbUser}',
//         password: '${dbPassword}',
//         connectTimeout: 800
//       });
//       conn.connect((err) => {
//         if (err) { process.exit(1); }
//         conn.end();
//         process.exit(0);
//       });
//     `;
//     try {
//       execSync(`node -e "${testScript.replace(/\n/g, ' ')}"`, { timeout: 1500, stdio: 'ignore' });
//       console.log(`[DB] MySQL server connected at ${dbHost}:${dbPort}`);
//       useSqlite = false;
//     } catch (e) {
//       console.log('[DB] Local MySQL password not provided or auth failed. Utilizing SQLite store for demonstration.');
//       useSqlite = true;
//     }
//   } catch (err) {
//     useSqlite = true;
//   }
// }

// let sequelize;
// if (useSqlite) {
//   sequelize = new Sequelize({
//     dialect: 'sqlite',
//     storage: storagePath,
//     logging: false
//   });
// } else {
//   sequelize = new Sequelize(dbName, dbUser, dbPassword, {
//     host: dbHost,
//     port: dbPort,
//     dialect: 'mysql',
//     logging: false,
//     pool: {
//       max: 10,
//       min: 0,
//       acquire: 5000,
//       idle: 10000
//     }
//   });
// }

// const connectDB = async () => {
//   await sequelize.authenticate();
//   console.log(`[DB] Active database engine: ${sequelize.getDialect().toUpperCase()}`);
//   return sequelize;
// };

// module.exports = { sequelize, connectDB };


const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 4000,
        dialect: 'mysql',

        dialectOptions: {
            ssl: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: true
            }
        },

        logging: false,

        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('[DB] Hosted MySQL connected successfully!');
        return sequelize;
    } catch (error) {
        console.error('[DB] MySQL connection failed:', error.message);
        throw error;
    }
};

module.exports = { sequelize, connectDB };
