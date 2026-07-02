import express from 'express';
import axios from 'axios';
import cors from 'cors';

const app = express();
app.use(cors());

const API_URL = 'https://otd.delhi.gov.in/api/realtime/VehiclePositions.pb';

app.get('/api/proxy/vehicle-positions', async (req, res) => {
  try {
    const response = await axios.get(API_URL, {
      responseType: 'arraybuffer',
      params: {
        key: req.query.key
      }
    });
    res.set('Content-Type', 'application/x-protobuf');
    res.send(response.data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle data' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
