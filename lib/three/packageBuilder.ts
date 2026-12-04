import * as THREE from 'three';

export type PackageFinishKey = 'charcoal' | 'ivory' | 'champagne' | 'emerald';
export type PackagePresetKey = 'memorial' | 'conference';

export const PACKAGE_FINISHES: Record<
  PackageFinishKey,
  {
    label: string;
    boxHex: number;
    swatchCss: string;
    trayHex: number;
    ribbonHex: number;
    accentHex: number;
  }
> = {
  charcoal: {
    label: 'مشکی زغالی',
    boxHex: 0x262626,
    swatchCss: '#292929',
    trayHex: 0x1a1917,
    ribbonHex: 0xc6a56b,
    accentHex: 0xd4b475,
  },
  ivory: {
    label: 'عاجی گرم',
    boxHex: 0xf0ebe0,
    swatchCss: '#F0EBE0',
    trayHex: 0x33302c,
    ribbonHex: 0x292929,
    accentHex: 0xc6a56b,
  },
  champagne: {
    label: 'شامپاینی طلایی',
    boxHex: 0xd8c39b,
    swatchCss: '#C6A56B',
    trayHex: 0x24211d,
    ribbonHex: 0xf8f6f1,
    accentHex: 0x8f6f36,
  },
  emerald: {
    label: 'سبز یشمی تیره',
    boxHex: 0x1c312a,
    swatchCss: '#1C312A',
    trayHex: 0x13201b,
    ribbonHex: 0xc6a56b,
    accentHex: 0xd9ba7c,
  },
};

export interface ProceduralTextureSet {
  linenBump: THREE.CanvasTexture;
  travertineAlbedo: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  brushedMetal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  sealLabel: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Linen paper weave bump map (linear)
  const linenCanvas = document.createElement('canvas');
  linenCanvas.width = 256;
  linenCanvas.height = 256;
  const lCtx = linenCanvas.getContext('2d')!;
  lCtx.fillStyle = '#808080';
  lCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    lCtx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    lCtx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 2) {
    lCtx.fillStyle = x % 4 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
    lCtx.fillRect(x, 0, 1, 256);
  }
  const linenBump = new THREE.CanvasTexture(linenCanvas);
  linenBump.wrapS = THREE.RepeatWrapping;
  linenBump.wrapT = THREE.RepeatWrapping;
  linenBump.repeat.set(4, 4);
  linenBump.anisotropy = maxAnisotropy;

  // 2. Travertine stone albedo (sRGB) + bump
  const travCanvas = document.createElement('canvas');
  travCanvas.width = 512;
  travCanvas.height = 512;
  const tCtx = travCanvas.getContext('2d')!;
  tCtx.fillStyle = '#ddd6c7';
  tCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const y = (i * 19) % 512;
    const h = 2 + (i % 6);
    tCtx.fillStyle = i % 2 === 0 ? 'rgba(182, 170, 150, 0.25)' : 'rgba(248, 244, 236, 0.25)';
    tCtx.fillRect(0, y, 512, h);
  }
  const travertineAlbedo = new THREE.CanvasTexture(travCanvas);
  travertineAlbedo.colorSpace = THREE.SRGBColorSpace;
  travertineAlbedo.wrapS = THREE.RepeatWrapping;
  travertineAlbedo.wrapT = THREE.RepeatWrapping;
  travertineAlbedo.anisotropy = maxAnisotropy;

  const travBumpCanvas = document.createElement('canvas');
  travBumpCanvas.width = 256;
  travBumpCanvas.height = 256;
  const tbCtx = travBumpCanvas.getContext('2d')!;
  tbCtx.fillStyle = '#808080';
  tbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = (i * 37) % 256;
    const y = (i * 53) % 256;
    tbCtx.fillStyle = i % 3 === 0 ? '#686868' : '#969696';
    tbCtx.fillRect(x, y, 18 + (i % 24), 2);
  }
  const travertineBump = new THREE.CanvasTexture(travBumpCanvas);
  travertineBump.wrapS = THREE.RepeatWrapping;
  travertineBump.wrapT = THREE.RepeatWrapping;
  travertineBump.anisotropy = maxAnisotropy;

  // 3. Brushed metal roughness map
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 256;
  metalCanvas.height = 256;
  const mCtx = metalCanvas.getContext('2d')!;
  mCtx.fillStyle = '#707070';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 95 + ((y * 17) % 55);
    mCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    mCtx.fillRect(0, y, 256, 1);
  }
  const brushedMetal = new THREE.CanvasTexture(metalCanvas);
  brushedMetal.wrapS = THREE.RepeatWrapping;
  brushedMetal.wrapT = THREE.RepeatWrapping;
  brushedMetal.anisotropy = maxAnisotropy;

  // 4. Soft radial contact shadow
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 256;
  shCanvas.height = 256;
  const sCtx = shCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(20, 18, 15, 0.55)');
  grad.addColorStop(0.55, 'rgba(20, 18, 15, 0.22)');
  grad.addColorStop(1, 'rgba(20, 18, 15, 0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 5. Gold Seal Emblem Texture
  const sealCanvas = document.createElement('canvas');
  sealCanvas.width = 256;
  sealCanvas.height = 256;
  const slCtx = sealCanvas.getContext('2d')!;
  slCtx.fillStyle = '#C6A56B';
  slCtx.fillRect(0, 0, 256, 256);
  slCtx.strokeStyle = '#6E5528';
  slCtx.lineWidth = 6;
  slCtx.beginPath();
  slCtx.arc(128, 128, 108, 0, Math.PI * 2);
  slCtx.stroke();
  slCtx.lineWidth = 2;
  slCtx.beginPath();
  slCtx.arc(128, 128, 92, 0, Math.PI * 2);
  slCtx.stroke();
  slCtx.fillStyle = '#4A3818';
  slCtx.font = 'bold 42px sans-serif';
  slCtx.textAlign = 'center';
  slCtx.textBaseline = 'middle';
  slCtx.fillText('آیین‌مهر', 128, 128);
  const sealLabel = new THREE.CanvasTexture(sealCanvas);
  sealLabel.colorSpace = THREE.SRGBColorSpace;
  sealLabel.anisotropy = maxAnisotropy;

  return {
    linenBump,
    travertineAlbedo,
    travertineBump,
    brushedMetal,
    contactShadow,
    sealLabel,
    dispose: () => {
      linenBump.dispose();
      travertineAlbedo.dispose();
      travertineBump.dispose();
      brushedMetal.dispose();
      contactShadow.dispose();
      sealLabel.dispose();
    },
  };
}

function createRoundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hd = d / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

export interface BuiltPackageRig {
  root: THREE.Group;
  lidGroup: THREE.Group;
  trayGroup: THREE.Group;
  itemsGroup: THREE.Group;
  memorialItems: THREE.Group;
  conferenceItems: THREE.Group;
  boxMat: THREE.MeshStandardMaterial;
  trayMat: THREE.MeshStandardMaterial;
  ribbonMat: THREE.MeshPhysicalMaterial;
  goldMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export function buildLuxuryPackageRig(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): BuiltPackageRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const root = new THREE.Group();

  // Materials
  const boxMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: PACKAGE_FINISHES.charcoal.boxHex,
      roughness: 0.78,
      metalness: 0.05,
      bumpMap: textures.linenBump,
      bumpScale: 0.012,
    })
  );

  const trayMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: PACKAGE_FINISHES.charcoal.trayHex,
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const ribbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: PACKAGE_FINISHES.charcoal.ribbonHex,
      roughness: 0.32,
      metalness: 0.15,
      sheen: 0.85,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color(0xfff4dc),
    })
  );

  const goldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4b475,
      roughness: 0.22,
      metalness: 0.92,
      roughnessMap: textures.brushedMetal,
      anisotropy: 0.75,
      clearcoat: 0.3,
    })
  );

  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x202124,
      roughness: 0.38,
      metalness: 0.78,
      roughnessMap: textures.brushedMetal,
    })
  );

  const ivoryPaperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f3e9,
      roughness: 0.84,
      metalness: 0.02,
      bumpMap: textures.linenBump,
      bumpScale: 0.008,
    })
  );

  const amberGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9c5a25,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 1.0,
      ior: 1.52,
      thickness: 0.6,
      clearcoat: 1.0,
    })
  );

  const ceramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4efe4,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
    })
  );

  const sealFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.sealLabel,
      roughness: 0.3,
      metalness: 0.65,
    })
  );

  // 1. Base Box (Primary Silhouette - beveled ExtrudeGeometry resting flush on y = 0)
  const boxWidth = 2.6;
  const boxDepth = 2.0;
  const boxHeight = 0.62;
  const baseShape = createRoundedRectShape(boxWidth, boxDepth, 0.08);
  const baseGeo = trackGeo(
    new THREE.ExtrudeGeometry(baseShape, {
      depth: boxHeight,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    })
  );
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, 0.03, 0);
  const baseMesh = new THREE.Mesh(baseGeo, boxMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  root.add(baseMesh);

  // Gold chamfered plinth collar around bottom of box
  const collarShape = createRoundedRectShape(boxWidth + 0.05, boxDepth + 0.05, 0.08);
  const collarGeo = trackGeo(
    new THREE.ExtrudeGeometry(collarShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  collarGeo.rotateX(-Math.PI / 2);
  collarGeo.translate(0, 0.01, 0);
  const collarMesh = new THREE.Mesh(collarGeo, goldMat);
  collarMesh.castShadow = true;
  root.add(collarMesh);

  // 2. Interior Velvet / Foam Tray Group
  const trayGroup = new THREE.Group();
  const trayShape = createRoundedRectShape(boxWidth - 0.16, boxDepth - 0.16, 0.05);
  const trayGeo = trackGeo(
    new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  trayGeo.rotateX(-Math.PI / 2);
  trayGeo.translate(0, 0.56, 0);
  const trayMesh = new THREE.Mesh(trayGeo, trayMat);
  trayMesh.receiveShadow = true;
  trayGroup.add(trayMesh);

  // Gold inner frame rim
  const frameGeo = trackGeo(new THREE.BoxGeometry(boxWidth - 0.14, 0.025, boxDepth - 0.14));
  const frameMesh = new THREE.Mesh(frameGeo, goldMat);
  frameMesh.position.set(0, 0.68, 0);
  trayGroup.add(frameMesh);
  root.add(trayGroup);

  // 3. Curated Inner Items Group
  const itemsGroup = new THREE.Group();
  root.add(itemsGroup);

  // --- MEMORIAL ITEMS GROUP (3-part composite items) ---
  const memorialItems = new THREE.Group();
  itemsGroup.add(memorialItems);

  // 3A. Rosewater Flask (LatheGeometry + Gold Collar + Stopper)
  const flaskGroup = new THREE.Group();
  const flaskPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.27, 0.42),
    new THREE.Vector2(0.14, 0.58),
    new THREE.Vector2(0.08, 0.64),
    new THREE.Vector2(0.08, 0.78),
    new THREE.Vector2(0.105, 0.8),
    new THREE.Vector2(0.0, 0.8),
  ];
  const flaskBodyGeo = trackGeo(new THREE.LatheGeometry(flaskPoints, 28));
  const flaskBody = new THREE.Mesh(flaskBodyGeo, amberGlassMat);
  flaskBody.castShadow = true;
  flaskGroup.add(flaskBody);

  const flaskCollarGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 24));
  const flaskCollar = new THREE.Mesh(flaskCollarGeo, goldMat);
  flaskCollar.position.y = 0.78;
  flaskGroup.add(flaskCollar);

  const flaskCapGeo = trackGeo(new THREE.SphereGeometry(0.085, 20, 16));
  const flaskCap = new THREE.Mesh(flaskCapGeo, goldMat);
  flaskCap.position.y = 0.88;
  flaskGroup.add(flaskCap);

  flaskGroup.rotation.z = Math.PI / 2;
  flaskGroup.position.set(-0.35, 0.96, -0.45);
  memorialItems.add(flaskGroup);

  // 3B. Artisanal Dates / Saffron Tin (Beveled Cylinder + Gold Lid + Rim)
  const tinGroup = new THREE.Group();
  const tinBodyGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 32));
  const tinBody = new THREE.Mesh(tinBodyGeo, darkMetalMat);
  tinBody.position.y = 0.14;
  tinBody.castShadow = true;
  tinGroup.add(tinBody);

  const tinLidGeo = trackGeo(new THREE.CylinderGeometry(0.335, 0.335, 0.06, 32));
  const tinLid = new THREE.Mesh(tinLidGeo, goldMat);
  tinLid.position.y = 0.29;
  tinLid.castShadow = true;
  tinGroup.add(tinLid);

  const tinMedallionGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.015, 28));
  const tinMedallion = new THREE.Mesh(tinMedallionGeo, sealFaceMat);
  tinMedallion.position.y = 0.325;
  tinGroup.add(tinMedallion);

  tinGroup.position.set(-0.68, 0.69, 0.38);
  memorialItems.add(tinGroup);

  // 3C. Embossed Tribute Booklet (Cover + Pages + Gold Spine + Tassel)
  const bookGroup = new THREE.Group();
  const bookCoverGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.12, 1.32));
  const bookCover = new THREE.Mesh(bookCoverGeo, ivoryPaperMat);
  bookCover.position.y = 0.06;
  bookCover.castShadow = true;
  bookGroup.add(bookCover);

  const bookSpineGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.135, 1.33));
  const bookSpine = new THREE.Mesh(bookSpineGeo, goldMat);
  bookSpine.position.set(-0.45, 0.06, 0);
  bookGroup.add(bookSpine);

  const bookPlaqueGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.015, 0.3));
  const bookPlaque = new THREE.Mesh(bookPlaqueGeo, goldMat);
  bookPlaque.position.set(0.04, 0.125, -0.1);
  bookGroup.add(bookPlaque);

  bookGroup.position.set(0.58, 0.69, 0.06);
  memorialItems.add(bookGroup);

  // 3D. Botanical White Sprig Accent (TubeGeometry stem + petal buds)
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 0.72, 0.65),
    new THREE.Vector3(0.0, 0.76, 0.55),
    new THREE.Vector3(0.28, 0.78, 0.42),
  ]);
  const stemGeo = trackGeo(new THREE.TubeGeometry(stemCurve, 16, 0.015, 8, false));
  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4f634b, roughness: 0.75, metalness: 0.02 })
  );
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  memorialItems.add(stemMesh);

  const budGeo = trackGeo(new THREE.SphereGeometry(0.045, 12, 10));
  const budOffsets = [
    [-0.08, 0.77, 0.58],
    [0.08, 0.79, 0.51],
    [0.24, 0.8, 0.44],
  ];
  for (const [bx, by, bz] of budOffsets) {
    const bud = new THREE.Mesh(budGeo, ceramicMat);
    bud.position.set(bx, by, bz);
    memorialItems.add(bud);
  }

  // --- CONFERENCE ITEMS GROUP (3-part composite executive items) ---
  const conferenceItems = new THREE.Group();
  conferenceItems.visible = false;
  itemsGroup.add(conferenceItems);

  // 3E. Matte Vacuum Tumbler (LatheGeometry + Steel Rim + Lid)
  const tumblerGroup = new THREE.Group();
  const tumblerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.26, 0.85),
    new THREE.Vector2(0.26, 0.96),
    new THREE.Vector2(0.0, 0.96),
  ];
  const tumblerBodyGeo = trackGeo(new THREE.LatheGeometry(tumblerPts, 28));
  const tumblerBody = new THREE.Mesh(tumblerBodyGeo, darkMetalMat);
  tumblerBody.castShadow = true;
  tumblerGroup.add(tumblerBody);

  const tumblerRimGeo = trackGeo(new THREE.TorusGeometry(0.258, 0.018, 12, 28));
  tumblerRimGeo.rotateX(Math.PI / 2);
  const tumblerRim = new THREE.Mesh(tumblerRimGeo, goldMat);
  tumblerRim.position.y = 0.86;
  tumblerGroup.add(tumblerRim);

  tumblerGroup.rotation.z = Math.PI / 2;
  tumblerGroup.position.set(-0.22, 0.95, -0.45);
  conferenceItems.add(tumblerGroup);

  // 3F. Leather Executive Notebook + Gold Clasp
  const notebookGroup = new THREE.Group();
  const nbGeo = trackGeo(new THREE.BoxGeometry(1.05, 0.16, 1.38));
  const nbMesh = new THREE.Mesh(nbGeo, darkMetalMat);
  nbMesh.position.y = 0.08;
  nbMesh.castShadow = true;
  notebookGroup.add(nbMesh);

  const nbPagesGeo = trackGeo(new THREE.BoxGeometry(0.98, 0.11, 1.32));
  const nbPages = new THREE.Mesh(nbPagesGeo, ivoryPaperMat);
  nbPages.position.set(0.02, 0.08, 0);
  notebookGroup.add(nbPages);

  const nbStrapGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.17, 1.4));
  const nbStrap = new THREE.Mesh(nbStrapGeo, goldMat);
  nbStrap.position.set(0.32, 0.08, 0);
  notebookGroup.add(nbStrap);

  notebookGroup.position.set(0.55, 0.69, 0.04);
  conferenceItems.add(notebookGroup);

  // 3G. Milled Brass Pen (LatheGeometry barrel + clip)
  const penGroup = new THREE.Group();
  const penPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.018, 0.12),
    new THREE.Vector2(0.042, 0.25),
    new THREE.Vector2(0.042, 1.05),
    new THREE.Vector2(0.036, 1.12),
    new THREE.Vector2(0.0, 1.12),
  ];
  const penGeo = trackGeo(new THREE.LatheGeometry(penPts, 20));
  const penMesh = new THREE.Mesh(penGeo, goldMat);
  penMesh.castShadow = true;
  penGroup.add(penMesh);

  const penClipGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.28, 0.02));
  const penClip = new THREE.Mesh(penClipGeo, darkMetalMat);
  penClip.position.set(0.046, 0.9, 0);
  penGroup.add(penClip);

  penGroup.rotation.z = Math.PI / 2;
  penGroup.position.set(-0.2, 0.74, 0.54);
  conferenceItems.add(penGroup);

  // 3H. Ceramic Espresso Cup / Powerbank Module
  const pbGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.14, 0.44));
  const pbMesh = new THREE.Mesh(pbGeo, goldMat);
  pbMesh.position.set(-0.62, 0.77, 0.15);
  pbMesh.castShadow = true;
  conferenceItems.add(pbMesh);

  // 4. Telescoping Lid + Satin Ribbon + Wax/Gold Seal Group
  const lidGroup = new THREE.Group();
  const lidShape = createRoundedRectShape(boxWidth + 0.06, boxDepth + 0.06, 0.09);
  const lidGeo = trackGeo(
    new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    })
  );
  lidGeo.rotateX(-Math.PI / 2);
  lidGeo.translate(0, 0.56, 0);
  const lidMesh = new THREE.Mesh(lidGeo, boxMat);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lidGroup.add(lidMesh);

  // Satin Cross Ribbons on Lid
  const ribbonZGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.27, boxDepth + 0.13));
  const ribbonZ = new THREE.Mesh(ribbonZGeo, ribbonMat);
  ribbonZ.position.set(0, 0.67, 0);
  ribbonZ.castShadow = true;
  lidGroup.add(ribbonZ);

  const ribbonXGeo = trackGeo(new THREE.BoxGeometry(boxWidth + 0.13, 0.27, 0.22));
  const ribbonX = new THREE.Mesh(ribbonXGeo, ribbonMat);
  ribbonX.position.set(0, 0.67, 0);
  ribbonX.castShadow = true;
  lidGroup.add(ribbonX);

  // Gold Medallion Seal on Ribbon Intersection
  const sealRimGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.25, 0.04, 32));
  const sealRim = new THREE.Mesh(sealRimGeo, goldMat);
  sealRim.position.set(0, 0.825, 0);
  sealRim.castShadow = true;
  lidGroup.add(sealRim);

  const sealFaceGeo = trackGeo(new THREE.CylinderGeometry(0.19, 0.19, 0.045, 32));
  const sealFace = new THREE.Mesh(sealFaceGeo, sealFaceMat);
  sealFace.position.set(0, 0.827, 0);
  lidGroup.add(sealFace);

  root.add(lidGroup);

  // 5. Travertine Studio Plinth + Radial Contact Shadow (y <= 0)
  const plinthGeo = trackGeo(new THREE.CylinderGeometry(2.6, 2.75, 0.32, 48));
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.travertineAlbedo,
      bumpMap: textures.travertineBump,
      bumpScale: 0.015,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = -0.16;
  plinthMesh.receiveShadow = true;
  root.add(plinthMesh);

  const shadowGeo = trackGeo(new THREE.CircleGeometry(2.15, 48));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  const contactShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadowMesh.position.y = 0.008;
  root.add(contactShadowMesh);

  return {
    root,
    lidGroup,
    trayGroup,
    itemsGroup,
    memorialItems,
    conferenceItems,
    boxMat,
    trayMat,
    ribbonMat,
    goldMat,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
