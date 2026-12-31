import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const CAMPUS_DATA = [
  // Đại học Huế
  {
    id: 'husc',
    name: 'ĐH Khoa học - ĐH Huế',
    short: 'HUSC',
    university: 'Đại học Huế',
    image: '/assets/campuses/husc.jpg',
    desc: '77 Nguyễn Huệ • CNTT, Khoa học Dữ liệu, Kiến trúc, Báo chí',
    pos: [-16.5, 0, -4.5],
    size: [3.2, 3.0, 2.6],
    color: 0x8b5cf6,
  },
  {
    id: 'huflis',
    name: 'ĐH Ngoại ngữ - ĐH Huế',
    short: 'HUFLIS',
    university: 'Đại học Huế',
    image: '/assets/campuses/huflis.jpg',
    desc: '57 Nguyễn Khoa Chiêm • Ngôn ngữ Anh, Nhật, Hàn, Trung',
    pos: [-11.5, 0, 4.5],
    size: [3.0, 2.8, 2.4],
    color: 0xa855f7,
  },
  {
    id: 'hump',
    name: 'ĐH Y Dược - ĐH Huế',
    short: 'HUMP',
    university: 'Đại học Huế',
    image: '/assets/campuses/hump.jpg',
    desc: '06 Ngô Quyền • Y khoa, Dược học, Răng Hàm Mặt',
    pos: [-21, 0, 2.5],
    size: [3.4, 3.4, 2.6],
    color: 0xc084fc,
  },
  {
    id: 'hce',
    name: 'ĐH Kinh tế - ĐH Huế',
    short: 'HCE',
    university: 'Đại học Huế',
    image: '/assets/campuses/hce.jpg',
    desc: '99 Hồ Đắc Di • Quản trị Kinh doanh, Tài chính, Marketing',
    pos: [-10.5, 0, -7.2],
    size: [3.0, 2.6, 2.4],
    color: 0x7c3aed,
  },
  {
    id: 'huced',
    name: 'ĐH Sư phạm - ĐH Huế',
    short: 'HUCE',
    university: 'Đại học Huế',
    image: '/assets/campuses/huced.jpg',
    desc: '34 Lê Lợi • Sư phạm Toán, Văn, Lý, Hóa',
    pos: [-19, 0, -9],
    size: [2.9, 2.5, 2.3],
    color: 0x9333ea,
  },
  {
    id: 'hul',
    name: 'ĐH Luật - ĐH Huế',
    short: 'HUL',
    university: 'Đại học Huế',
    image: '/assets/campuses/hul.jpg',
    desc: 'Võ Văn Kiệt • Luật học, Luật Kinh tế',
    pos: [-16, 0, 9.2],
    size: [2.9, 2.4, 2.3],
    color: 0x6d28d9,
  },

  // Đại học Đà Nẵng
  {
    id: 'dut',
    name: 'ĐH Bách khoa - ĐHĐN',
    short: 'DUT',
    university: 'Đại học Đà Nẵng',
    image: '/assets/campuses/dut.jpg',
    desc: '54 Nguyễn Lương Bằng • CNTT, Tự động hóa, Cơ khí, Kiến trúc',
    pos: [12, 0, -5.2],
    size: [3.5, 3.6, 2.8],
    color: 0x06b6d4,
  },
  {
    id: 'due',
    name: 'ĐH Kinh tế - ĐHĐN',
    short: 'DUE',
    university: 'Đại học Đà Nẵng',
    image: '/assets/campuses/due.jpg',
    desc: '71 Ngũ Hành Sơn • Marketing Số, Kinh doanh Quốc tế, Tài chính',
    pos: [17.5, 0, 3.8],
    size: [3.2, 3.0, 2.5],
    color: 0x22d3ee,
  },
  {
    id: 'ued',
    name: 'ĐH Sư phạm - ĐHĐN',
    short: 'UED',
    university: 'Đại học Đà Nẵng',
    image: '/assets/campuses/ued.jpg',
    desc: '459 Tôn Đức Thắng • Sư phạm Toán, Tâm lý học, Báo chí',
    pos: [11, 0, 5.8],
    size: [3.0, 2.8, 2.4],
    color: 0x0891b2,
  },
  {
    id: 'vku',
    name: 'ĐH CNTT & TT Việt-Hàn',
    short: 'VKU',
    university: 'Đại học Đà Nẵng',
    image: '/assets/campuses/vku.jpg',
    desc: '470 Trần Đại Nghĩa • Thiết kế Mỹ thuật số, AI, An toàn thông tin',
    pos: [22, 0, -2.5],
    size: [3.4, 3.2, 2.6],
    color: 0x38bdf8,
  },
  {
    id: 'ufl',
    name: 'ĐH Ngoại ngữ - ĐHĐN',
    short: 'UFLS',
    university: 'Đại học Đà Nẵng',
    image: '/assets/campuses/ufl.jpg',
    desc: '131 Lương Nhữ Hộc • Ngôn ngữ Anh, Nhật, Hàn, Pháp',
    pos: [16.5, 0, -9],
    size: [2.9, 2.6, 2.3],
    color: 0x0ea5e9,
  },
  {
    id: 'ute',
    name: 'ĐH Sư phạm Kỹ thuật - ĐHĐN',
    short: 'UTE',
    university: 'Đại học Đà Nẵng',
    image: '/assets/campuses/ute.jpg',
    desc: '48 Cao Thắng • Kỹ thuật Điện, Cơ điện tử, Công nghệ Ô tô',
    pos: [19.5, 0, 8.8],
    size: [3.0, 2.7, 2.3],
    color: 0x0284c7,
  },
];

