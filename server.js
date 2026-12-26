const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());

const SUPABASE_URL = "https://sarergpgiwmgbsinbznr.supabase.co";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || "YAHAN_SERVICE_ROLE_KEY_DALO";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const APP_SECRET = "ALPHA_SUPER_SECRET_TOKEN_2024";

app.get('/api/pdf/:fileName', async (req, res) => {
  const authHeader = req.headers['x-app-token'];
  if (authHeader !== APP_SECRET) {
    return res.status(403).json({ error: 'Unauthorized - App required' });
  }

  let fileName = decodeURIComponent(req.params.fileName);
  // Agar full URL bheja gaya hai to sirf last file name nikaalo
  if (fileName.includes('/')) {
    fileName = fileName.split('/').pop();
  }

  console.log('Requested file:', fileName);

  try {
    // Pehle exact match try karo
    let { data, error } = await supabase.storage
      .from('Alpha pdf')
      .download(fileName);

    if (error) {
      console.log('Exact match fail, listing bucket...');
      const { data: files, error: listErr } = await supabase.storage.from('Alpha pdf').list();
      if (listErr) throw listErr;

      console.log('Available:', files.map(f => f.name));

      // Fuzzy match: case-insensitive aur space normalize karke
      const matched = files.find(f => 
        f.name.toLowerCase().replace(/\s+/g, ' ') === fileName.toLowerCase().replace(/\s+/g, ' ')
      ) || files.find(f => 
        f.name.toLowerCase().includes(fileName.toLowerCase().replace('.pdf', ''))
      );

      if (!matched) {
        return res.status(404).json({ 
          error: 'File not found', 
          requested: fileName, 
          available: files.map(f => f.name) 
        });
      }

      console.log('Matched:', matched.name);
      const dl = await supabase.storage.from('Alpha pdf').download(matched.name);
      data = dl.data;
      error = dl.error;
      if (error) throw error;
    }

    const buffer = Buffer.from(await data.arrayBuffer());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.send(buffer);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

app.get('/', (req, res) => res.send('Alpha Backend Running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
