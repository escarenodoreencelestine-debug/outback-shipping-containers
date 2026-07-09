import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import { SIZES, getDims } from '@/utils/configuratorData';

function getColor(category, config) {
  if (category === 'container') {
    if ((config.upgrades || []).includes('custom-paint')) return 0xC1121F;
    if (config.condition === 'new') return 0xB7410E;
    if (config.condition === 'used' || config.condition === 'wwt') return 0x7A5230;
    return 0xA0301A;
  }
  if (category === 'home') {
    const m = { 'painted-steel': 0xC1121F, 'wood-cladding': 0x8B5A2B, 'composite-panels': 0x6B7280, 'luxury-finish': 0x1F2937 };
    return m[config.exteriorFinish] || 0xC1121F;
  }
  if (category === 'office') {
    const m = { 'painted-steel': 0xC1121F, 'wood-cladding': 0x8B5A2B, 'composite-panels': 0x6B7280 };
    return m[config.exteriorFinish] || 0xC1121F;
  }
  return 0x151515;
}

function drawDims(category, config) {
  if (category === 'home') return { w: 12.0, h: 2.9, d: 2.4 };
  const sizes = SIZES[category];
  const key = category === 'container' ? 'size' : category === 'office' ? 'officeSize' : 'poolSize';
  const found = sizes?.find(s => s.id === config[key]) || sizes?.[0];
  return found ? found.dims : { w: 6, h: 2.6, d: 2.4 };
}