/**
 * Generates a grayscale heightmap CanvasTexture from an image URL or Image element
 * so Three.js can displace a 3D mesh directly from the photo's structure/luminance.
 */
function buildDepthTextureFromImage(img) {
  const w = 128;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Compute luminance + edge/contrast emphasis for crisp 3D building relief
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const boosted = Math.min(255, Math.max(0, (lum - 30) * 1.15));
    d[i] = boosted;
    d[i + 1] = boosted;
    d[i + 2] = boosted;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  const depthTex = new THREE.CanvasTexture(canvas);
  depthTex.needsUpdate = true;
  return depthTex;
}

export function initCampus3D(container, { onSelectCampus, onHoverCampus }) {
  const width = container.clientWidth || 720;
  const height = container.clientHeight || 520;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060916);
  scene.fog = new THREE.FogExp2(0x060916, 0.01);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 220);
  camera.position.set(0, 24, 36);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.minDistance = 8;
  controls.maxDistance = 68;

  // Lights
  const ambientLight = new THREE.AmbientLight(0xe2e8f0, 1.05);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.45);
  dirLight.position.set(18, 35, 22);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const hueGlow = new THREE.PointLight(0x8b5cf6, 2.5, 32);
  hueGlow.position.set(-16, 8, 0);
  scene.add(hueGlow);

  const dnGlow = new THREE.PointLight(0x06b6d4, 2.5, 32);
  dnGlow.position.set(16, 8, 0);
  scene.add(dnGlow);

  // Ground Plane + Grid
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 40),
    new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.9, metalness: 0.1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(70, 35, 0x334155, 0x1e293b);
  grid.position.y = 0.02;
  scene.add(grid);

  // Zone Base Pads
  const padHue = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.25, 26),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.85 })
  );
  padHue.position.set(-16, 0.12, 0);
  scene.add(padHue);

  const padDN = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.25, 26),
    new THREE.MeshStandardMaterial({ color: 0x082f49, roughness: 0.85 })
  );
  padDN.position.set(16.5, 0.12, 0);
  scene.add(padDN);

  // Sông Hương & Sông Hàn
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.65,
  });
  const songHuong = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 30), riverMat);
  songHuong.position.set(-14.5, 0.2, 0);
  songHuong.rotation.y = 0.22;
  scene.add(songHuong);

  const songHan = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 30), riverMat);
  songHan.position.set(15.5, 0.2, 0);
  songHan.rotation.y = -0.15;
  scene.add(songHan);

  // Cầu Trường Tiền (Huế) & Cầu Rồng (Đà Nẵng)
  const bridgeHue = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.35, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xe9d5ff, emissive: 0x9333ea, emissiveIntensity: 0.5 })
  );
  bridgeHue.position.set(-14.5, 0.65, -0.5);
  scene.add(bridgeHue);

  const bridgeDN = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.4, 1.0),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.6 })
  );
  bridgeDN.position.set(15.5, 0.7, 0);
  scene.add(bridgeDN);

  // Đèo Hải Vân Mountain Ridge
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.9,
    flatShading: true,
  });
  [
    [0, 3.4, -7, 3.8, 6.8],
    [-1.2, 4.4, -1, 4.5, 8.8],
    [1.1, 3.8, 4.5, 4.0, 7.6],
    [-0.5, 2.7, 9, 3.2, 5.4],
  ].forEach(([x, y, z, r, h]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mountainMat);
    cone.position.set(x, y, z);
    scene.add(cone);
  });

  // Glowing Connection Arc (HUE <-> UD)
  const arcCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-14.5, 2.5, 0),
    new THREE.Vector3(0, 13.5, 0),
    new THREE.Vector3(15.5, 2.5, 0)
  );
  const arcMesh = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 48, 0.11, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 })
  );
  scene.add(arcMesh);

  const pulseDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfda4af })
  );
  scene.add(pulseDot);

  function makeLabelSprite(text, bgColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 68;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(16, 8, 224, 50, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 25px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 34);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(3.2, 0.86, 1);
    return sprite;
  }

  const textureLoader = new THREE.TextureLoader();
  const interactableMeshes = [];
  const campusEntries = {}; // id -> { campus, building, billboardMat, wallMat, reliefMesh, reliefMat, group }
  let currentMode = 'building'; // 'building' | 'relief'
  let currentReliefDepth = 1.6;

  CAMPUS_DATA.forEach((campus) => {
    const [w, h, d] = campus.size;
    const [x, , z] = campus.pos;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.15,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: campus.color,
      emissive: campus.color,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });

    // 1. Photo-wrapped 3D Building (sides textured with campus photo, top/bottom colored)
    const buildingMaterials = [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat];
    const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMaterials);
    building.position.set(0, h / 2 + 0.25, 0);
    building.castShadow = true;
    building.userData = { campus };
    group.add(building);
    interactableMeshes.push(building);

    // Glowing base ring
    const baseRing = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.35, 0.18, d + 0.35),
      new THREE.MeshBasicMaterial({ color: campus.color, transparent: true, opacity: 0.45 })
    );
    baseRing.position.set(0, 0.28, 0);
    group.add(baseRing);

    // 2. Floating 3D Photo Billboard Card right above the building
    const frameW = 3.5;
    const frameH = 2.2;
    const frameBacking = new THREE.Mesh(
      new THREE.BoxGeometry(frameW + 0.2, frameH + 0.2, 0.14),
      new THREE.MeshStandardMaterial({
        color: campus.color,
        emissive: campus.color,
        emissiveIntensity: 0.35,
      })
    );
    frameBacking.position.set(0, h + 1.85, 0);
    frameBacking.userData = { campus };
    group.add(frameBacking);
    interactableMeshes.push(frameBacking);

    const billboardMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(frameW, frameH), billboardMat);
    photoPlane.position.set(0, h + 1.85, 0.08);
    photoPlane.userData = { campus };
    group.add(photoPlane);

    const photoPlaneBack = new THREE.Mesh(new THREE.PlaneGeometry(frameW, frameH), billboardMat);
    photoPlaneBack.position.set(0, h + 1.85, -0.08);
    photoPlaneBack.rotation.y = Math.PI;
    photoPlaneBack.userData = { campus };
    group.add(photoPlaneBack);

    // 3. 3D Photo Depth-Relief Mesh (hidden unless 'relief' mode is active)
    const reliefMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      displacementScale: currentReliefDepth,
      roughness: 0.5,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const reliefMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.1, 64, 48), reliefMat);
    reliefMesh.position.set(0, 2.2, 0);
    reliefMesh.rotation.x = -Math.PI / 6;
    reliefMesh.visible = false;
    reliefMesh.userData = { campus };
    group.add(reliefMesh);
    interactableMeshes.push(reliefMesh);

    // Label sprite
    const bg = campus.university === 'Đại học Huế' ? 'rgba(109, 40, 217, 0.92)' : 'rgba(8, 145, 178, 0.92)';
    const label = makeLabelSprite(campus.short, bg);
    label.position.set(0, h + 3.65, 0);
    group.add(label);

    campusEntries[campus.id] = {
      campus,
      group,
      building,
      frameBacking,
      photoPlane,
      photoPlaneBack,
      wallMat,
      billboardMat,
      reliefMesh,
      reliefMat,
      label,
    };

    // Load texture & auto-build depth displacement map
    applyCampusImage(campus.id, campus.image);
  });

  function applyCampusImage(campusId, imageUrl) {
    const entry = campusEntries[campusId];
    if (!entry) return;
    entry.campus.image = imageUrl;

    textureLoader.load(
      imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;

        entry.wallMat.map = tex;
        entry.wallMat.needsUpdate = true;

        entry.billboardMat.map = tex;
        entry.billboardMat.needsUpdate = true;

        entry.reliefMat.map = tex;
        if (tex.image) {
          entry.reliefMat.displacementMap = buildDepthTextureFromImage(tex.image);
        }
        entry.reliefMat.needsUpdate = true;
      },
      undefined,
      (err) => {
        console.warn('Could not load texture for', campusId, err);
      }
    );
  }

  function setRenderMode(mode) {
    currentMode = mode;
    Object.values(campusEntries).forEach((entry) => {
      const isRelief = mode === 'relief';
      entry.building.visible = !isRelief;
      entry.frameBacking.visible = !isRelief;
      entry.photoPlane.visible = !isRelief;
      entry.photoPlaneBack.visible = !isRelief;
      entry.reliefMesh.visible = isRelief;
      entry.label.position.y = isRelief ? 4.2 : entry.campus.size[1] + 3.65;
    });
  }

  function setReliefDepth(scale) {
    currentReliefDepth = scale;
    Object.values(campusEntries).forEach((entry) => {
      entry.reliefMat.displacementScale = scale;
    });
  }

  // Raycaster for hover & click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredId = null;

  function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      interactableMeshes.filter((m) => m.visible),
      false
    );
    if (hits.length > 0) {
      const campus = hits[0].object.userData.campus;
      if (hoveredId && hoveredId !== campus.id) {
        campusEntries[hoveredId].group.scale.set(1, 1, 1);
      }
      hoveredId = campus.id;
      campusEntries[hoveredId].group.scale.set(1.08, 1.08, 1.08);
      renderer.domElement.style.cursor = 'pointer';
      onHoverCampus?.(campus);
    } else {
      if (hoveredId) {
        campusEntries[hoveredId].group.scale.set(1, 1, 1);
        hoveredId = null;
      }
      renderer.domElement.style.cursor = 'grab';
      onHoverCampus?.(null);
    }
  });

  renderer.domElement.addEventListener('click', (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      interactableMeshes.filter((m) => m.visible),
      false
    );
    if (hits.length > 0) {
      const campus = hits[0].object.userData.campus;
      focusCampus(campus.id);
      onSelectCampus?.(campus);
    }
  });

  // Camera smooth fly-to
  let camTargetPos = null;
  let lookTargetPos = null;

  function focusPreset(preset) {
    if (preset === 'hue') {
      camTargetPos = new THREE.Vector3(-16, 17, 22);
      lookTargetPos = new THREE.Vector3(-16, 1.5, 0);
    } else if (preset === 'danang') {
      camTargetPos = new THREE.Vector3(16.5, 17, 22);
      lookTargetPos = new THREE.Vector3(16.5, 1.5, 0);
    } else {
      camTargetPos = new THREE.Vector3(0, 24, 36);
      lookTargetPos = new THREE.Vector3(0, 0, 0);
    }
  }

  function focusCampus(campusId) {
    const entry = campusEntries[campusId];
    if (!entry) return;
    const [x, , z] = entry.campus.pos;
    camTargetPos = new THREE.Vector3(x + 2, 8.5, z + 11);
    lookTargetPos = new THREE.Vector3(x, 2.2, z);
  }

  function handleResize() {
    const w = container.clientWidth || 720;
    const h = container.clientHeight || 520;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.016;

    // Gentle floating animation on photo billboards
    Object.values(campusEntries).forEach((entry, idx) => {
      const h = entry.campus.size[1];
      const bob = Math.sin(t * 1.8 + idx) * 0.14;
      entry.frameBacking.position.y = h + 1.85 + bob;
      entry.photoPlane.position.y = h + 1.85 + bob;
      entry.photoPlaneBack.position.y = h + 1.85 + bob;
    });

    // Pulse dot along HUE <-> UD arc
    const progress = (t * 0.22) % 1;
    pulseDot.position.copy(arcCurve.getPoint(progress));

    if (camTargetPos && lookTargetPos) {
      camera.position.lerp(camTargetPos, 0.08);
      controls.target.lerp(lookTargetPos, 0.08);
      if (camera.position.distanceTo(camTargetPos) < 0.25) {
        camTargetPos = null;
        lookTargetPos = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    focusPreset,
    focusCampus,
    handleResize,
    applyCampusImage,
    setRenderMode,
    setReliefDepth,
  };
}

/**
 * Standalone mini 3D Image-to-3D Relief Inspector inside the Campus Sidebar!
 * Turns any school image into a rotatable 3D relief model right before your eyes.
 */
export function initPhoto3DInspector(container) {
  const width = container.clientWidth || 320;
  const height = 190;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d1a);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
  camera.position.set(0, 0.6, 5.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.8;

  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const dir = new THREE.DirectionalLight(0xffffff, 1.3);
  dir.position.set(3, 5, 4);
  scene.add(dir);

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    displacementScale: 0.75,
    roughness: 0.45,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4, 84, 56), mat);
  scene.add(mesh);

  const loader = new THREE.TextureLoader();

  function loadImage(url) {
    loader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      mat.map = tex;
      if (tex.image) {
        mat.displacementMap = buildDepthTextureFromImage(tex.image);
      }
      mat.needsUpdate = true;
    });
  }

  function setDepth(val) {
    mat.displacementScale = val;
  }

  function resize() {
    const w = container.clientWidth || 320;
    camera.aspect = w / height;
    camera.updateProjectionMatrix();
    renderer.setSize(w, height);
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return { loadImage, setDepth, resize };
}
