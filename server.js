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

  const fileName = decodeURIComponent(req.params.fileName);
  console.log('Requested file:', fileName);

  try {
    const { data, error } = await supabase.storage
      .from('Alpha pdf')
      .download(fileName);

    if (error) {
      console.error('Download error:', error);
      return res.status(404).json({ error: 'PDF not found', details: error.message });
    }

    const buffer = Buffer.from(await data.arrayBuffer());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.send(buffer);
  } catch (err) {
    console.error('Catch error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

app.get('/', (req, res) => res.send('Alpha Backend Running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