export default function Container3DPreview({ category, config, captureRef }) {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const groupRef = useRef(null);
  const groundRef = useRef(null);
  const dimsRef = useRef({ w: 6, h: 2.6, d: 2.4 });
  const interaction = useRef({ dragging: false, prevX: 0, prevY: 0, rotY: -0.5, rotX: 0.15, zoom: 1, autoRotate: true });
  const frameRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let resizeObs;
    try {
      const width = mount.clientWidth || 400;
      const height = mount.clientHeight || 300;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xF4F4F4);
      scene.fog = new THREE.Fog(0xF4F4F4, 30, 60);

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      mount.appendChild(renderer.domElement);
      renderer.domElement.style.cursor = 'grab';

      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(8, 14, 8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.left = -20; keyLight.shadow.camera.right = 20;
      keyLight.shadow.camera.top = 20; keyLight.shadow.camera.bottom = -20;
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0xFFD500, 0.35);
      rimLight.position.set(-6, 6, -6);
      scene.add(rimLight);

      const ground = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshStandardMaterial({ color: 0xE8E8E8, roughness: 0.95 }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
      groundRef.current = ground;

      sceneRef.current = scene;
      cameraRef.current = camera;
      rendererRef.current = renderer;
      if (captureRef) captureRef.current = () => { try { return renderer.domElement.toDataURL('image/png'); } catch { return null; } };

      const inter = interaction.current;
      const onDown = (cx, cy) => { inter.dragging = true; inter.autoRotate = false; inter.prevX = cx; inter.prevY = cy; renderer.domElement.style.cursor = 'grabbing'; };
      const onMove = (cx, cy) => {
        if (!inter.dragging || !groupRef.current) return;
        inter.rotY += (cx - inter.prevX) * 0.008;
        inter.rotX = Math.max(-0.6, Math.min(0.6, inter.rotX + (cy - inter.prevY) * 0.006));
        inter.prevX = cx; inter.prevY = cy;
        groupRef.current.rotation.y = inter.rotY;
        groupRef.current.rotation.x = inter.rotX;
      };
      const onUp = () => { inter.dragging = false; renderer.domElement.style.cursor = 'grab'; };
      const onWheel = (e) => { e.preventDefault(); inter.zoom = Math.max(0.6, Math.min(2, inter.zoom + e.deltaY * 0.001)); };

      const md = (e) => onDown(e.clientX, e.clientY);
      const mm = (e) => onMove(e.clientX, e.clientY);
      const ts = (e) => onDown(e.touches[0].clientX, e.touches[0].clientY);
      const tm = (e) => { onMove(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); };
      renderer.domElement.addEventListener('mousedown', md);
      window.addEventListener('mousemove', mm);
      window.addEventListener('mouseup', onUp);
      renderer.domElement.addEventListener('touchstart', ts, { passive: true });
      renderer.domElement.addEventListener('touchmove', tm, { passive: false });
      renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

      const animate = () => {
        frameRef.current = requestAnimationFrame(animate);
        if (inter.autoRotate && !inter.dragging && groupRef.current) {
          inter.rotY += 0.004;
          groupRef.current.rotation.y = inter.rotY;
        }
        if (cameraRef.current) {
          const dims = dimsRef.current;
          const maxDim = Math.max(dims.w, dims.h, dims.d);
          const base = maxDim * 1.4 * inter.zoom;
          cameraRef.current.position.set(base * 0.45, dims.h * 0.9, base);
          cameraRef.current.lookAt(0, dims.h * 0.1, 0);
        }
        renderer.render(scene, camera);
      };
      animate();
      setLoading(false);

      const onResize = () => {
        if (!mount.clientWidth) return;
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      window.addEventListener('resize', onResize);
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(mount);

      return () => {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', mm);
        window.removeEventListener('mouseup', onUp);
        if (resizeObs) resizeObs.disconnect();
        renderer.domElement.removeEventListener('mousedown', md);
        renderer.domElement.removeEventListener('touchstart', ts);
        renderer.domElement.removeEventListener('touchmove', tm);
        renderer.domElement.removeEventListener('wheel', onWheel);
        if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
        renderer.dispose();
      };
    } catch {
      setError(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !category) return;

    if (groupRef.current) {
      scene.remove(groupRef.current);
      groupRef.current.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) { Array.isArray(obj.material) ? obj.material.forEach(m => m.dispose()) : obj.material.dispose(); }
      });
    }

    const dims = drawDims(category, config);
    dimsRef.current = dims;
    const color = getColor(category, config);
    const group = new THREE.Group();
    const darker = new THREE.Color(color).multiplyScalar(0.82);
    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.25 });
    const ribMat = new THREE.MeshStandardMaterial({ color: darker, roughness: 0.6, metalness: 0.25 });

    const stories = (category === 'home' && config.floors === 'double') ? 2 : 1;
    const storyH = category === 'home' ? 2.9 : dims.h;
    const gap = 0.1;

    for (let s = 0; s < stories; s++) {
      const yOff = s * (storyH + gap);
      drawShell(group, { w: dims.w, h: storyH, d: dims.d }, bodyMat, ribMat, yOff);
      if (category !== 'pool') drawDoors(group, category, config, { w: dims.w, h: storyH, d: dims.d }, yOff);
      if (category !== 'pool') drawWindows(group, category, config, { w: dims.w, h: storyH, d: dims.d }, yOff);
      if (s === 0) drawCornerCastings(group, { w: dims.w, h: storyH, d: dims.d }, yOff);
    }

    const totalH = stories * storyH + (stories - 1) * gap;
    const topY = totalH / 2;

    if (category === 'home') drawRoof(group, config, dims, topY);
    if (category === 'home') drawBalcony(group, config, dims, topY, storyH);
    if ((category === 'home' && (config.utilities || []).includes('solar')) || (category === 'container' && false)) drawSolar(group, dims, topY);
    if (category === 'home' && (config.utilities || []).includes('hvac')) drawHvac(group, dims, topY);
    if (category === 'office') drawOfficeExtras(group, config, dims, topY, storyH);
    if (category === 'pool') drawPool(group, config, dims, totalH);
    if (category === 'container') drawContainerExtras(group, config, dims, storyH);

    scene.add(group);
    groupRef.current = group;
    if (groundRef.current) groundRef.current.position.y = -totalH / 2;
    interaction.current.rotY = -0.5;
    interaction.current.rotX = 0.15;
    group.rotation.y = -0.5;
    group.rotation.x = 0.15;
  }, [category, config]);

  const zoomBtn = (dir) => { interaction.current.zoom = Math.max(0.6, Math.min(2, interaction.current.zoom + dir * 0.2)); };

  if (error) {
    return <div className="aspect-[4/3] bg-outback-concrete flex items-center justify-center"><p className="text-sm text-muted-foreground">3D preview unavailable for this device.</p></div>;
  }

  return (
    <div className="relative aspect-[4/3] bg-outback-concrete overflow-hidden border-2 border-outback-charcoal/10">
      <div ref={mountRef} className="w-full h-full" />
      {loading && <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="w-8 h-8 text-outback-red animate-spin" /></div>}
      <div className="absolute top-4 right-4 bg-outback-charcoal/80 text-white px-3 py-1.5 flex items-center gap-1.5 backdrop-blur-sm pointer-events-none z-10">
        <RotateCw className="w-3.5 h-3.5 text-[#FFD500]" /><span className="font-heading font-bold text-xs uppercase tracking-wider">Live 3D</span>
      </div>
      <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
        <button onClick={() => zoomBtn(1)} className="w-9 h-9 bg-white/90 flex items-center justify-center hover:bg-outback-red hover:text-white transition-colors press"><ZoomIn className="w-4 h-4" /></button>
        <button onClick={() => zoomBtn(-1)} className="w-9 h-9 bg-white/90 flex items-center justify-center hover:bg-outback-red hover:text-white transition-colors press"><ZoomOut className="w-4 h-4" /></button>
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 px-4 py-2 pointer-events-none z-10">
        <span className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Drag to Rotate · Scroll to Zoom</span>
      </div>
    </div>
  );
}

