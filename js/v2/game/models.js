// Mathscape 2.0 — Model Komposit Low-Poly (3–12 Bagian, Variasi Roughness/Metalness, Pivot Bawah-Tengah)
import * as THREE from 'three';
import { makeLabelTexture } from './textures.js';

export function buildTree(leafColor = 0x10B981, trunkColor = 0x8B5A2B, scale = 1, style = 'pine') {
  const g = new THREE.Group();

  // Root flare
  const root = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.16, 7),
    new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.94, metalness: 0.0, flatShading: true })
  );
  root.position.y = 0.08;
  g.add(root);

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 0.82, 7),
    new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.92, metalness: 0.0, flatShading: true })
  );
  trunk.position.y = 0.45;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.62, metalness: 0.02, flatShading: true });

  if (style === 'round') {
    const puff1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), leafMat);
    puff1.position.set(0, 1.25, 0);
    puff1.castShadow = true;
    g.add(puff1);

    const puff2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), leafMat);
    puff2.position.set(0.38, 1.08, 0.2);
    puff2.castShadow = true;
    g.add(puff2);

    const puff3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat);
    puff3.position.set(-0.34, 1.12, -0.18);
    puff3.castShadow = true;
    g.add(puff3);
  } else {
    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.92, 7), leafMat);
    tier1.position.y = 1.08;
    tier1.castShadow = true;
    g.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.8, 7), leafMat);
    tier2.position.y = 1.56;
    tier2.castShadow = true;
    g.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.6, 7), leafMat);
    tier3.position.y = 1.98;
    tier3.castShadow = true;
    g.add(tier3);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildFruitTree(fruitCount = 3, leafColor = 0x22C55E, fruitColor = 0xEF4444) {
  const g = new THREE.Group();

  const root = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.36, 0.18, 7),
    new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.95, flatShading: true })
  );
  root.position.y = 0.09;
  g.add(root);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 1.35, 8),
    new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.9, flatShading: true })
  );
  trunk.position.y = 0.72;
  trunk.castShadow = true;
  g.add(trunk);

  const canopyMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.6, flatShading: true });
  const mainCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), canopyMat);
  mainCrown.position.y = 2.02;
  mainCrown.scale.set(1.05, 0.9, 1.0);
  mainCrown.castShadow = true;
  g.add(mainCrown);

  const subCrownL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), canopyMat);
  subCrownL.position.set(-0.72, 1.85, 0.2);
  subCrownL.castShadow = true;
  g.add(subCrownL);

  const subCrownR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), canopyMat);
  subCrownR.position.set(0.68, 1.9, -0.15);
  subCrownR.castShadow = true;
  g.add(subCrownR);

  // Place fruits clearly visible on front/sides for counting patterns
  const fruitPositions = [
    [-0.48, 1.82, 0.72], [0.46, 2.05, 0.68], [0.0, 2.52, 0.62],
    [-0.78, 1.68, 0.56], [0.76, 1.72, 0.5], [-0.22, 1.56, 0.86],
    [0.26, 1.62, 0.84], [-0.52, 2.32, 0.52], [0.48, 2.4, 0.42]
  ];
  const fruitMat = new THREE.MeshStandardMaterial({ color: fruitColor, roughness: 0.28, metalness: 0.12, emissive: fruitColor, emissiveIntensity: 0.18 });
  const fruits = [];
  for (let i = 0; i < Math.min(fruitCount, fruitPositions.length); i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), fruitMat);
    f.position.set(...fruitPositions[i]);
    f.castShadow = true;
    g.add(f);
    fruits.push(f);
  }

  g.userData = { fruits };
  return g;
}

