import * as THREE from 'three';
import { GameWasteItem, WasteBinType } from '../data/stemData';

// Shared geometry & material helpers for procedural 3D waste items and workshop props

export function createLabelTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, canvas.width, 32);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, canvas.width / 2, 118);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 28px "DM Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 178);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createConveyorBeltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Repeating directional chevron ribs
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 10;
    for (let x = -64; x < canvas.width + 64; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x + 28, canvas.height / 2);
      ctx.lineTo(x, canvas.height - 12);
      ctx.stroke();
    }

    // Edge safety stripes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, 16);
    ctx.fillRect(0, canvas.height - 16, canvas.width, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createCourtyardFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a composite 3-6 part procedural 3D model for each waste item,
 * pivoted at bottom-center (y = 0 sits flush on conveyor).
 */
export function buildWasteItemMesh(
  kind: GameWasteItem['visualKind'],
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  switch (kind) {
    case 'bottle': {
      // Clear PET Bottle (4 parts: lower cylinder, shoulder cone, label band, screw cap)
      const petMat = new THREE.MeshPhysicalMaterial({
        color: 0xbfe8ff,
        roughness: 0.14,
        metalness: 0.0,
        clearcoat: 1.0,
        transparent: true,
        opacity: isSoftwareGl ? 0.65 : 0.78,
        transmission: isSoftwareGl ? 0 : 0.45,
        ior: 1.48,
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 18), petMat);
      body.position.y = 0.31;
      body.castShadow = true;

      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 0.22, 18), petMat);
      shoulder.position.y = 0.73;
      shoulder.castShadow = true;

      const labelMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.55,
        metalness: 0.05,
      });
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.246, 0.246, 0.24, 18), labelMat);
      label.position.y = 0.34;

      const capMat = new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        roughness: 0.42,
        metalness: 0.1,
      });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.11, 16), capMat);
      cap.position.y = 0.89;
      cap.castShadow = true;

      group.add(body, shoulder, label, cap);
      break;
    }

    case 'sachet': {
      // Multilayer foil-plastic sachet (4 parts: pouch body, front print, top & bottom crimp seams)
      const pouchMat = new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.42,
        metalness: 0.15,
      });
      const foilMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        roughness: 0.25,
        metalness: 0.85,
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.55,
        metalness: 0.05,
      });

      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.14), pouchMat);
      pouch.position.y = 0.35;
      pouch.castShadow = true;

      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.155), accentMat);
      badge.position.y = 0.36;

      const topCrimp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.05), foilMat);
      topCrimp.position.y = 0.69;

      const botCrimp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.05), foilMat);
      botCrimp.position.y = 0.04;

      group.add(pouch, badge, topCrimp, botCrimp);
      break;
    }

    case 'straw': {
      // Pair of bent drinking straws (4 parts: two stems + two accordion bend rings)
      const strawMat1 = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
      const strawMat2 = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 });
      const jointMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });

      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 12), strawMat1);
      s1.position.set(-0.1, 0.42, 0.05);
      s1.rotation.z = -0.22;
      s1.castShadow = true;

      const j1 = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 8, 16), jointMat);
      j1.position.set(-0.02, 0.65, 0.05);
      j1.rotation.x = Math.PI / 2;

      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.82, 12), strawMat2);
      s2.position.set(0.12, 0.4, -0.05);
      s2.rotation.z = 0.2;
      s2.castShadow = true;

      const j2 = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 8, 16), jointMat);
      j2.position.set(0.04, 0.62, -0.05);
      j2.rotation.x = Math.PI / 2;

      group.add(s1, j1, s2, j2);
      break;
    }

    case 'can': {
      // Aluminum drink can (5 parts: metallic body, painted wrap, silver top & bottom bevels, pull tab)
      const metalMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.92,
        roughness: 0.2,
      });
      const paintMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        metalness: 0.35,
        roughness: 0.48,
      });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 20), paintMat);
      body.position.y = 0.33;
      body.castShadow = true;

      const botRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.06, 20), metalMat);
      botRim.position.y = 0.03;

      const topRim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.06, 20), metalMat);
      topRim.position.y = 0.64;

      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), metalMat);
      lid.position.y = 0.67;

      const tab = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 8, 14), metalMat);
      tab.position.set(0.04, 0.69, 0);
      tab.rotation.x = Math.PI / 2;

      group.add(body, botRim, topRim, lid, tab);
      break;
    }

    case 'glass': {
      // Glass jam jar (4 parts: thick glass cylinder, inner highlight, metallic lid, paper band)
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdcfce7,
        roughness: 0.1,
        metalness: 0.0,
        clearcoat: 1.0,
        transparent: true,
        opacity: isSoftwareGl ? 0.68 : 0.82,
        transmission: isSoftwareGl ? 0 : 0.45,
        ior: 1.52,
      });
      const lidMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        metalness: 0.78,
        roughness: 0.28,
      });
      const labelMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        roughness: 0.82,
        metalness: 0.0,
      });

      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.58, 20), glassMat);
      jar.position.y = 0.29;
      jar.castShadow = true;

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.08, 20), glassMat);
      collar.position.y = 0.62;

      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 20), lidMat);
      lid.position.y = 0.7;
      lid.castShadow = true;

      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.24, 20), labelMat);
      label.position.y = 0.3;

      group.add(jar, collar, lid, label);
      break;
    }

    case 'ceramic': {
      // Iridescent CD + Colorful Ceramic Tile shards (4 parts)
      const cdMat = new THREE.MeshPhysicalMaterial({
        color: 0xcbd5e1,
        metalness: 0.92,
        roughness: 0.15,
        clearcoat: 1.0,
        iridescence: 0.9,
      });
      const tileMat1 = new THREE.MeshPhysicalMaterial({
        color: 0x0284c7,
        roughness: 0.2,
        clearcoat: 0.8,
      });
      const tileMat2 = new THREE.MeshPhysicalMaterial({
        color: 0xea580c,
        roughness: 0.22,
        clearcoat: 0.8,
      });

      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), cdMat);
      disc.position.set(0, 0.26, 0);
      disc.rotation.x = Math.PI / 2.6;
      disc.castShadow = true;

      const hub = new THREE.Mesh(
        new THREE.TorusGeometry(0.08, 0.025, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
      );
      hub.position.set(0, 0.26, 0.02);
      hub.rotation.x = Math.PI / 2.6 - Math.PI / 2;

      const shard1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), tileMat1);
      shard1.position.set(-0.18, 0.14, 0.16);
      shard1.rotation.set(0.3, 0.4, 0.2);
      shard1.castShadow = true;

      const shard2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.06), tileMat2);
      shard2.position.set(0.2, 0.12, 0.14);
      shard2.rotation.set(-0.2, -0.5, -0.15);
      shard2.castShadow = true;

      group.add(disc, hub, shard1, shard2);
      break;
    }

    case 'banana': {
      // Organic banana peel (4 curved segments + dark stem)
      const peelMat = new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.78,
        metalness: 0.0,
      });
      const stemMat = new THREE.MeshStandardMaterial({
        color: 0x713f12,
        roughness: 0.9,
      });

      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.42, 0),
          new THREE.Vector3(Math.cos(angle) * 0.2, 0.28, Math.sin(angle) * 0.2),
          new THREE.Vector3(Math.cos(angle) * 0.34, 0.06, Math.sin(angle) * 0.34),
        ]);
        const petal = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.065, 8, false), peelMat);
        petal.castShadow = true;
        group.add(petal);
      }

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 10), stemMat);
      stem.position.y = 0.47;
      group.add(stem);
      break;
    }

    case 'leaf': {
      // Cluster of dried leaves (4 parts: 3 layered leaves + twig stem)
      const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 });
      const leafMat2 = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.88 });
      const twigMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 });

      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.quadraticCurveTo(0.24, 0.22, 0, 0.56);
      leafShape.quadraticCurveTo(-0.24, 0.22, 0, 0);

      const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.025,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      });

      const l1 = new THREE.Mesh(leafGeo, leafMat1);
      l1.rotation.set(-Math.PI / 2.6, 0, -0.35);
      l1.position.set(-0.08, 0.06, 0.14);
      l1.castShadow = true;

      const l2 = new THREE.Mesh(leafGeo, leafMat2);
      l2.rotation.set(-Math.PI / 2.4, 0, 0.45);
      l2.position.set(0.1, 0.09, 0.12);
      l2.castShadow = true;

      const l3 = new THREE.Mesh(leafGeo, leafMat1);
      l3.rotation.set(-Math.PI / 3.1, 0, 0.05);
      l3.position.set(0, 0.12, 0.05);
      l3.castShadow = true;

      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.35, 8), twigMat);
      twig.rotation.z = Math.PI / 2.4;
      twig.position.set(0, 0.04, 0.18);

      group.add(l1, l2, l3, twig);
      break;
    }
  }

  return group;
}