function drawShell(group, dims, bodyMat, ribMat, yOff = 0) {
  const body = new THREE.Mesh(new THREE.BoxGeometry(dims.w, dims.h, dims.d), bodyMat);
  body.position.y = yOff; body.castShadow = true; body.receiveShadow = true; group.add(body);
  const ribCount = Math.max(8, Math.floor(dims.w / 0.3));
  for (let i = 0; i < ribCount; i++) {
    const x = -dims.w / 2 + 0.12 + (i * (dims.w - 0.24) / Math.max(1, ribCount - 1));
    [dims.d / 2 + 0.01, -dims.d / 2 - 0.01].forEach(z => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.04, dims.h * 0.9, 0.03), ribMat);
      rib.position.set(x, yOff, z); group.add(rib);
    });
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(dims.w + 0.08, 0.08, dims.d + 0.08), ribMat);
  rail.position.set(0, yOff + dims.h / 2 - 0.04, 0); rail.castShadow = true; group.add(rail);
  const baseRail = new THREE.Mesh(new THREE.BoxGeometry(dims.w + 0.08, 0.08, dims.d + 0.08), ribMat);
  baseRail.position.set(0, yOff - dims.h / 2 + 0.04, 0); group.add(baseRail);
}

function drawCornerCastings(group, dims, yOff = 0) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.4, metalness: 0.6 });
  const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  [[dims.w/2,dims.h/2],[-dims.w/2,dims.h/2],[dims.w/2,-dims.h/2],[-dims.w/2,-dims.h/2]].forEach(([x, hy]) => {
    [dims.d/2, -dims.d/2].forEach(z => {
      const c = new THREE.Mesh(geo, mat); c.position.set(x, yOff + hy - 0.07, z); group.add(c);
    });
  });
}

function drawDoors(group, category, config, dims, yOff = 0) {
  const doorMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(getColor(category, config)).multiplyScalar(0.8), roughness: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x87CEEB, transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0.3 });
  const d = config.doors;
  if (category === 'container') {
    const ends = (d === 'double-door' || d === 'tunnel') ? [dims.d/2, -dims.d/2] : [dims.d/2];
    ends.forEach(z => {
      const door = new THREE.Mesh(new THREE.BoxGeometry(dims.w*0.92, dims.h*0.88, 0.05), doorMat);
      door.position.set(0, yOff, z + 0.03 * Math.sign(z)); group.add(door);
      const split = new THREE.Mesh(new THREE.BoxGeometry(0.03, dims.h*0.88, 0.07), new THREE.MeshStandardMaterial({ color: 0x151515 }));
      split.position.set(0, yOff, z + 0.06 * Math.sign(z)); group.add(split);
    });
    if (d === 'open-side' || d === 'full-side-access') {
      const w = d === 'full-side-access' ? dims.w * 0.9 : dims.w * 0.7;
      const opening = new THREE.Mesh(new THREE.BoxGeometry(w, dims.h*0.8, 0.06), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.3 }));
      opening.position.set(0, yOff, dims.d/2 + 0.04); group.add(opening);
    }
  } else {
    const ends = d === 'double-entry' ? [dims.d/2, -dims.d/2] : [dims.d/2];
    ends.forEach(z => {
      if (d === 'sliding-glass') {
        const glass = new THREE.Mesh(new THREE.BoxGeometry(dims.w*0.5, dims.h*0.7, 0.05), glassMat);
        glass.position.set(0, yOff - dims.h*0.05, z + 0.03 * Math.sign(z)); group.add(glass);
      } else {
        const dw = d === 'double-entry' ? dims.w * 0.6 : dims.w * 0.3;
        const door = new THREE.Mesh(new THREE.BoxGeometry(dw, dims.h*0.78, 0.05), doorMat);
        door.position.set(0, yOff - dims.h*0.05, z + 0.03 * Math.sign(z)); group.add(door);
      }
    });
  }
}