export function buildFlowerToken(colorHex = 0xEF4444, shape = 'circle', isBlank = false) {
  const g = new THREE.Group();

  // Planter pot base
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.34, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: isBlank ? 0x94A3B8 : 0xD97706, roughness: 0.78, flatShading: true })
  );
  pot.position.y = 0.17;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  // Soil disc
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.37, 0.37, 0.06, 8),
    new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.96 })
  );
  soil.position.y = 0.33;
  g.add(soil);

  if (isBlank) {
    const qSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeLabelTexture('?', '#64748B', '#FFFFFF'), transparent: true })
    );
    qSprite.position.y = 1.05;
    qSprite.scale.set(0.85, 0.45, 1);
    qSprite.name = 'blank-marker';
    g.add(qSprite);
    return g;
  }

  const blossomGroup = new THREE.Group();
  blossomGroup.position.y = 0.35;

  // Stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 0.62, 6),
    new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.72 })
  );
  stem.position.y = 0.31;
  blossomGroup.add(stem);

  // Two side leaves
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22C55E, roughness: 0.65 });
  const leafL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.14), leafMat);
  leafL.position.set(-0.16, 0.28, 0);
  leafL.rotation.z = 0.42;
  blossomGroup.add(leafL);

  const leafR = leafL.clone();
  leafR.position.x = 0.16;
  leafR.rotation.z = -0.42;
  blossomGroup.add(leafR);

  // Distinct petal silhouette per shape (color-blind accessible!)
  const petalMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.36, metalness: 0.08, emissive: colorHex, emissiveIntensity: 0.12 });
  if (shape === 'star') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), petalMat);
      p.position.set(Math.cos(a) * 0.22, 0.68, Math.sin(a) * 0.22);
      p.rotation.z = -Math.PI / 2;
      p.rotation.y = -a;
      blossomGroup.add(p);
    }
  } else if (shape === 'diamond') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), petalMat);
    gem.position.y = 0.72;
    gem.scale.set(1.05, 0.85, 1.05);
    blossomGroup.add(gem);
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), petalMat);
      p.position.set(Math.cos(a) * 0.22, 0.68, Math.sin(a) * 0.22);
      p.scale.y = 0.6;
      blossomGroup.add(p);
    }
  }

  // Warm center pistil
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xFEF08A, roughness: 0.4 })
  );
  core.position.y = 0.74;
  blossomGroup.add(core);

  g.add(blossomGroup);
  g.userData = { blossomGroup };
  return g;
}

export function buildNumberStone(labelText, colorHex = 0x2563EB, isMystery = false) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.88, 0.32, 8),
    new THREE.MeshStandardMaterial({
      color: isMystery ? 0x94A3B8 : 0xE2E8F0,
      roughness: 0.78,
      metalness: 0.04,
      flatShading: true
    })
  );
  base.position.y = 0.16;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.055, 6, 18),
    new THREE.MeshStandardMaterial({
      color: isMystery ? 0xF59E0B : colorHex,
      emissive: isMystery ? 0xF59E0B : colorHex,
      emissiveIntensity: 0.32,
      roughness: 0.32,
      metalness: 0.25
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.33;
  g.add(ring);

  const badge = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeLabelTexture(
        labelText,
        isMystery ? '#F59E0B' : '#' + colorHex.toString(16).padStart(6, '0'),
        '#FFFFFF'
      ),
      transparent: true
    })
  );
  badge.position.y = 1.02;
  badge.scale.set(1.25, 0.52, 1);
  badge.name = 'stone-badge';
  g.add(badge);

  g.userData = { ring, badge };
  return g;
}

export function buildWoodenBridge(woodTex) {
  const g = new THREE.Group();
  const deckGroup = new THREE.Group();

  const plankMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0xD97706,
    roughness: 0.72,
    metalness: 0.04
  });
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x78350F,
    roughness: 0.85,
    metalness: 0.05
  });

  // Pivoted deck (starts raised like a drawbridge when locked, lowers flat when unlocked!)
  for (let i = 0; i < 8; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 2.75), plankMat);
    plank.position.set(0.35 + i * 0.64, 0, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    deckGroup.add(plank);
  }
  // Side rails
  [-1.25, 1.25].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 0.12), postMat);
    rail.position.set(2.6, 0.78, z);
    deckGroup.add(rail);
    for (let p = 0; p < 4; p++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 6), postMat);
      post.position.set(0.5 + p * 1.4, 0.42, z);
      post.castShadow = true;
      deckGroup.add(post);
    }
  });

  g.add(deckGroup);
  g.userData = { deckGroup };
  return g;
}

