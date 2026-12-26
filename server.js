const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());

const SUPABASE_URL = "https://sarergpgiwmgbsinbznr.supabase.co";
const SUPABASE_SERVICE_KEY = "YAHAN_APNA_SERVICE_ROLE_KEY_DALO"; // Supabase Settings → API → service_role

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Secret token jo sirf aapke PWA app ke paas hoga
const APP_SECRET = "ALPHA_SUPER_SECRET_TOKEN_2024";

// PDF stream endpoint - sirf valid token ke saath
app.get('/api/pdf/:fileName', async (req, res) => {
  const authHeader = req.headers['x-app-token'];
  
  if (authHeader !== APP_SECRET) {
    return res.status(403).json({ error: 'Unauthorized - App required' });
  }

  const fileName = req.params.fileName;
  
  try {
    const { data, error } = await supabase.storage
      .from('Alpha pdf')
      .download(fileName);

    if (error) throw error;

    const buffer = Buffer.from(await data.arrayBuffer());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.send(buffer);
  } catch (err) {
    res.status(404).json({ error: 'PDF not found' });
  }
});

app.get('/', (req, res) => res.send('Alpha Backend Running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
