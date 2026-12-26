import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';

app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules', 'three')));
app.use('/assets/aistudio', express.static(path.join(__dirname, 'public', 'assets', 'aistudio')));
app.use('/render', express.static(path.join(__dirname, 'render'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.glb')) {
      res.setHeader('Content-Type', 'model/gltf-binary');
    }
  }
}));
app.use('/forest-assets', express.static(path.join(__dirname, 'Forest map', 'LowPolyForestNatureKit_v1.0', 'Models_GLB'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.glb')) {
      res.setHeader('Content-Type', 'model/gltf-binary');
    }
  }
}));
app.use(express.static(__dirname));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`MATHSCAPE server running at http://${HOST}:${PORT}`);
});
