const express = require('express');
const { dbPool, initializeDatabase } = require('./db');

const server = express();
server.use(express.json());

server.post('/users', async (req, res) => {
  const { full_name, email } = req.body;

  if (!full_name || !email) {
    return res.status(400).json({ error: 'full_name and email are required' });
  }

  try {
    const insertResult = await dbPool.query(
      'INSERT INTO users (full_name, email) VALUES ($1, $2) RETURNING id, full_name, email, created_at',
      [full_name, email]
    );

    return res.status(201).json({
      status: 'created',
      user: insertResult.rows[0],
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    console.error('Database error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      server.listen(3000, () => {
        console.log('Server running on port 3000');
      });
    })
    .catch((err) => {
      console.error('Failed to initialize database:', err);
    });
}

module.exports = server;