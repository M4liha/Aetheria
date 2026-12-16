import express from 'express';
import { attachSupabase } from './middleware/auth.js';

const app = express();
app.use(express.json());
app.use(attachSupabase);

// Test route 
app.get('/api/try', (req, res) => {
  res.json({ ok: true }); 
}); 

const port = process.env.PORT || 3000; 
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}/api`);
});