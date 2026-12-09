import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import pool from './db.js';

const app = express();
const port = Number(process.env.PORT || 4000);

function isValidResourceUrl(value) {
  if (!value) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/api/resources', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, subject, resource_type AS type, description, url, created_at FROM study_resources ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/resources', async (req, res, next) => {
  const { title, subject, type, description = '', url = '' } = req.body;
  if (!title?.trim() || !subject?.trim() || !type?.trim()) {
    return res.status(400).json({ message: 'Title, subject, and resource type are required.' });
  }
  if (!isValidResourceUrl(url)) {
    return res.status(400).json({ message: 'Resource links must use http or https.' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO study_resources (title, subject, resource_type, description, url) VALUES (?, ?, ?, ?, ?)',
      [title.trim(), subject.trim(), type.trim(), description.trim(), url.trim()]
    );
    const [rows] = await pool.execute(
      'SELECT id, title, subject, resource_type AS type, description, url, created_at FROM study_resources WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.put('/api/resources/:id', async (req, res, next) => {
  const { title, subject, type, description = '', url = '' } = req.body;
  if (!title?.trim() || !subject?.trim() || !type?.trim()) {
    return res.status(400).json({ message: 'Title, subject, and resource type are required.' });
  }
  if (!isValidResourceUrl(url)) {
    return res.status(400).json({ message: 'Resource links must use http or https.' });
  }

  try {
    const [result] = await pool.execute(
      'UPDATE study_resources SET title = ?, subject = ?, resource_type = ?, description = ?, url = ? WHERE id = ?',
      [title.trim(), subject.trim(), type.trim(), description.trim(), url.trim(), req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Resource not found.' });
    const [rows] = await pool.execute(
      'SELECT id, title, subject, resource_type AS type, description, url, created_at FROM study_resources WHERE id = ?',
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/resources/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM study_resources WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Resource not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Check that MySQL is running and configured.' });
});

app.listen(port, () => console.log(`Student portal API listening on http://localhost:${port}`));
