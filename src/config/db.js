import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Sequelize instance create kar rahe hain MySQL backend ke liye
const sequelize = new Sequelize(
  process.env.DB_NAME || 'rbac_db', 
  process.env.DB_USER || 'root', 
  process.env.DB_PASSWORD || '', 
  {
    host: process.env.DB_HOST || '127.0.0.1',
    dialect: 'mysql',
    logging: false, // terminal me faltu SQL queries print nahi hongi
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ SQL Database connected successfully via Sequelize.');
  } catch (error) {
    console.error('❌ Unable to connect to the SQL database:', error.message);
    process.exit(1);
  }
};

export { sequelize, connectDB };