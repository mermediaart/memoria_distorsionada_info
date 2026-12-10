// Escena 3D orgánica y figurativa para #three-canvas-wrap (Three.js r128)
(function initMemoria3DOrganic() {
  const wrap = document.getElementById('three-canvas-wrap');
  if (!wrap || typeof THREE === 'undefined') return;

  wrap.innerHTML = '';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080b);
  scene.fog = new THREE.FogExp2(0x07080b, 0.065);

  const camera = new THREE.PerspectiveCamera(
    44,
    Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight),
    0.1,
    80
  );
  camera.position.set(3.8, 2.7, 4.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.touchAction = 'none';
  wrap.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 1.6;
  controls.maxDistance = 9.5;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.45;
  controls.target.set(0, 1.05, 0);

  scene.add(new THREE.AmbientLight(0x8b95a5, 0.45));

  const mainSpot = new THREE.SpotLight(0xe5a93c, 2.6, 16, Math.PI / 3.5, 0.65, 1.2);
  mainSpot.position.set(0.4, 5.4, 1.2);
  scene.add(mainSpot);

  const cyanRim = new THREE.PointLight(0x48b8c9, 1.35, 9);
  cyanRim.position.set(-3.2, 2.2, -2.5);
  scene.add(cyanRim);

  const magentaRim = new THREE.PointLight(0xd94878, 1.25, 9);
  magentaRim.position.set(3.2, 2.1, 2.5);
  scene.add(magentaRim);

  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fctx = floorCanvas.getContext('2d');
  const grad = fctx.createRadialGradient(256, 256, 20, 256, 256, 250);
  grad.addColorStop(0, '#1c1916');
  grad.addColorStop(0.55, '#11100e');
  grad.addColorStop(1, '#07080b');
  fctx.fillStyle = grad;
  fctx.fillRect(0, 0, 512, 512);
  const floorTex = new THREE.CanvasTexture(floorCanvas);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 64),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  function createCapsuleMesh(radius, length, material) {
    const group = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 16), material);
    const top = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material);
    top.position.y = length / 2;
    const bot = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material);
    bot.position.y = -length / 2;
    group.add(cyl, top, bot);
    return group;
  }

  const tableGroup = new THREE.Group();
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.08, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.55 })
  );
  tableTop.position.y = 0.84;
  tableGroup.add(tableTop);

  [[-0.95, -0.38], [0.95, -0.38], [-0.95, 0.38], [0.95, 0.38]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.024, 0.84, 14),
      new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.6 })
    );
    leg.position.set(lx, 0.42, lz);
    tableGroup.add(leg);
  });
  scene.add(tableGroup);

  const retroGroup = new THREE.Group();
  retroGroup.position.set(-0.35, 0.88, 0.02);

  const retroBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.24, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x3b444b, roughness: 0.5, metalness: 0.2 })
  );
  retroBody.position.y = 0.12;
  retroGroup.add(retroBody);

  const glassCanvas = document.createElement('canvas');
  glassCanvas.width = 256;
  glassCanvas.height = 256;
  const gctx = glassCanvas.getContext('2d');
  gctx.fillStyle = '#f8fafc';
  gctx.fillRect(0, 0, 256, 256);
  gctx.fillStyle = 'rgba(217, 72, 120, 0.55)';
  gctx.beginPath(); gctx.arc(95, 110, 48, 0, Math.PI * 2); gctx.fill();
  gctx.fillStyle = 'rgba(72, 184, 201, 0.55)';
  gctx.beginPath(); gctx.arc(155, 135, 44, 0, Math.PI * 2); gctx.fill();
  gctx.fillStyle = 'rgba(229, 169, 60, 0.55)';
  gctx.beginPath(); gctx.arc(125, 85, 36, 0, Math.PI * 2); gctx.fill();
  const glassTex = new THREE.CanvasTexture(glassCanvas);

  const frostedStage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.38),
    new THREE.MeshStandardMaterial({
      map: glassTex,
      emissive: 0xe5a93c,
      emissiveMap: glassTex,
      emissiveIntensity: 0.65,
      roughness: 0.25
    })
  );
  frostedStage.rotation.x = -Math.PI / 2;
  frostedStage.position.y = 0.245;
  retroGroup.add(frostedStage);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.02, 0.56, 12),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 })
  );
  mast.position.set(-0.2, 0.48, 0);
  retroGroup.add(mast);

  const closedHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.17, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x3b444b, roughness: 0.45 })
  );
  closedHead.position.set(-0.02, 0.72, 0);
  retroGroup.add(closedHead);

  const headLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: 0x48b8c9, emissive: 0x48b8c9, emissiveIntensity: 0.8 })
  );
  headLens.rotation.z = Math.PI / 2;
  headLens.position.set(0.09, 0.72, 0);
  retroGroup.add(headLens);

  scene.add(retroGroup);

  const projectorGroup = new THREE.Group();
  projectorGroup.position.set(0.32, 1.08, 0.24);
  projectorGroup.lookAt(-0.35, 1.12, 0.02);

  const projBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.11, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
  );
  projectorGroup.add(projBody);

  const projLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.04, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x48b8c9, emissiveIntensity: 0.9 })
  );
  projLens.rotation.x = Math.PI / 2;
  projLens.position.set(0.05, 0, 0.13);
  projectorGroup.add(projLens);

  const beamGeo = new THREE.ConeGeometry(0.22, 0.65, 24, 1, true);
  beamGeo.translate(0, -0.325, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x48b8c9,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const lightBeam = new THREE.Mesh(beamGeo, beamMat);
  lightBeam.position.set(0.05, 0, 0.14);
  projectorGroup.add(lightBeam);

  scene.add(projectorGroup);

  const boomGroup = new THREE.Group();
  const clampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.1, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 })
  );
  clampBase.position.set(-0.62, 0.92, -0.22);
  boomGroup.add(clampBase);

  const boomCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.96, -0.22),
    new THREE.Vector3(-0.64, 1.58, -0.18),
    new THREE.Vector3(-0.32, 1.88, -0.05),
    new THREE.Vector3(0.18, 1.82, 0.02)
  ]);
  const boomTube = new THREE.Mesh(
    new THREE.TubeGeometry(boomCurve, 28, 0.014, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.25 })
  );
  boomGroup.add(boomTube);

  const servoMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.07, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
  );
  servoMesh.position.set(0.18, 1.8, 0.02);
  boomGroup.add(servoMesh);
  scene.add(boomGroup);

  const carouselPivot = new THREE.Group();
  carouselPivot.position.set(0.18, 1.74, 0.02);

  const wireRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.005, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
  );
  wireRing.rotation.x = Math.PI / 2;
  wireRing.position.y = -0.08;
  carouselPivot.add(wireRing);

  const pendulums = [];
  const cdColors = [0x48b8c9, 0xd94878, 0xe5a93c, 0x34d399, 0xa78bfa, 0x38bdf8, 0xf472b6, 0xfbbf24];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const px = Math.cos(angle) * 0.21;
    const pz = Math.sin(angle) * 0.21;
    const dropLen = i % 2 === 0 ? 0.16 : 0.26;

    const pGroup = new THREE.Group();
    pGroup.position.set(px, -0.08, pz);

    const thread = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0015, 0.0015, dropLen, 6),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1 })
    );
    thread.position.y = -dropLen / 2;
    pGroup.add(thread);

    const isCD = i % 2 === 0;
    const charm = isCD
      ? new THREE.Mesh(
          new THREE.RingGeometry(0.015, 0.052, 24),
          new THREE.MeshStandardMaterial({
            color: cdColors[i],
            emissive: cdColors[i],
            emissiveIntensity: 0.35,
            metalness: 0.85,
            roughness: 0.15,
            side: THREE.DoubleSide
          })
        )
      : new THREE.Mesh(
          new THREE.OctahedronGeometry(0.036, 0),
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: cdColors[i],
            emissiveIntensity: 0.25,
            roughness: 0.1,
            metalness: 0.1,
            transparent: true,
            opacity: 0.85
          })
        );
    charm.position.y = -dropLen - 0.03;
    pGroup.add(charm);
    carouselPivot.add(pGroup);
    pendulums.push({ group: pGroup, phase: i * 0.8 });
  }
  scene.add(carouselPivot);

  const hardwareGroup = new THREE.Group();
  hardwareGroup.position.set(-0.78, 0.88, 0.18);

  const jarColors = [0xd94878, 0x48b8c9, 0xe5a93c];
  jarColors.forEach((col, idx) => {
    const jar = new THREE.Group();
    jar.position.set(idx * 0.11, 0, (idx % 2) * 0.06);

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.034, 0.09, 18),
      new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.78, roughness: 0.2 })
    );
    glass.position.y = 0.045;

    const copperBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0345, 0.0345, 0.026, 18),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 })
    );
    copperBand.position.y = 0.045;

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.022, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    cap.position.y = 0.098;

    jar.add(glass, copperBand, cap);
    hardwareGroup.add(jar);
  });

  const arduinoBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.018, 0.11),
    new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.4 })
  );
  arduinoBoard.position.set(0.05, 0.01, 0.18);
  hardwareGroup.add(arduinoBoard);

  const protoBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.016, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  protoBoard.position.set(0.24, 0.01, 0.18);
  hardwareGroup.add(protoBoard);

  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.05, 0.02),
    new THREE.Vector3(-0.04, 0.09, 0.1),
    new THREE.Vector3(0.04, 0.02, 0.16)
  ]);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 16, 0.003, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xe5a93c })
  );
  hardwareGroup.add(wireMesh);
  scene.add(hardwareGroup);

  const polaroidGroup = new THREE.Group();
  polaroidGroup.position.set(0.68, 0.885, -0.14);

  const polaroidData = [
    { title: 'Carrusel óptico', src: './recursos/plano carrusel.jpg', pos: [0, 0.004, 0], rot: -0.22 },
    { title: 'Vista cenital', src: './recursos/plano_3d_cenital.png', pos: [0.16, 0.007, 0.14], rot: 0.18 },
    { title: 'Vista frontal', src: './recursos/plano_3d_frontal.png', pos: [-0.06, 0.01, 0.24], rot: -0.35 },
    { title: 'Montaje en sala', src: './recursos/frente.png', pos: [0.18, 0.013, -0.16], rot: 0.28 }
  ];

  const texLoader = new THREE.TextureLoader();
  polaroidData.forEach(item => {
    const card = new THREE.Group();
    card.position.set(item.pos[0], item.pos[1], item.pos[2]);
    card.rotation.y = item.rot;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.004, 0.23),
      new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.7 })
    );
    card.add(frame);

    const photoMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    texLoader.load(
      item.src,
      tex => {
        photoMat.map = tex;
        photoMat.color.setHex(0xffffff);
        photoMat.needsUpdate = true;
      },
      undefined,
      () => {}
    );

    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.165, 0.165), photoMat);
    photo.rotation.x = -Math.PI / 2;
    photo.position.set(0, 0.0025, -0.014);
    card.add(photo);
    polaroidGroup.add(card);
  });
  scene.add(polaroidGroup);

  // Performer de cuerpo entero apoyada en el piso (y = 0)
  const performerGroup = new THREE.Group();
  performerGroup.position.set(-0.25, 0, -0.68);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x11100f, roughness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6b49c, roughness: 0.65 });

  function createLegAssembly(sideSign) {
    const legRoot = new THREE.Group();
    legRoot.position.set(sideSign * 0.085, 0.88, 0.02);

    const thigh = createCapsuleMesh(0.056, 0.36, pantsMat);
    thigh.position.set(0, -0.2, 0.02);
    thigh.rotation.x = -0.06;

    const shin = createCapsuleMesh(0.044, 0.36, pantsMat);
    shin.position.set(0, -0.56, 0.03);
    shin.rotation.x = 0.04;

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.05, 0.21), shoeMat);
    foot.position.set(0, -0.855, 0.075);

    legRoot.add(thigh, shin, foot);
    return legRoot;
  }

  const leftLeg = createLegAssembly(-1);
  const rightLeg = createLegAssembly(1);
  performerGroup.add(leftLeg, rightLeg);

  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 16), pantsMat);
  pelvis.scale.set(1.15, 0.75, 0.9);
  pelvis.position.set(0, 0.91, 0.02);
  performerGroup.add(pelvis);

  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.94, 0.02);

  const torso = createCapsuleMesh(0.125, 0.38, bodyMat);
  torso.position.set(0, 0.21, 0.02);
  torso.rotation.x = 0.14;
  upperBody.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.09, 14), skinMat);
  neck.position.set(0, 0.45, 0.05);
  upperBody.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 20), skinMat);
  head.position.set(0, 0.58, 0.06);
  upperBody.add(head);

  function createArmAssembly(sideSign, baseRotX, baseRotZ, posX, posY, posZ) {
    const armPivot = new THREE.Group();
    armPivot.position.set(posX, posY, posZ);
    armPivot.rotation.set(baseRotX, 0, baseRotZ);

    const upperArm = createCapsuleMesh(0.036, 0.22, bodyMat);
    upperArm.position.y = -0.11;

    const forearm = createCapsuleMesh(0.031, 0.2, skinMat);
    forearm.position.set(0, -0.29, 0.05);
    forearm.rotation.x = 0.35;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), skinMat);
    hand.scale.set(0.9, 0.75, 1.25);
    hand.position.set(sideSign * 0.01, -0.39, 0.11);

    armPivot.add(upperArm, forearm, hand);
    return armPivot;
  }

  const leftArm = createArmAssembly(-1, 0.78, 0.24, -0.165, 0.34, 0.06);
  const rightArm = createArmAssembly(1, 0.88, -0.2, 0.165, 0.34, 0.06);
  upperBody.add(leftArm, rightArm);

  performerGroup.add(upperBody);
  scene.add(performerGroup);

  const tulleCurtains = [];
  const tulleConfigs = [
    { pos: [2.45, 1.25, -0.2], rotY: -Math.PI / 2, color: 0x48b8c9 },
    { pos: [-2.45, 1.25, 0.2], rotY: Math.PI / 2, color: 0xd94878 },
    { pos: [0.1, 1.25, 2.45], rotY: Math.PI, color: 0x94a3b8 },
    { pos: [-0.1, 1.25, -2.45], rotY: 0, color: 0xe5a93c }
  ];

  tulleConfigs.forEach((cfg, idx) => {
    const geo = new THREE.PlaneGeometry(1.75, 2.35, 16, 20);
    const mat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.22,
      roughness: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    mesh.rotation.y = cfg.rotY;
    scene.add(mesh);
    tulleCurtains.push({
      mesh,
      basePos: Float32Array.from(geo.attributes.position.array),
      phase: idx * 1.3
    });
  });

  const beacons = [];
  function createCueBeacon(sectionKey, position, colorHex) {
    const group = new THREE.Group();
    group.position.copy(position);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.065, 0.088, 32),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    const coreDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.032, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
    );
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.userData.section = sectionKey;

    group.add(outerRing, coreDot, hitSphere);
    scene.add(group);
    beacons.push({ group, outerRing, coreDot, hitSphere, section: sectionKey, hovered: false });
  }

  createCueBeacon('general', new THREE.Vector3(-0.35, 1.66, 0.02), 0xe5a93c);
  createCueBeacon('hardware', new THREE.Vector3(-0.68, 1.15, 0.28), 0x48b8c9);
  createCueBeacon('software', new THREE.Vector3(0.32, 1.32, 0.24), 0xd94878);
  createCueBeacon('galeria', new THREE.Vector3(0.72, 1.08, -0.02), 0x34d399);

  const sectionData = {
    general: {
      title: '[GENERAL]',
      camPos: new THREE.Vector3(3.6, 2.5, 4.1),
      target: new THREE.Vector3(0, 1.05, 0),
      html: `
        <h4>Dispositivo</h4>
        <p>Hibridación en vivo entre cinta VHS, retroproyector analógico intervenido con tintas y carrusel motorizado de CDs y prismas.</p>
        <ul class="dropbox-list">
          <li><strong>Fuente lumínica:</strong> Proyector digital apuntando al retroproyector.</li>
          <li><strong>Refracción:</strong> Brazo articulado con servo y carrusel frente al cabezal del retroproyector.</li>
          <li><strong>Envolvente:</strong> Pantallas translúcidas.</li>
        </ul>
      `
    },
    hardware: {
      title: '[HARDWARE]',
      camPos: new THREE.Vector3(-1.85, 1.75, 1.85),
      target: new THREE.Vector3(-0.68, 0.96, 0.22),
      html: `
        <h4>Sensado Táctil y Motorización</h4>
        <p>Los 3 frascos de tinta recubiertos con cinta de cobre funcionan como sensores capacitivos sin botonera en escena.</p>
        <ul class="dropbox-list">
          <li><strong>Arduino UNO:</strong> Lectura analógica A0–A2 y Activacion de motor con pin digital.</li>
          <li><strong>Potencia:</strong> Transistor MOSFET IRF830 + diodo 1N4007 + resistencia 1 kΩ.</li>
          <li><strong>Actuador:</strong> Motor DC 4,5V en el extremo del brazo del carrusel.</li>
        </ul>
      `
    },
    software: {
      title: '[SOFTWARE]',
      camPos: new THREE.Vector3(1.85, 1.85, 1.95),
      target: new THREE.Vector3(0.05, 1.15, 0.12),
      html: `
        <h4>Flujo Visual y Sonoro en Tiempo Real</h4>
        <p>Procesamiento generativo y mezcla en vivo mediante comunicación Serial y Spout/Syphon.</p>
        <ul class="dropbox-list">
          <li><strong>TouchDesigner:</strong> T1 glitch · T2 líquidos · T3 feedback.</li>
          <li><strong>Resolume Arena:</strong> Mezcla Spout + cámara VHS en vivo </li>
          <li><strong>Pure Data:</strong> Paisaje sonoro de mar, voces de archivo y loops.</li>
        </ul>
      `
    },
    galeria: {
      title: '[PLANOS]',
      camPos: new THREE.Vector3(1.55, 1.72, 1.15),
      target: new THREE.Vector3(0.72, 0.9, -0.02),
      html: `
        <h4>Planos</h4>
        <p>Tocá una Polaroid para ampliar:</p>
        <div class="dropbox-polaroids">
          <div class="dropbox-polaroid-item" data-lb-src="./recursos/plano carrusel.jpg" data-lb-title="Plano del carrusel sobre retroproyector">
            <img src="./recursos/plano carrusel.jpg" alt="Carrusel" />
            <span>Carrusel</span>
          </div>
          <div class="dropbox-polaroid-item" data-lb-src="./recursos/plano_3d_cenital.png" data-lb-title="Plano 3D — Vista cenital">
            <img src="./recursos/plano_3d_cenital.png" alt="Cenital" />
            <span>Cenital</span>
          </div>
          <div class="dropbox-polaroid-item" data-lb-src="./recursos/plano_3d_frontal.png" data-lb-title="Plano 3D — Vista frontal">
            <img src="./recursos/plano_3d_frontal.png" alt="Frontal" />
            <span>Frontal</span>
          </div>
          <div class="dropbox-polaroid-item" data-lb-src="./recursos/frente.png" data-lb-title="Vista de frente — Instalación">
            <img src="./recursos/frente.png" alt="Frente" />
            <span>Montaje</span>
          </div>
        </div>
      `
    }
  };

  const desiredCamPos = sectionData.general.camPos.clone();
  const desiredTarget = sectionData.general.target.clone();
  let isTransitioning = false;

  const dropboxPanel = document.getElementById('dropbox-panel');
  const dropboxTitle = document.getElementById('dropbox-title');
  const dropboxBody = document.getElementById('dropbox-body');
  const dropboxToggle = document.getElementById('dropbox-toggle');

  if (dropboxPanel) {
    dropboxPanel.classList.remove('collapsed');
  }
  if (dropboxToggle) {
    dropboxToggle.style.display = 'none';
    dropboxToggle.setAttribute('aria-expanded', 'true');
  }

  function resizeRenderer() {
    if (!wrap.clientWidth || !wrap.clientHeight) return;
    camera.aspect = wrap.clientWidth / wrap.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  }

  function select3DSection(key) {
    const info = sectionData[key] || sectionData.general;
    document.querySelectorAll('.btn-3d-nav').forEach(btn => {
      btn.classList.toggle('active', btn.dataset['3dSection'] === key);
    });
    if (dropboxPanel) {
      dropboxPanel.classList.remove('collapsed');
    }
    if (dropboxTitle) dropboxTitle.textContent = info.title;
    if (dropboxBody) {
      dropboxBody.innerHTML = info.html;
      dropboxBody.querySelectorAll('.dropbox-polaroid-item').forEach(card => {
        card.addEventListener('click', () => {
          const lb = document.getElementById('lightbox');
          const lbImgEl = document.getElementById('lightbox-img');
          const lbVidEl = document.getElementById('lightbox-video');
          const lbCapEl = document.getElementById('lightbox-caption');
          if (lb && lbImgEl) {
            if (lbVidEl) { lbVidEl.pause(); lbVidEl.style.display = 'none'; }
            lbImgEl.style.display = 'block';
            lbImgEl.src = card.dataset.lbSrc;
            lbImgEl.alt = card.dataset.lbTitle || '';
            if (lbCapEl) lbCapEl.textContent = card.dataset.lbTitle || '';
            lb.classList.add('open');
            lb.setAttribute('aria-hidden', 'false');
          }
        });
      });
    }
    desiredCamPos.copy(info.camPos);
    desiredTarget.copy(info.target);
    isTransitioning = true;
    controls.autoRotate = key === 'general';

    const planMap = { general: 'general', hardware: 'arduino', software: 'software', galeria: 'general' };
    if (typeof selectPlan === 'function' && planMap[key]) {
      selectPlan(planMap[key]);
    }
  }

  document.querySelectorAll('.btn-3d-nav').forEach(btn => {
    btn.addEventListener('click', () => select3DSection(btn.dataset['3dSection']));
  });

  select3DSection('general');
  resizeRenderer();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hitMeshes = beacons.map(b => b.hitSphere);
  let downX = 0;
  let downY = 0;
  let downTime = 0;

  function updatePointer(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointer.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  }

  function checkBeaconHover() {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    const hitSection = hits.length > 0 ? hits[0].object.userData.section : null;
    beacons.forEach(b => {
      b.hovered = b.section === hitSection;
    });
    wrap.style.cursor = hitSection ? 'pointer' : 'grab';
    return hitSection;
  }

  renderer.domElement.addEventListener('pointermove', e => {
    updatePointer(e.clientX, e.clientY);
    checkBeaconHover();
  });

  renderer.domElement.addEventListener('pointerdown', e => {
    downX = e.clientX;
    downY = e.clientY;
    downTime = performance.now();
    isTransitioning = false;
    updatePointer(e.clientX, e.clientY);
    checkBeaconHover();
  });

  renderer.domElement.addEventListener('pointerup', e => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    const dt = performance.now() - downTime;
    if (dist < 10 && dt < 350) {
      updatePointer(e.clientX, e.clientY);
      const picked = checkBeaconHover();
      if (picked) {
        select3DSection(picked);
      }
    }
  });

  window.addEventListener('memoria:instancia', e => {
    const idx = e.detail.idx;
    const colors = [0x94a3b8, 0xe5a93c, 0xd94878, 0x48b8c9, 0xffffff];
    const sections = ['general', 'hardware', 'software', 'galeria', 'general'];
    mainSpot.color.setHex(colors[idx] || 0xe5a93c);
    lightBeam.material.color.setHex(colors[idx] || 0x48b8c9);
    select3DSection(sections[idx] || 'general');
  });

  window.addEventListener('resize', () => {
    resizeRenderer();
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    carouselPivot.rotation.y = t * 0.65;
    pendulums.forEach(p => {
      p.group.rotation.z = Math.sin(t * 1.8 + p.phase) * 0.08;
      p.group.rotation.x = Math.cos(t * 1.4 + p.phase) * 0.06;
    });

    performerGroup.position.y = Math.sin(t * 1.6) * 0.012;
    upperBody.rotation.x = Math.sin(t * 1.6) * 0.03;
    rightArm.rotation.x = 0.88 + Math.sin(t * 2.1) * 0.08;
    leftArm.rotation.x = 0.78 + Math.cos(t * 1.7) * 0.07;
    rightLeg.rotation.x = Math.sin(t * 1.2) * 0.025;
    leftLeg.rotation.x = -Math.sin(t * 1.2) * 0.025;

    tulleCurtains.forEach(tc => {
      const posAttr = tc.mesh.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = tc.basePos[i * 3];
        const by = tc.basePos[i * 3 + 1];
        const wave = Math.sin(bx * 2.4 + t * 1.3 + tc.phase) * 0.045 + Math.cos(by * 1.8 + t * 0.9) * 0.025;
        posAttr.setZ(i, wave);
      }
      posAttr.needsUpdate = true;
    });

    beacons.forEach((b, idx) => {
      b.group.quaternion.copy(camera.quaternion);
      const pulse = 1 + Math.sin(t * 3.4 + idx) * 0.14;
      const targetScale = b.hovered ? 1.42 : pulse;
      b.outerRing.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.18);
      b.outerRing.material.opacity = b.hovered ? 1.0 : 0.65 + Math.sin(t * 3.4 + idx) * 0.2;
    });

    if (isTransitioning) {
      camera.position.lerp(desiredCamPos, 0.07);
      controls.target.lerp(desiredTarget, 0.07);
      if (camera.position.distanceTo(desiredCamPos) < 0.03) {
        isTransitioning = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();
})();