function drawWindows(group, category, config, dims, yOff = 0) {
  let count = 0, large = false;
  if (category === 'container' && (config.upgrades || []).includes('windows')) count = 2;
  if (category === 'home') {
    if (config.windows === 'standard') count = 3;
    if (config.windows === 'floor-to-ceiling') { count = 3; large = true; }
    if (config.windows === 'panoramic') { count = 5; large = true; }
  }
  if (category === 'office' && (config.features || []).includes('windows')) count = 3;
  if (count === 0) return;
  const winH = large ? dims.h * 0.55 : 0.8;
  const winW = large ? 1.2 : 0.8;
  const glass = new THREE.MeshStandardMaterial({ color: 0x60A5FA, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.3 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.4 });
  for (let i = 0; i < count; i++) {
    const sp = dims.w / (count + 1);
    const x = -dims.w/2 + sp * (i + 1);
    const f = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, winH + 0.08, 0.03), frame);
    f.position.set(x, yOff + dims.h * 0.05, dims.d/2 + 0.01); group.add(f);
    const w = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.05), glass);
    w.position.set(x, yOff + dims.h * 0.05, dims.d/2 + 0.03); group.add(w);
  }
}

function drawRoof(group, config, dims, topY) {
  if (config.roofStyle === 'modern') {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(dims.w + 0.6, 0.1, dims.d + 0.6), new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.5 }));
    roof.position.set(0, topY + 0.1, 0); roof.castShadow = true; group.add(roof);
  } else if (config.roofStyle === 'gable') {
    const prism = new THREE.Mesh(new THREE.CylinderGeometry(dims.d * 0.7, dims.d * 0.7, dims.w + 0.4, 3), new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.5 }));
    prism.rotation.z = Math.PI / 2;
    prism.rotation.y = Math.PI / 6;
    prism.position.set(0, topY + dims.d * 0.35, 0); prism.castShadow = true; group.add(prism);
  }
}

function drawBalcony(group, config, dims, topY, storyH) {
  if (config.balcony === 'none') return;
  const sizes = { small: { w: dims.w * 0.4, d: 1.0 }, large: { w: dims.w * 0.6, d: 1.6 }, rooftop: { w: dims.w, d: dims.d } };
  const s = sizes[config.balcony];
  const mat = new THREE.MeshStandardMaterial({ color: 0x8B5A2B, roughness: 0.7 });
  if (config.balcony === 'rooftop') {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.4, 0.1, s.d + 0.4), mat);
    plat.position.set(0, topY + 0.15, 0); plat.castShadow = true; group.add(plat);
  } else {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.1, s.d), mat);
    plat.position.set(0, topY - storyH / 2, dims.d / 2 + s.d / 2); plat.castShadow = true; group.add(plat);
    [-s.w/2, s.w/2].forEach(x => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, s.d), new THREE.MeshStandardMaterial({ color: 0x333333 }));
      rail.position.set(x, topY - storyH / 2 + 0.4, dims.d/2 + s.d/2); group.add(rail);
    });
  }
}

function drawSolar(group, dims, topY) {
  const pMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.2, metalness: 0.5 });
  for (let i = 0; i < 4; i++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry((dims.w - 1) / 4 * 0.9, 0.04, dims.d * 0.6), pMat);
    panel.position.set(-dims.w/2 + 0.6 + i * (dims.w - 1) / 4, topY + 0.12, 0);
    panel.castShadow = true; group.add(panel);
  }
}

function drawHvac(group, dims, topY) {
  const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.4, metalness: 0.4 }));
  hvac.position.set(dims.w * 0.3, topY + 0.3, -dims.d/2 - 0.3); hvac.castShadow = true; group.add(hvac);
}

