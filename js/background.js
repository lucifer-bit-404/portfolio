(() => {
  if (typeof THREE === 'undefined') return;

  const $ = (selector) => document.querySelector(selector);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const canvas = $('#bg');
  if (!canvas) return;

  try {
    const T = THREE;
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 8;

    const wireframeMat = (opacity) =>
      new T.MeshBasicMaterial({ wireframe: true, transparent: true, opacity });
    const solidMat = (opacity) =>
      new T.MeshBasicMaterial({ transparent: true, opacity });

    const m1 = wireframeMat(0.5);
    const m2 = wireframeMat(0.4);
    const m3 = solidMat(0.55);
    const mp = new T.PointsMaterial({ size: 0.08, transparent: true });
    const mf = new T.PointsMaterial({ size: 0.1, transparent: true, opacity: 0.85 });
    const ml = new T.LineBasicMaterial({ transparent: true, opacity: 0.28 });

    // Hero geometric core
    const core = new T.Group();
    const ico = new T.Mesh(new T.IcosahedronGeometry(2, 1), m1);
    const inner = new T.Mesh(new T.IcosahedronGeometry(1.2, 0), m2);
    const nodes = new T.Points(new T.IcosahedronGeometry(2, 1), mp);
    const ring1 = new T.Mesh(new T.TorusGeometry(2.9, 0.012, 8, 140), m3);
    const ring2 = new T.Mesh(new T.TorusGeometry(3.3, 0.01, 8, 140), m3);
    ring1.rotation.x = 1.2;
    ring2.rotation.y = 1.2;
    core.add(ico, inner, nodes, ring1, ring2);
    scene.add(core);

    // Particle field & connecting edges
    const count = 150;
    const depth = 70;
    const positions = new Float32Array(count * 3);
    const baseZ = [];
    const baseX = [];
    const baseY = [];

    for (let i = 0; i < count; i++) {
      baseZ.push(Math.random() * depth);
      baseX.push((Math.random() - 0.5) * 22);
      baseY.push((Math.random() - 0.5) * 13);
    }

    const fieldGeo = new T.BufferGeometry();
    fieldGeo.setAttribute('position', new T.BufferAttribute(positions, 3));

    const linePositions = new Float32Array(700 * 6);
    const lineGeo = new T.BufferGeometry();
    lineGeo.setAttribute('position', new T.BufferAttribute(linePositions, 3));

    scene.fog = new T.Fog(0x000000, 10, 58);
    scene.add(new T.Points(fieldGeo, mf), new T.LineSegments(lineGeo, ml));

    // Scroll-depth background polyhedra
    const orbitingMats = [];
    const orbitingObjs = [];
    [
      [new T.TorusKnotGeometry(1.1, 0.32, 90, 10), 24, -3.8, 1.5],
      [new T.OctahedronGeometry(1.5), 35, 3.8, -1],
      [new T.DodecahedronGeometry(1.4), 46, -3.8, -1.5],
      [new T.TorusGeometry(2.6, 0.03, 8, 120), 57, 0, 0],
      [new T.IcosahedronGeometry(1.6, 1), 66, 3.8, 1],
    ].forEach(([geometry, zOffset, x, y]) => {
      const mat = wireframeMat(0.4);
      const mesh = new T.Mesh(geometry, mat);
      orbitingObjs.push({ mesh, zOffset, x, y });
      orbitingMats.push(mat);
      scene.add(mesh);
    });

    const syncThemeColors = () => {
      const cssColor = (name) =>
        new T.Color(getComputedStyle(root).getPropertyValue(name).trim());
      const accent = cssColor('--accent');
      const accent2 = cssColor('--accent2');
      m1.color.copy(accent);
      m2.color.copy(accent2);
      m3.color.copy(accent);
      mp.color.copy(accent2);
      mf.color.copy(accent);
      ml.color.copy(accent);
      scene.fog.color.copy(cssColor('--bg'));
      orbitingMats.forEach((mat, i) => mat.color.copy(i % 2 ? accent2 : accent));
    };

    syncThemeColors();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeColors);
    addEventListener('themechange', syncThemeColors);

    let mx = 0;
    let my = 0;
    addEventListener(
      'pointermove',
      (event) => {
        mx = event.clientX / innerWidth - 0.5;
        my = event.clientY / innerHeight - 0.5;
      },
      { passive: true }
    );

    let maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    const updateSize = () => {
      const width = innerWidth;
      const height = innerHeight;
      maxScroll = Math.max(1, root.scrollHeight - height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      core.position.x = width > 860 ? 3.2 : 0;
      core.scale.setScalar(width > 860 ? 1 : 0.75);
    };
    updateSize();
    try {
      new ResizeObserver(() => {
        maxScroll = Math.max(1, root.scrollHeight - innerHeight);
      }).observe(document.body);
    } catch (_) {}

    let lastScroll = 0;
    let velocity = 0;
    let lastTime = 0;
    let slowFrames = 0;
    let pixelRatio = Math.min(devicePixelRatio, 1.5);
    const watermark = $('.wm');

    const tick = (time) => {
      const sy = scrollY;
      const heroFade = Math.min(sy / innerHeight, 1);
      const isWide = innerWidth > 860;
      const progress = Math.min(1, sy / maxScroll);
      const travel = progress * depth;
      const sway = Math.min(1, progress * 8);

      velocity += (sy - lastScroll - velocity) * 0.12;
      lastScroll = sy;
      const absVel = Math.min(Math.abs(velocity), 60);

      const dt = time - lastTime;
      lastTime = time;
      slowFrames = dt > 34 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40 && pixelRatio > 1) {
        pixelRatio = 1;
        renderer.setPixelRatio(1);
        updateSize();
      }

      core.rotation.y = time * 0.00018 + mx * 0.9 + sy * 0.0008;
      core.rotation.x = my * 0.6 + sy * 0.0004;
      inner.rotation.y = -time * 0.0004;
      ring1.rotation.z = time * 0.0003;
      ring2.rotation.x = -time * 0.00025;
      core.position.y = (isWide ? 0 : 1.9) + sy * 0.0045;

      m1.opacity = 0.5 * (1 - heroFade * 0.7);
      m2.opacity = 0.4 * (1 - heroFade * 0.7);
      m3.opacity = 0.55 * (1 - heroFade * 0.7);

      camera.position.set(
        Math.sin(progress * 9) * 1.1 * sway,
        (Math.cos(progress * 7) - 1) * 0.6 * sway,
        8
      );
      camera.fov = 50 + absVel * 0.18;
      camera.updateProjectionMatrix();
      camera.lookAt(0, 0, -20);
      camera.rotateZ(Math.sin(progress * 11) * 0.05 * sway);

      orbitingObjs.forEach((item, index) => {
        const z = 6 - item.zOffset + travel;
        item.mesh.position.set(item.x, item.y, z);
        item.mesh.rotation.x += 0.004 + absVel * 0.0015;
        item.mesh.rotation.y += 0.006 + absVel * 0.001;
        orbitingMats[index].opacity = 0.45 * Math.min(1, Math.max(0, (7 - z) / 4));
        item.mesh.visible = z < 7 && z > -60;
      });

      if (watermark) {
        watermark.style.transform = `translate3d(${-((sy * 0.06) % 380)}px,${(sy * 0.1) % 230}px,0)`;
      }

      for (let i = 0; i < count; i++) {
        const d = (((baseZ[i] - travel) % depth) + depth) % depth;
        positions[i * 3] = baseX[i] + Math.sin(time * 0.0003 + i) * 0.4;
        positions[i * 3 + 1] = baseY[i] + Math.cos(time * 0.00025 + i * 1.7) * 0.4;
        positions[i * 3 + 2] = 6 - d;
      }

      let segments = 0;
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count && segments < 700; j++) {
          const dx = positions[i * 3] - positions[j * 3];
          const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
          const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < 22) {
            const offset = segments * 6;
            linePositions[offset] = positions[i * 3];
            linePositions[offset + 1] = positions[i * 3 + 1];
            linePositions[offset + 2] = positions[i * 3 + 2];
            linePositions[offset + 3] = positions[j * 3];
            linePositions[offset + 4] = positions[j * 3 + 1];
            linePositions[offset + 5] = positions[j * 3 + 2];
            segments++;
          }
        }
      }

      lineGeo.setDrawRange(0, segments * 2);
      lineGeo.attributes.position.needsUpdate = true;
      fieldGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      if (!reducedMotion) requestAnimationFrame(tick);
    };

    addEventListener('resize', () => {
      updateSize();
      if (reducedMotion) tick(0);
    });

    if (reducedMotion) {
      tick(0);
    } else {
      requestAnimationFrame(tick);
    }
  } catch (_) {}
})();
