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
const glbHeaders = {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.glb')) {
      res.setHeader('Content-Type', 'model/gltf-binary');
    }
  }
};
app.use('/world-assets/valley', express.static(path.join(__dirname, 'Valley'), glbHeaders));
app.use('/world-assets/mount', express.static(path.join(__dirname, 'Mount'), glbHeaders));
app.use('/world-assets/city', express.static(path.join(__dirname, 'City'), glbHeaders));
app.use('/world-assets/castle', express.static(path.join(__dirname, 'Castle'), glbHeaders));
app.use('/world-props/mount', express.static(path.join(__dirname, 'Free_Low_Poly_Rocks_Forest', 'GLB'), glbHeaders));
app.use('/world-props/city', express.static(path.join(__dirname, 'LowPolyCityKit_FreeSampler_v1.4.1', 'LowPolyCityKit_FreeSampler_v1.4.1', 'models'), glbHeaders));
app.use('/world-props/valley', express.static(path.join(__dirname, 'Inside Valley (environt)', 'nature-countryside-low-poly-3d-models', 'models'), glbHeaders));
app.use('/world-props/castle-root', express.static(path.join(__dirname, 'Last Castle boss'), glbHeaders));
app.use(express.static(__dirname));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`MATHSCAPE server running at http://${HOST}:${PORT}`);
});