/**
 * Builds a 5-part 3D sorting bin with hinged lid, base rim, and high-DPI canvas sign.
 */
export function buildSortingBinMesh(
  binType: WasteBinType,
  maxAnisotropy: number
): { group: THREE.Group; lid: THREE.Group } {
  const palette: Record<
    WasteBinType,
    { title: string; subtitle: string; body: number; lid: number; hex: string; accent: string }
  > = {
    organik: {
      title: '1 · ORGANIK',
      subtitle: 'Kompos Alami',
      body: 0x047857,
      lid: 0x059669,
      hex: '#065f46',
      accent: '#10b981',
    },
    'anorganik-lunak': {
      title: '2 · LUNAK',
      subtitle: 'Plastik Lentur',
      body: 0x0369a1,
      lid: 0x0284c7,
      hex: '#075985',
      accent: '#38bdf8',
    },
    'anorganik-keras': {
      title: '3 · KERAS',
      subtitle: 'Logam & Kaca',
      body: 0xb45309,
      lid: 0xd97706,
      hex: '#92400e',
      accent: '#fbbf24',
    },
  };

  const cfg = palette[binType];
  const group = new THREE.Group();
  group.userData.binType = binType;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: cfg.body,
    roughness: 0.45,
    metalness: 0.1,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
    metalness: 0.2,
  });
  const lidMat = new THREE.MeshStandardMaterial({
    color: cfg.lid,
    roughness: 0.35,
    metalness: 0.15,
  });

  // 1. Main tapered bin container
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.6, 1.35, 6), bodyMat);
  body.position.y = 0.675;
  body.rotation.y = Math.PI / 6;
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.binType = binType;

  // 2. Base rubberized collar
  const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.65, 0.12, 6), trimMat);
  baseCollar.position.y = 0.06;
  baseCollar.rotation.y = Math.PI / 6;
  baseCollar.userData.binType = binType;

  // 3. Top collar rim
  const topCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.76, 0.12, 6), trimMat);
  topCollar.position.y = 1.36;
  topCollar.rotation.y = Math.PI / 6;
  topCollar.userData.binType = binType;

  // 4. Front high-DPI sign plate
  const signTex = createLabelTexture(cfg.title, cfg.subtitle, cfg.hex, cfg.accent, maxAnisotropy);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.4,
    metalness: 0.05,
  });
  const signPlate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.56, 0.06), signMat);
  signPlate.position.set(0, 0.78, 0.66);
  signPlate.rotation.x = -0.08;
  signPlate.userData.binType = binType;

  // 5. Hinged openable lid group (pivoted at back edge)
  const lid = new THREE.Group();
  lid.position.set(0, 1.42, -0.58);
  const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.77, 0.14, 6), lidMat);
  lidMesh.position.set(0, 0.07, 0.58);
  lidMesh.rotation.y = Math.PI / 6;
  lidMesh.castShadow = true;
  lidMesh.userData.binType = binType;

  const lidHandle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.1), trimMat);
  lidHandle.position.set(0, 0.17, 0.58);
  lidHandle.userData.binType = binType;

  lid.add(lidMesh, lidHandle);
  lid.rotation.x = -0.28; // slightly open ready to receive waste

  group.add(body, baseCollar, topCollar, signPlate, lid);
  return { group, lid };
}

/**
 * Builds a 4-part rotating 3D crafted trophy model shown when 3 inorganic items are assembled.
 */
export function buildCraftShowcaseMesh(): THREE.Group {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.3 });
  const potMat = new THREE.MeshPhysicalMaterial({
    color: 0x059669,
    roughness: 0.25,
    metalness: 0.15,
    clearcoat: 0.7,
  });
  const twineMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 });

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.18, 20), baseMat);
  pedestal.position.y = 0.09;
  pedestal.castShadow = true;

  const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.65, 20), potMat);
  vessel.position.y = 0.5;
  vessel.castShadow = true;

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.045, 10, 24), twineMat);
  band.position.y = 0.45;
  band.rotation.x = Math.PI / 2;

  // Succulent / brush accents on top
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 8), plantMat);
    frond.position.set(Math.cos(a) * 0.12, 0.94, Math.sin(a) * 0.12);
    frond.rotation.z = -Math.cos(a) * 0.35;
    frond.rotation.x = Math.sin(a) * 0.35;
    frond.castShadow = true;
    group.add(frond);
  }

  group.add(pedestal, vessel, band);
  return group;
}
