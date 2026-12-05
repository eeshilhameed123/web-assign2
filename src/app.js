const express = require('express');
const { dbPool } = require('./db');

const server = express();
server.use(express.json());

server.post('/users', async (req, res) => {
  const { full_name, email } = req.body;

  if (!full_name || !email) {
    return res.status(400).json({ error: 'full_name and email are required' });
  }

  try {
    const insertResult = await dbPool.query(
      'INSERT INTO users (full_name, email) VALUES ($1, $2) RETURNING id, full_name, email',
      [full_name, email]
    );

    return res.status(201).json({
      status: 'created',
      user: insertResult.rows[0],
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = server;