export function buildForestGate() {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.82, flatShading: true });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.3, metalness: 0.65 });

  [-1.65, 1.65].forEach((z) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.2, 0.75), stoneMat);
    pillar.position.set(0, 1.6, z);
    pillar.castShadow = true;
    g.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.96), trimMat);
    cap.position.set(0, 3.3, z);
    g.add(cap);
  });

  const arch = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 4.1), stoneMat);
  arch.position.set(0, 3.7, 0);
  arch.castShadow = true;
  g.add(arch);

  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 3.0),
    new THREE.MeshStandardMaterial({
      color: 0x10B981,
      emissive: 0x10B981,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  portal.position.set(0, 1.6, 0);
  portal.rotation.y = Math.PI / 2;
  g.add(portal);

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({
      color: 0xF59E0B,
      emissive: 0xF59E0B,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.75
    })
  );
  star.position.set(0, 4.45, 0);
  g.add(star);

  g.userData = { portal, star };
  return g;
}

export function buildMathi(shadowTex) {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.6 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const bodyWrap = new THREE.Group();
  group.add(bodyWrap);

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.45, metalness: 0.08 })
  );
  body.scale.set(1, 1.08, 0.92);
  body.position.y = 0.95;
  body.castShadow = true;
  bodyWrap.add(body);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.39, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.78, metalness: 0.0 })
  );
  belly.scale.set(1, 1.05, 0.55);
  belly.position.set(0, 0.86, 0.34);
  bodyWrap.add(belly);

  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.09, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.55, metalness: 0.08 })
  );
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.24;
  bodyWrap.add(scarf);

  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.22 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.14, metalness: 0.25 });
  const specMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.25, metalness: 0.75 });
  [-0.2, 0.2].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), eyeWhiteMat);
    eye.position.set(ex, 1.08, 0.47);
    bodyWrap.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), pupilMat);
    pupil.position.set(ex, 1.09, 0.58);
    bodyWrap.add(pupil);
    // Cute round glasses rim
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 18), specMat);
    rim.position.set(ex, 1.08, 0.55);
    bodyWrap.add(rim);
  });

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.22, 6),
    new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.4, metalness: 0.1 })
  );
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.96, 0.58);
  bodyWrap.add(beak);

  const wingMat = new THREE.MeshStandardMaterial({ color: 0x1D4ED8, roughness: 0.5, metalness: 0.05 });
  const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), wingMat);
  wingL.scale.set(0.55, 1.2, 0.85);
  wingL.position.set(-0.56, 0.95, 0);
  wingL.rotation.z = 0.35;
  bodyWrap.add(wingL);

  const wingR = wingL.clone();
  wingR.position.x = 0.56;
  wingR.rotation.z = -0.35;
  bodyWrap.add(wingR);

  const capBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.55, metalness: 0.15 })
  );
  capBase.position.y = 1.5;
  bodyWrap.add(capBase);

  const capTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.06, 0.68),
    new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.45, metalness: 0.2 })
  );
  capTop.position.y = 1.59;
  capTop.rotation.y = Math.PI / 4;
  bodyWrap.add(capTop);

  const tassel = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.25, metalness: 0.8 })
  );
  tassel.position.set(0.34, 1.48, 0.15);
  bodyWrap.add(tassel);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.04, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x8B5CF6, emissive: 0x8B5CF6, emissiveIntensity: 0.45, roughness: 0.3 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.34;
  bodyWrap.add(halo);

  group.userData = { bodyWrap, wingL, wingR, halo };
  return group;
}