function drawOfficeExtras(group, config, dims, topY, storyH) {
  if ((config.features || []).includes('hvac')) drawHvac(group, dims, topY);
  if ((config.features || []).includes('accessible-ramp')) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 2.5), new THREE.MeshStandardMaterial({ color: 0x8B5A2B, roughness: 0.7 }));
    ramp.position.set(0, -storyH/2 + 0.3, dims.d/2 + 1.4); ramp.rotation.x = -0.25; ramp.castShadow = true; group.add(ramp);
  }
  if ((config.features || []).includes('signage')) {
    const sign = new THREE.Mesh(new THREE.BoxGeometry(dims.w * 0.5, 0.6, 0.05), new THREE.MeshStandardMaterial({ color: 0xC1121F }));
    sign.position.set(0, topY + 0.4, dims.d/2 + 0.1); group.add(sign);
  }
}

function drawPool(group, config, dims, totalH) {
  const waterY = totalH / 2 - 0.2;
  const water = new THREE.Mesh(new THREE.BoxGeometry(dims.w * 0.92, 0.06, dims.d * 0.88), new THREE.MeshStandardMaterial({ color: 0x1E90FF, transparent: true, opacity: 0.8, roughness: 0.1, metalness: 0.4 }));
  water.position.set(0, waterY, 0); group.add(water);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(dims.w * 0.92, totalH * 0.7, dims.d * 0.88), new THREE.MeshStandardMaterial({ color: 0x0a3d62, roughness: 0.3, side: THREE.BackSide }));
  inner.position.set(0, 0, 0); group.add(inner);

  if (config.decking !== 'none') {
    const dColors = { timber: 0x8B5A2B, composite: 0x6B7280, aluminum: 0xC0C0C0 };
    const deck = new THREE.Mesh(new THREE.BoxGeometry(dims.w + 1.6, 0.12, dims.d + 1.6), new THREE.MeshStandardMaterial({ color: dColors[config.decking], roughness: 0.7 }));
    deck.position.set(0, -totalH/2 + 0.1, 0); deck.castShadow = true; deck.receiveShadow = true; group.add(deck);
  }
  if ((config.features || []).includes('glass-panel')) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(dims.w * 0.8, totalH * 0.7, 0.08), new THREE.MeshStandardMaterial({ color: 0xAFEEEE, transparent: true, opacity: 0.4, roughness: 0.05, metalness: 0.5 }));
    glass.position.set(0, 0, dims.d/2 + 0.1); group.add(glass);
  }
  if (config.steps === 'external') {
    const steps = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 1.0), new THREE.MeshStandardMaterial({ color: 0x8B5A2B, roughness: 0.7 }));
    steps.position.set(dims.w/2 + 0.6, -totalH/2 + 0.3, 0); group.add(steps);
  }
  if (config.lighting !== 'none') {
    const lc = config.lighting === 'rgb' ? 0xFF00FF : 0x00FFFF;
    for (let i = 0; i < 4; i++) {
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshStandardMaterial({ color: lc, emissive: lc, emissiveIntensity: 0.8 }));
      light.position.set(-dims.w/2 + 0.5 + i * dims.w/4, waterY, dims.d/2 - 0.1); group.add(light);
    }
  }
}

function drawContainerExtras(group, config, dims, storyH) {
  if ((config.upgrades || []).includes('rollup-door')) {
    const roll = new THREE.Mesh(new THREE.BoxGeometry(dims.w*0.7, dims.h*0.6, 0.05), new THREE.MeshStandardMaterial({ color: 0x808080, roughness: 0.5, metalness: 0.4 }));
    roll.position.set(0, -storyH*0.1, dims.d/2 + 0.05); group.add(roll);
  }
  if ((config.upgrades || []).includes('lock-box') || (config.upgrades || []).includes('security-bars')) {
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.15), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.6 }));
    lock.position.set(dims.w*0.4, -storyH*0.2, dims.d/2 + 0.08); group.add(lock);
  }
  if ((config.upgrades || []).includes('company-branding')) {
    const logo = new THREE.Mesh(new THREE.BoxGeometry(dims.w*0.3, 0.5, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
    logo.position.set(0, storyH*0.1, dims.d/2 + 0.06); group.add(logo);
  }
}