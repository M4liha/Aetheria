import express from 'express';
import { fileURLToPath } from 'node:url';
import { attachSupabase } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';
import articlesRouter from './routes/articles.js'; 
import chaptersRouter from './routes/chapters.js';
import commentsRouter from './routes/comments.js';
import usersRouter from './routes/users.js';
import collectionsRouter from './routes/collections.js';

const app = express();
app.use(express.json());
app.use(attachSupabase);

// Serve the Vue client (client/ folder)
const clientFolder = fileURLToPath(new URL('../client', import.meta.url));
app.use(express.static(clientFolder));

// Test route 
app.get('/api/try', (req, res) => {
  res.json({ ok: true }); 
}); 

// Routers
app.use('/api/articles', articlesRouter); 
app.use('/api/chapters', chaptersRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/users', usersRouter);
app.use('/api/collections', collectionsRouter);

app.use('/api', notFound);
app.use(errorHandler);


const port = process.env.PORT || 3000; 
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});