export function buildAvatar(variant, shadowTex) {
  const group = new THREE.Group();
  const palette = {
    bintang: { body: 0xF59E0B, accent: 0x2563EB, head: 0xFDE68A },
    robot: { body: 0x2563EB, accent: 0x10B981, head: 0xE2E8F0 },
    rubah: { body: 0xF97316, accent: 0x8B5CF6, head: 0xFB923C }
  }[variant] || { body: 0xF59E0B, accent: 0x2563EB, head: 0xFDE68A };

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.3),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const rig = new THREE.Group();
  group.add(rig);

  // Articulated leg pivots so swinging rotates from hips
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.48, metalness: 0.12 });
  const legLPivot = new THREE.Group();
  legLPivot.position.set(-0.18, 0.44, 0);
  const legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.44, 8), bootMat);
  legLMesh.position.y = -0.22;
  legLMesh.castShadow = true;
  legLPivot.add(legLMesh);
  rig.add(legLPivot);

  const legRPivot = new THREE.Group();
  legRPivot.position.set(0.18, 0.44, 0);
  const legRMesh = legLMesh.clone();
  legRPivot.add(legRMesh);
  rig.add(legRPivot);

  const torsoGeo = variant === 'robot'
    ? new THREE.BoxGeometry(0.64, 0.64, 0.48)
    : new THREE.CylinderGeometry(0.28, 0.37, 0.64, 10);
  const torso = new THREE.Mesh(
    torsoGeo,
    new THREE.MeshStandardMaterial({ color: palette.body, roughness: 0.46, metalness: variant === 'robot' ? 0.35 : 0.06 })
  );
  torso.position.y = 0.74;
  torso.castShadow = true;
  rig.add(torso);

  // Backpack for adventurer silhouette
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, 0.2),
    new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.65, metalness: 0.08 })
  );
  pack.position.set(0, 0.78, -0.3);
  pack.castShadow = true;
  rig.add(pack);

  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.12, 12),
    new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.32, metalness: 0.28 })
  );
  sash.position.y = 0.62;
  rig.add(sash);

  const armMat = new THREE.MeshStandardMaterial({ color: palette.body, roughness: 0.55 });
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.44, 0.96, 0);
  const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.44, 8), armMat);
  armLMesh.position.y = -0.2;
  armLPivot.add(armLMesh);
  rig.add(armLPivot);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.44, 0.96, 0);
  const armRMesh = armLMesh.clone();
  armRPivot.add(armRMesh);
  rig.add(armRPivot);

  const headGeo = variant === 'robot'
    ? new THREE.BoxGeometry(0.56, 0.5, 0.5)
    : new THREE.SphereGeometry(0.34, 16, 12);
  const head = new THREE.Mesh(
    headGeo,
    new THREE.MeshStandardMaterial({ color: palette.head, roughness: 0.44, metalness: variant === 'robot' ? 0.22 : 0.02 })
  );
  head.position.y = 1.34;
  head.castShadow = true;
  rig.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.15, metalness: 0.2 });
  [-0.12, 0.12].forEach((x) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), eyeMat);
    e.position.set(x, 1.36, variant === 'robot' ? 0.26 : 0.3);
    rig.add(e);
  });

  if (variant === 'rubah') {
    const earMat = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.62 });
    [-0.2, 0.2].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), earMat);
      ear.position.set(x, 1.68, 0);
      ear.rotation.z = x < 0 ? 0.25 : -0.25;
      rig.add(ear);
    });
    // Fluffy tail
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.48, 7),
      new THREE.MeshStandardMaterial({ color: 0xF97316, roughness: 0.72 })
    );
    tail.position.set(0, 0.54, -0.45);
    tail.rotation.x = -0.9;
    rig.add(tail);
  } else if (variant === 'robot') {
    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.26, 6),
      new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.72, roughness: 0.24 })
    );
    ant.position.set(0, 1.72, 0);
    rig.add(ant);
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x10B981, emissive: 0x10B981, emissiveIntensity: 0.55 })
    );
    tip.position.set(0, 1.86, 0);
    rig.add(tip);
  } else {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.17, 0),
      new THREE.MeshStandardMaterial({ color: 0x2563EB, emissive: 0x2563EB, emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.62 })
    );
    star.position.set(0, 1.76, 0);
    rig.add(star);
  }

  group.userData = {
    rig,
    legL: legLPivot,
    legR: legRPivot,
    armL: armLPivot,
    armR: armRPivot,
    shadow,
    state: 'idle'
  };
  return group;
}

