require('dotenv').config();

const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function initializeDatabase() {
  const connection = await pool.getConnection();
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20) NOT NULL,
        dob DATE NOT NULL,
        gender VARCHAR(20) NOT NULL,
        roll_number VARCHAR(50) NOT NULL,
        course VARCHAR(100) NOT NULL,
        country VARCHAR(100) NOT NULL,
        address TEXT,
        city VARCHAR(100),
        state VARCHAR(100),
        postal_code VARCHAR(50),
        password_hash VARCHAR(255) NOT NULL,
        photo VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(30),
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    const [columns] = await connection.query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students'
    `);
    const columnNames = new Set(columns.map((column) => column.COLUMN_NAME));

    if (!columnNames.has('roll_number')) {
      await connection.query('ALTER TABLE students ADD COLUMN roll_number VARCHAR(50) NOT NULL DEFAULT ""');
    }

    if (!columnNames.has('photo')) {
      await connection.query('ALTER TABLE students ADD COLUMN photo VARCHAR(255) NULL');
    }
  } finally {
    connection.release();
  }
}

initializeDatabase().catch((err) => {
  console.error('Database initialization failed:', err);
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body || {};
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  if (
    trimmedName.length < 2 ||
    trimmedName.length > 100 ||
    trimmedEmail.length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
    trimmedPhone.length > 30 ||
    trimmedMessage.length < 10 ||
    trimmedMessage.length > 5000
  ) {
    return res.status(400).json({ error: 'Please provide valid contact details and a message.' });
  }

  try {
    await pool.query(
      'INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)',
      [trimmedName, trimmedEmail, trimmedPhone || null, trimmedMessage]
    );
    return res.status(201).json({ message: 'Thanks for contacting Geetanjali Students. Your message has been sent.' });
  } catch (error) {
    console.error('Contact message submission failed:', error);
    return res.status(500).json({ error: 'Unable to send your message right now. Please try again later.' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      dob,
      gender,
      roll,
      course,
      country,
      address,
      city,
      state,
      postalCode,
      password,
      photo
    } = req.body || {};

    if (!firstName || !lastName || !email || !phone || !dob || !gender || !roll || !course || !country || !password) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let result;
    try {
      [result] = await pool.query(
        `INSERT INTO students (
          first_name, last_name, email, phone, dob, gender, roll_number, course, country,
          address, city, state, postal_code, password_hash, photo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          firstName,
          lastName,
          email,
          phone,
          dob,
          gender,
          roll,
          course,
          country,
          address || null,
          city || null,
          state || null,
          postalCode || null,
          passwordHash,
          photo || null
        ]
      );
    } catch (insertError) {
      if (insertError && insertError.code === 'ER_BAD_FIELD_ERROR' && /photo/i.test(insertError.message)) {
        [result] = await pool.query(
          `INSERT INTO students (
            first_name, last_name, email, phone, dob, gender, roll_number, course, country,
            address, city, state, postal_code, password_hash
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            firstName,
            lastName,
            email,
            phone,
            dob,
            gender,
            roll,
            course,
            country,
            address || null,
            city || null,
            state || null,
            postalCode || null,
            passwordHash
          ]
        );
      } else {
        throw insertError;
      }
    }

    return res.status(201).json({
      message: 'Registration successful.',
      studentId: result.insertId
    });
  } catch (error) {
    console.error('Registration failed:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A student with this email or roll number already exists.' });
    }

    return res.status(500).json({ error: 'Unable to save registration.' });
  }
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found.' });
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});