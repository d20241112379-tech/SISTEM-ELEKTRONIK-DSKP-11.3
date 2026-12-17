import * as THREE from "three";
import type { ComponentId } from "../data/electronicsData";

export interface Component3DHandle {
  id: ComponentId;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  focusPosition: THREE.Vector3;
  cameraOffset: THREE.Vector3;
  highlightRings: THREE.Mesh[];
  switchLever?: THREE.Group;
  ledDomeMat?: THREE.MeshPhysicalMaterial;
  buzzerPulseRing?: THREE.Mesh;
}

export interface CircuitLabAssets {
  boardGroup: THREE.Group;
  components: Record<ComponentId, Component3DHandle>;
  hitMeshes: THREE.Mesh[];
  electronPulses: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }[];
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.28)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPcbSurfaceTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d")!;

  // Deep solder-mask midnight teal-slate base
  ctx.fillStyle = "#0B1E28";
  ctx.fillRect(0, 0, 2048, 1280);

  // Subtle precision grid
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 2048; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1280);
    ctx.stroke();
  }
  for (let y = 0; y <= 1280; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(2048, y);
    ctx.stroke();
  }

  // Copper PCB traces
  ctx.strokeStyle = "#164E63";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const tracePaths = [
    [
      [260, 420],
      [640, 420],
      [640, 400],
      [1024, 400],
      [1408, 400],
      [1720, 400],
    ],
    [
      [1720, 400],
      [1720, 880],
      [1408, 880],
      [1024, 880],
      [640, 880],
      [340, 880],
      [340, 420],
    ],
    [
      [640, 400],
      [640, 880],
    ],
    [
      [1024, 400],
      [1024, 880],
    ],
    [
      [1408, 400],
      [1408, 880],
    ],
  ];

  tracePaths.forEach((pts) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  });

  // Silkscreen station frames & labels
  const stations: Array<{ x: number; y: number; code: string; label: string }> = [
    { x: 420, y: 400, code: "SW1", label: "SUIS" },
    { x: 1024, y: 400, code: "R1", label: "PERINTANG" },
    { x: 1628, y: 400, code: "D1", label: "DIOD / LED" },
    { x: 420, y: 880, code: "Q1", label: "TRANSISTOR" },
    { x: 1024, y: 880, code: "C1", label: "PEMUAT" },
    { x: 1628, y: 880, code: "BZ1", label: "PEMBAZ" },
  ];

  stations.forEach((st) => {
    ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(st.x - 190, st.y - 145, 380, 290);

    ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
    ctx.font = "bold 28px monospace";
    ctx.textAlign = "left";
    ctx.fillText(st.code, st.x - 170, st.y - 106);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(st.label, st.x + 170, st.y - 106);
  });

  // Silkscreen title strip
  ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MAKMAL LITAR SISTEM ELEKTRONIK · REKA CIPTA T5 (SK 11.3)", 1024, 1215);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createBuzzerTopTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#161B22";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concentric acoustic housing ring
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  // Plus polarity mark
  ctx.strokeStyle = "#F8FAFC";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(256, 65);
  ctx.lineTo(256, 115);
  ctx.moveTo(231, 90);
  ctx.lineTo(281, 90);
  ctx.stroke();

  // Minus polarity mark
  ctx.beginPath();
  ctx.moveTo(231, 422);
  ctx.lineTo(281, 422);
  ctx.stroke();

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("PIEZO 3-24V", 256, 375);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createTransistorLabelTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#181B20";
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 36px monospace";
  ctx.textAlign = "center";
  ctx.fillText("2N2222A", 128, 100);
  ctx.font = "bold 28px monospace";
  ctx.fillStyle = "#38BDF8";
  ctx.fillText("C   B   E", 128, 165);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildCircuitLabScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): CircuitLabAssets {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const shadowTex = trackTex(createContactShadowTexture());
  const pcbTex = trackTex(createPcbSurfaceTexture(maxAniso));
  const buzzerTex = trackTex(createBuzzerTopTexture(maxAniso));
  const transistorTex = trackTex(createTransistorLabelTexture(maxAniso));

  const boardGroup = new THREE.Group();

  // Shared metallic and dielectric materials (varied roughness & metalness >= 0.25 contrast)
  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.16 })
  );
  const tinnedWireMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.88, roughness: 0.24 })
  );
  const solderMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 })
  );
  const darkEpoxyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x161b22, metalness: 0.08, roughness: 0.62 })
  );

  // PCB Board Base
  const pcbWidth = 11.2;
  const pcbDepth = 7.0;
  const pcbThickness = 0.22;
  const pcbTopY = pcbThickness;

  const pcbCoreGeo = trackGeo(new THREE.BoxGeometry(pcbWidth, pcbThickness, pcbDepth));
  const pcbSideMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f2e3a, metalness: 0.15, roughness: 0.65 })
  );
  const pcbTopMat = trackMat(
    new THREE.MeshStandardMaterial({ map: pcbTex, metalness: 0.18, roughness: 0.42 })
  );
  const pcbMesh = new THREE.Mesh(pcbCoreGeo, [
    pcbSideMat,
    pcbSideMat,
    pcbTopMat,
    pcbSideMat,
    pcbSideMat,
    pcbSideMat,
  ]);
  pcbMesh.position.y = pcbThickness / 2;
  pcbMesh.receiveShadow = !isSoftwareGl;
  pcbMesh.castShadow = !isSoftwareGl;
  boardGroup.add(pcbMesh);

  // Lab Workbench Desk Plane below PCB
  const benchGeo = trackGeo(new THREE.PlaneGeometry(46, 46));
  const benchMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x070b12, metalness: 0.12, roughness: 0.82 })
  );
  const benchMesh = new THREE.Mesh(benchGeo, benchMat);
  benchMesh.rotation.x = -Math.PI / 2;
  benchMesh.position.y = -0.18;
  benchMesh.receiveShadow = !isSoftwareGl;
  boardGroup.add(benchMesh);

  // 4 Corner Brass Standoff Pillars (PCB grounded to bench)
  const standoffGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 6));
  const screwHeadGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12));
  const standoffOffsets = [
    [-pcbWidth / 2 + 0.35, -pcbDepth / 2 + 0.35],
    [pcbWidth / 2 - 0.35, -pcbDepth / 2 + 0.35],
    [-pcbWidth / 2 + 0.35, pcbDepth / 2 - 0.35],
    [pcbWidth / 2 - 0.35, pcbDepth / 2 - 0.35],
  ];
  standoffOffsets.forEach(([sx, sz]) => {
    const pillar = new THREE.Mesh(standoffGeo, brassMat);
    pillar.position.set(sx, -0.06, sz);
    boardGroup.add(pillar);
    const screw = new THREE.Mesh(screwHeadGeo, chromeMat);
    screw.position.set(sx, pcbTopY + 0.03, sz);
    boardGroup.add(screw);
  });

  // Helper for radial contact shadow and selection ring
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.9, 1.9));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );

  const ringGeo = trackGeo(new THREE.RingGeometry(0.95, 1.06, 48));

  const createStationShell = (
    id: ComponentId,
    x: number,
    z: number,
    accentHex: number,
    camOffset: THREE.Vector3
  ) => {
    const group = new THREE.Group();
    group.position.set(x, pcbTopY, z);

    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.008;
    group.add(contactShadow);

    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: accentHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const highlightRing = new THREE.Mesh(ringGeo, ringMat);
    highlightRing.rotation.x = -Math.PI / 2;
    highlightRing.position.y = 0.015;
    group.add(highlightRing);

    // Simplified invisible hitbox on Layer 1 for crisp raycasting
    const hitGeo = trackGeo(new THREE.BoxGeometry(2.1, 1.9, 1.9));
    const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = 0.9;
    hitMesh.layers.set(1);
    hitMesh.userData.componentId = id;
    group.add(hitMesh);

    boardGroup.add(group);

    return {
      group,
      hitMesh,
      highlightRing,
      focusPosition: new THREE.Vector3(x, pcbTopY + 0.5, z),
      cameraOffset: camOffset,
    };
  };

  // Solder pad helper
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 16));
  const addPad = (parent: THREE.Group, px: number, pz: number) => {
    const pad = new THREE.Mesh(padGeo, solderMat);
    pad.position.set(px, 0.02, pz);
    parent.add(pad);
  };

  // 1. SUIS (x = -3.3, z = -1.35) — 9 parts
  const suisStation = createStationShell(
    "suis",
    -3.3,
    -1.35,
    0x06b6d4,
    new THREE.Vector3(0.4, 2.2, 3.0)
  );
  const suisBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.1, roughness: 0.65 })
  );
  const suisHousing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.58, 0.62)), suisBodyMat);
  suisHousing.position.y = 0.34;
  suisHousing.castShadow = !isSoftwareGl;
  suisStation.group.add(suisHousing);

  const suisPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 0.08, 0.66)), chromeMat);
  suisPlate.position.y = 0.66;
  suisStation.group.add(suisPlate);

  const suisBushing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 24)),
    chromeMat
  );
  suisBushing.position.y = 0.87;
  suisStation.group.add(suisBushing);

  const suisNut = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.09, 6)),
    chromeMat
  );
  suisNut.position.y = 0.78;
  suisStation.group.add(suisNut);

  const suisWasher = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24)),
    tinnedWireMat
  );
  suisWasher.position.y = 0.72;
  suisStation.group.add(suisWasher);

  // Pivoting toggle lever
  const leverPivot = new THREE.Group();
  leverPivot.position.y = 0.98;
  leverPivot.rotation.z = -0.35;
  const leverStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.055, 0.62, 18)),
    chromeMat
  );
  leverStem.position.y = 0.31;
  leverStem.castShadow = !isSoftwareGl;
  leverPivot.add(leverStem);
  const leverTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 16, 16)), chromeMat);
  leverTip.position.y = 0.62;
  leverPivot.add(leverTip);
  suisStation.group.add(leverPivot);

  // 3 Brass solder lugs underneath
  const lugGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.16, 0.18));
  [-0.28, 0, 0.28].forEach((lx) => {
    const lug = new THREE.Mesh(lugGeo, brassMat);
    lug.position.set(lx, 0.08, 0);
    suisStation.group.add(lug);
    addPad(suisStation.group, lx, 0);
  });

  // 2. PERINTANG (x = 0, z = -1.35) — 9 parts (Lathe dumbbell ceramic + 4 color bands + 2 curved leads)
  const perintangStation = createStationShell(
    "perintang",
    0,
    -1.35,
    0xf59e0b,
    new THREE.Vector3(0, 2.0, 2.9)
  );
  const resistorProfile = [
    new THREE.Vector2(0, -0.62),
    new THREE.Vector2(0.24, -0.62),
    new THREE.Vector2(0.28, -0.45),
    new THREE.Vector2(0.22, -0.25),
    new THREE.Vector2(0.22, 0.25),
    new THREE.Vector2(0.28, 0.45),
    new THREE.Vector2(0.24, 0.62),
    new THREE.Vector2(0, 0.62),
  ];
  const resistorBodyGeo = trackGeo(new THREE.LatheGeometry(resistorProfile, 28));
  resistorBodyGeo.rotateZ(Math.PI / 2);
  const resistorCeramicMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd6b88d, metalness: 0.05, roughness: 0.58 })
  );
  const resistorBody = new THREE.Mesh(resistorBodyGeo, resistorCeramicMat);
  resistorBody.position.y = 0.48;
  resistorBody.castShadow = !isSoftwareGl;
  perintangStation.group.add(resistorBody);

  // 4 Resistor color bands (Brown, Black, Red, Gold)
  const bandColors = [0x6b3a1e, 0x111827, 0xdc2626, 0xd4af37];
  const bandPositions = [-0.34, -0.14, 0.06, 0.34];
  const bandGeo = trackGeo(new THREE.CylinderGeometry(0.232, 0.232, 0.075, 24));
  bandGeo.rotateZ(Math.PI / 2);
  bandPositions.forEach((bx, idx) => {
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: bandColors[idx],
        metalness: idx === 3 ? 0.85 : 0.08,
        roughness: idx === 3 ? 0.25 : 0.45,
      })
    );
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.position.set(bx, 0.48, 0);
    perintangStation.group.add(band);
  });

  // Bent axial copper leads
  [-1, 1].forEach((dir) => {
    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.6, 0.48, 0),
      new THREE.Vector3(dir * 0.85, 0.48, 0),
      new THREE.Vector3(dir * 0.92, 0.36, 0),
      new THREE.Vector3(dir * 0.92, 0.02, 0),
    ]);
    const leadGeo = trackGeo(new THREE.TubeGeometry(leadCurve, 20, 0.035, 10, false));
    const lead = new THREE.Mesh(leadGeo, tinnedWireMat);
    lead.castShadow = !isSoftwareGl;
    perintangStation.group.add(lead);
    addPad(perintangStation.group, dir * 0.92, 0);
  });

  // 3. DIOD + LED (x = 3.3, z = -1.35) — 8 parts
  const diodStation = createStationShell(
    "diod",
    3.3,
    -1.35,
    0xef4444,
    new THREE.Vector3(-0.3, 2.1, 2.9)
  );
  // Silicon diode 1N4007
  const diodeCylinder = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 24)).rotateZ(Math.PI / 2),
    darkEpoxyMat
  );
  diodeCylinder.position.set(-0.2, 0.38, 0.25);
  diodeCylinder.castShadow = !isSoftwareGl;
  diodStation.group.add(diodeCylinder);

  const cathodeRing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.184, 0.184, 0.12, 24)).rotateZ(Math.PI / 2),
    chromeMat
  );
  cathodeRing.position.set(0.04, 0.38, 0.25);
  diodStation.group.add(cathodeRing);

  [-1, 1].forEach((dir) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2 + dir * 0.35, 0.38, 0.25),
      new THREE.Vector3(-0.2 + dir * 0.58, 0.38, 0.25),
      new THREE.Vector3(-0.2 + dir * 0.62, 0.02, 0.25),
    ]);
    const lead = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 14, 0.032, 8, false)),
      tinnedWireMat
    );
    diodStation.group.add(lead);
    addPad(diodStation.group, -0.2 + dir * 0.62, 0.25);
  });

  // Translucent LED beside rectifier diode
  const ledDomeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.65 : 0.88,
    })
  );
  const ledBaseLip = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24)),
    ledDomeMat
  );
  ledBaseLip.position.set(0.42, 0.34, -0.32);
  diodStation.group.add(ledBaseLip);

  const ledBarrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 24)),
    ledDomeMat
  );
  ledBarrel.position.set(0.42, 0.54, -0.32);
  diodStation.group.add(ledBarrel);

  const ledTop = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
    ledDomeMat
  );
  ledTop.position.set(0.42, 0.72, -0.32);
  diodStation.group.add(ledTop);

  // LED metal leads
  [-0.08, 0.08].forEach((lx) => {
    const leg = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8)),
      tinnedWireMat
    );
    leg.position.set(0.42 + lx, 0.17, -0.32);
    diodStation.group.add(leg);
    addPad(diodStation.group, 0.42 + lx, -0.32);
  });

  // 4. TRANSISTOR TO-92 (x = -3.3, z = 1.35) — 7 parts
  const transistorStation = createStationShell(
    "transistor",
    -3.3,
    1.35,
    0x38bdf8,
    new THREE.Vector3(0.4, 2.0, 3.0)
  );
  // Extruded D-profile TO-92 body
  const dShape = new THREE.Shape();
  dShape.moveTo(-0.34, 0.14);
  dShape.lineTo(0.34, 0.14);
  dShape.absarc(0, 0.14, 0.34, 0, Math.PI, true);
  dShape.closePath();

  const to92Geo = trackGeo(
    new THREE.ExtrudeGeometry(dShape, {
      depth: 0.62,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    })
  );
  to92Geo.rotateX(-Math.PI / 2);
  const to92Body = new THREE.Mesh(to92Geo, darkEpoxyMat);
  to92Body.position.set(0, 0.56, 0.1);
  to92Body.castShadow = !isSoftwareGl;
  transistorStation.group.add(to92Body);

  // Front silkscreen face plate
  const facePlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: transistorTex,
      roughness: 0.55,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const facePlate = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.62, 0.55)), facePlateMat);
  facePlate.position.set(0, 0.88, 0.275);
  transistorStation.group.add(facePlate);

  // 3 Splayed metal legs (C, B, E)
  [-0.22, 0, 0.22].forEach((lx) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(lx * 0.65, 0.56, 0.02),
      new THREE.Vector3(lx, 0.28, 0.02),
      new THREE.Vector3(lx, 0.02, 0.02),
    ]);
    const leg = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(legCurve, 10, 0.032, 8, false)),
      brassMat
    );
    leg.castShadow = !isSoftwareGl;
    transistorStation.group.add(leg);
    addPad(transistorStation.group, lx, 0.02);
  });

  // 5. PEMUAT / CAPACITOR (x = 0, z = 1.35) — 8 parts
  const pemuatStation = createStationShell(
    "pemuat",
    0,
    1.35,
    0x60a5fa,
    new THREE.Vector3(0, 2.2, 3.0)
  );
  const capSleeveMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x172554, metalness: 0.22, roughness: 0.38 })
  );
  const capBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 1.08, 32)),
    capSleeveMat
  );
  capBody.position.y = 0.72;
  capBody.castShadow = !isSoftwareGl;
  pemuatStation.group.add(capBody);

  // Brushed aluminum top disc
  const capTopDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 32)),
    chromeMat
  );
  capTopDisc.position.y = 1.26;
  pemuatStation.group.add(capTopDisc);

  // Cross vent grooves on aluminum cap
  const ventBarGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.02, 0.03));
  const vent1 = new THREE.Mesh(ventBarGeo, darkEpoxyMat);
  vent1.position.y = 1.28;
  vent1.rotation.y = Math.PI / 4;
  pemuatStation.group.add(vent1);
  const vent2 = new THREE.Mesh(ventBarGeo, darkEpoxyMat);
  vent2.position.y = 1.28;
  vent2.rotation.y = -Math.PI / 4;
  pemuatStation.group.add(vent2);

  // Polarity negative stripe on side
  const stripeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.1, roughness: 0.5 })
  );
  const polarityStripe = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(0.426, 0.426, 0.96, 12, 1, true, -0.22, 0.44)
    ),
    stripeMat
  );
  polarityStripe.position.y = 0.72;
  pemuatStation.group.add(polarityStripe);

  // Bottom rubber bung + 2 axial leads
  const capBung = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 24)),
    darkEpoxyMat
  );
  capBung.position.y = 0.18;
  pemuatStation.group.add(capBung);

  [-0.16, 0.16].forEach((lx) => {
    const leg = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.2, 10)),
      tinnedWireMat
    );
    leg.position.set(lx, 0.1, 0);
    pemuatStation.group.add(leg);
    addPad(pemuatStation.group, lx, 0);
  });

  // 6. PEMBAZ / BUZZER (x = 3.3, z = 1.35) — 8 parts
  const pembazStation = createStationShell(
    "pembaz",
    3.3,
    1.35,
    0x10b981,
    new THREE.Vector3(-0.3, 2.2, 3.0)
  );
  const buzzerShell = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.68, 36)),
    darkEpoxyMat
  );
  buzzerShell.position.y = 0.36;
  buzzerShell.castShadow = !isSoftwareGl;
  pembazStation.group.add(buzzerShell);

  const buzzerTopCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: buzzerTex,
      roughness: 0.48,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const buzzerTopCap = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.58, 36)),
    buzzerTopCapMat
  );
  buzzerTopCap.rotation.x = -Math.PI / 2;
  buzzerTopCap.position.y = 0.705;
  pembazStation.group.add(buzzerTopCap);

  // Top rim torus bevel
  const buzzerRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.6, 0.035, 12, 36)),
    darkEpoxyMat
  );
  buzzerRim.rotation.x = Math.PI / 2;
  buzzerRim.position.y = 0.69;
  pembazStation.group.add(buzzerRim);

  // Central acoustic hole + inner brass piezo disc
  const holeRim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 24)),
    brassMat
  );
  holeRim.position.y = 0.695;
  pembazStation.group.add(holeRim);

  const acousticHole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.9 }))
  );
  acousticHole.position.y = 0.7;
  pembazStation.group.add(acousticHole);

  // Animated acoustic pulse halo ring (visible when circuit energized)
  const pulseRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    })
  );
  const buzzerPulseRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.22, 0.3, 32)),
    pulseRingMat
  );
  buzzerPulseRing.rotation.x = -Math.PI / 2;
  buzzerPulseRing.position.y = 0.74;
  pembazStation.group.add(buzzerPulseRing);

  // 2 Bottom pins
  [-0.28, 0.28].forEach((lx) => {
    const pin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 10)),
      brassMat
    );
    pin.position.set(lx, 0.07, 0);
    pembazStation.group.add(pin);
    addPad(pembazStation.group, lx, 0);
  });

  // Animated Electron Pulse Paths along the PCB copper traces
  const pulseLoops = [
    new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-4.2, pcbTopY + 0.05, -1.35),
        new THREE.Vector3(-3.3, pcbTopY + 0.05, -1.35),
        new THREE.Vector3(0, pcbTopY + 0.05, -1.35),
        new THREE.Vector3(3.3, pcbTopY + 0.05, -1.35),
        new THREE.Vector3(3.9, pcbTopY + 0.05, 0),
        new THREE.Vector3(3.3, pcbTopY + 0.05, 1.35),
        new THREE.Vector3(0, pcbTopY + 0.05, 1.35),
        new THREE.Vector3(-3.3, pcbTopY + 0.05, 1.35),
        new THREE.Vector3(-4.2, pcbTopY + 0.05, 0),
      ],
      true
    ),
  ];

  const pulseGeo = trackGeo(new THREE.SphereGeometry(0.075, 12, 12));
  const pulseMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  const electronPulses: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(pulseGeo, pulseMat);
    mesh.visible = false;
    boardGroup.add(mesh);
    electronPulses.push({
      mesh,
      curve: pulseLoops[0],
      offset: i / 12,
    });
  }

  const components: Record<ComponentId, Component3DHandle> = {
    suis: {
      id: "suis",
      group: suisStation.group,
      hitMesh: suisStation.hitMesh,
      focusPosition: suisStation.focusPosition,
      cameraOffset: suisStation.cameraOffset,
      highlightRings: [suisStation.highlightRing],
      switchLever: leverPivot,
    },
    perintang: {
      id: "perintang",
      group: perintangStation.group,
      hitMesh: perintangStation.hitMesh,
      focusPosition: perintangStation.focusPosition,
      cameraOffset: perintangStation.cameraOffset,
      highlightRings: [perintangStation.highlightRing],
    },
    diod: {
      id: "diod",
      group: diodStation.group,
      hitMesh: diodStation.hitMesh,
      focusPosition: diodStation.focusPosition,
      cameraOffset: diodStation.cameraOffset,
      highlightRings: [diodStation.highlightRing],
      ledDomeMat,
    },
    transistor: {
      id: "transistor",
      group: transistorStation.group,
      hitMesh: transistorStation.hitMesh,
      focusPosition: transistorStation.focusPosition,
      cameraOffset: transistorStation.cameraOffset,
      highlightRings: [transistorStation.highlightRing],
    },
    pemuat: {
      id: "pemuat",
      group: pemuatStation.group,
      hitMesh: pemuatStation.hitMesh,
      focusPosition: pemuatStation.focusPosition,
      cameraOffset: pemuatStation.cameraOffset,
      highlightRings: [pemuatStation.highlightRing],
    },
    pembaz: {
      id: "pembaz",
      group: pembazStation.group,
      hitMesh: pembazStation.hitMesh,
      focusPosition: pembazStation.focusPosition,
      cameraOffset: pembazStation.cameraOffset,
      highlightRings: [pembazStation.highlightRing],
      buzzerPulseRing,
    },
  };

  return {
    boardGroup,
    components,
    hitMeshes: Object.values(components).map((c) => c.hitMesh),
    electronPulses,
    disposables: { geometries, materials, textures },
  };
}