export function buildRock(scale = 1, colorHex = 0x94A3B8) {
  const g = new THREE.Group();
  const r = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.65, 0),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.92, metalness: 0.02, flatShading: true })
  );
  r.scale.set(1.2, 0.68, 0.95);
  r.position.y = 0.28;
  r.castShadow = true;
  r.receiveShadow = true;
  g.add(r);
  g.scale.setScalar(scale);
  return g;
}

export function buildBush(scale = 1, colorHex = 0x16A34A) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72, flatShading: true });
  [[0, 0.35, 0, 0.48], [-0.36, 0.26, 0.12, 0.34], [0.36, 0.28, -0.08, 0.32]].forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

export function buildCottage(woodTex) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 1.9, 2.3),
    new THREE.MeshStandardMaterial({ color: 0xFEF9C3, roughness: 0.8 })
  );
  base.position.y = 0.95;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.4, 1.5, 4),
    new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.55, flatShading: true })
  );
  roof.position.y = 2.6;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.15, 0.12),
    new THREE.MeshStandardMaterial({ map: woodTex, color: 0x92400E, roughness: 0.78 })
  );
  door.position.set(0, 0.58, 1.16);
  g.add(door);

  const winMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x38BDF8, emissiveIntensity: 0.2, roughness: 0.25, metalness: 0.2 });
  [-0.82, 0.82].forEach((x) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.1), winMat);
    w.position.set(x, 1.12, 1.15);
    g.add(w);
  });
  return g;
}

export function buildGlowRing(radius = 2.2, colorHex = 0x10B981) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.08, 8, 36),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.65,
      roughness: 0.28
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.06;
  return ring;
}

export function animateAvatarRig(avatar, { state = 'idle', speedRatio = 0, yOffset = 0, elapsed = 0, dt = 0.016 }) {
  if (!avatar?.userData?.rig) return;
  const { rig, legL, legR, armL, armR, shadow } = avatar.userData;

  if (shadow) {
    const s = Math.max(0.55, 1 - yOffset * 0.18);
    shadow.scale.setScalar(s);
    shadow.material.opacity = Math.max(0.2, 0.55 - yOffset * 0.12);
  }

  if (state === 'celebrating') {
    rig.position.y = Math.abs(Math.sin(elapsed * 8.5)) * 0.52;
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -2.5, 10, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 2.5, 10, dt);
    armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, 0, 10, dt);
    armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, 0, 10, dt);
    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, 0.2, 10, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, -0.2, 10, dt);
  } else if (yOffset > 0.08) {
    rig.position.y = yOffset;
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -1.2, 10, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 1.2, 10, dt);
    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, -0.45, 10, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, 0.35, 10, dt);
  } else if (speedRatio > 0.08) {
    const freq = speedRatio > 1.15 ? 16 : 11;
    const amp = Math.min(0.85, 0.45 + speedRatio * 0.25);
    rig.position.y = Math.abs(Math.sin(elapsed * freq)) * (speedRatio > 1.15 ? 0.16 : 0.09);
    legL.rotation.x = Math.sin(elapsed * freq) * amp;
    legR.rotation.x = -legL.rotation.x;
    armL.rotation.x = -legL.rotation.x * 0.8;
    armR.rotation.x = legL.rotation.x * 0.8;
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -0.18, 10, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 0.18, 10, dt);
  } else {
    rig.position.y = Math.sin(elapsed * 2.4) * 0.03;
    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, 0, 10, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, 0, 10, dt);
    armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, 0, 10, dt);
    armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, 0, 10, dt);
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -0.2, 10, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 0.2, 10, dt);
  }
}
