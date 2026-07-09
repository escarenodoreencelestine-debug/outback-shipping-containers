import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, Loader2 } from 'lucide-react';

const SIZE_MAP = {
  '10FT': { w: 3.0, h: 2.6, d: 1.2 },
  '20FT': { w: 6.0, h: 2.6, d: 1.2 },
  '40FT': { w: 12.0, h: 2.6, d: 1.2 },
  '45FT': { w: 13.5, h: 2.9, d: 1.2 },
  '53FT': { w: 16.0, h: 2.9, d: 1.3 },
};

export default function Product360Viewer({ size = '20FT', containerType = '' }) {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const interaction = useRef({ dragging: false, prevX: 0, rotY: -0.5, autoRotate: true });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer;
    let frameId;
    let resizeObs;

    try {
      const width = mount.clientWidth || 400;
      const height = mount.clientHeight || 300;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xF4F4F4);

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      mount.appendChild(renderer.domElement);
      renderer.domElement.style.cursor = 'grab';

      // Lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
      keyLight.position.set(6, 12, 8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 50;
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0xFFD500, 0.3);
      rimLight.position.set(-5, 5, -5);
      scene.add(rimLight);

      // Dimensions
      const isHC = (containerType || '').toLowerCase().includes('high cube') ||
                   (containerType || '').toLowerCase().includes('hc');
      const dims = { ...(SIZE_MAP[size] || SIZE_MAP['20FT']) };
      if (isHC && dims.h < 2.9) dims.h = 2.9;

      const container = new THREE.Group();
      scene.add(container);

      // Body
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xC1121F, roughness: 0.65, metalness: 0.25 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(dims.w, dims.h, dims.d), bodyMat);
      body.castShadow = true;
      body.receiveShadow = true;
      container.add(body);

      // Corrugation ribs
      const ribMat = new THREE.MeshStandardMaterial({ color: 0xA01018, roughness: 0.65, metalness: 0.25 });
      const ribCount = Math.max(8, Math.floor(dims.w / 0.25));
      for (let i = 0; i < ribCount; i++) {
        const x = -dims.w / 2 + 0.12 + (i * (dims.w - 0.24) / Math.max(1, ribCount - 1));
        [dims.d / 2 + 0.01, -dims.d / 2 - 0.01].forEach(z => {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, dims.h * 0.92, 0.02), ribMat);
          rib.position.set(x, 0, z);
          container.add(rib);
        });
      }

      // Door panel
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(dims.w * 0.92, dims.h * 0.88, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x9E1018, roughness: 0.7, metalness: 0.2 })
      );
      door.position.set(0, 0, dims.d / 2 + 0.025);
      door.castShadow = true;
      container.add(door);

      // Door split line
      const split = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, dims.h * 0.88, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 })
      );
      split.position.set(0, 0, dims.d / 2 + 0.05);
      container.add(split);

      // Corner castings
      const castingMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.4, metalness: 0.6 });
      const castingGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
      [
        [dims.w / 2, dims.h / 2, dims.d / 2], [-dims.w / 2, dims.h / 2, dims.d / 2],
        [dims.w / 2, dims.h / 2, -dims.d / 2], [-dims.w / 2, dims.h / 2, -dims.d / 2],
        [dims.w / 2, -dims.h / 2, dims.d / 2], [-dims.w / 2, -dims.h / 2, dims.d / 2],
        [dims.w / 2, -dims.h / 2, -dims.d / 2], [-dims.w / 2, -dims.h / 2, -dims.d / 2],
      ].forEach(pos => {
        const c = new THREE.Mesh(castingGeo, castingMat);
        c.position.set(...pos);
        c.castShadow = true;
        container.add(c);
      });

      // Top rail
      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(dims.w + 0.08, 0.08, dims.d + 0.08),
        new THREE.MeshStandardMaterial({ color: 0xB01018, roughness: 0.6 })
      );
      topRail.position.set(0, dims.h / 2 - 0.04, 0);
      topRail.castShadow = true;
      container.add(topRail);

      // Ground
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 40),
        new THREE.MeshStandardMaterial({ color: 0xE8E8E8, roughness: 0.95 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -dims.h / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      // Camera
      const maxDim = Math.max(dims.w, dims.h, dims.d);
      camera.position.set(maxDim * 0.5, dims.h * 0.55, maxDim * 1.25);
      camera.lookAt(0, 0, 0);

      // Interaction
      const inter = interaction.current;
      const onDown = (clientX) => {
        inter.dragging = true;
        inter.autoRotate = false;
        inter.prevX = clientX;
        renderer.domElement.style.cursor = 'grabbing';
      };
      const onMove = (clientX) => {
        if (!inter.dragging) return;
        inter.rotY += (clientX - inter.prevX) * 0.008;
        inter.prevX = clientX;
        container.rotation.y = inter.rotY;
      };
      const onUp = () => {
        inter.dragging = false;
        if (renderer) renderer.domElement.style.cursor = 'grab';
      };

      const mouseDown = (e) => onDown(e.clientX);
      const mouseMove = (e) => onMove(e.clientX);
      const touchStart = (e) => onDown(e.touches[0].clientX);
      const touchMove = (e) => { onMove(e.touches[0].clientX); e.preventDefault(); };

      renderer.domElement.addEventListener('mousedown', mouseDown);
      window.addEventListener('mousemove', mouseMove);
      window.addEventListener('mouseup', onUp);
      renderer.domElement.addEventListener('touchstart', touchStart, { passive: true });
      renderer.domElement.addEventListener('touchmove', touchMove, { passive: false });

      // Animation
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        if (inter.autoRotate && !inter.dragging) {
          inter.rotY += 0.004;
          container.rotation.y = inter.rotY;
        }
        renderer.render(scene, camera);
      };
      animate();
      setLoading(false);

      // Resize
      const onResize = () => {
        if (!mount || !mount.clientWidth) return;
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      window.addEventListener('resize', onResize);
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(mount);

      // Cleanup
      return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', mouseMove);
        window.removeEventListener('mouseup', onUp);
        if (resizeObs) resizeObs.disconnect();
        renderer.domElement.removeEventListener('mousedown', mouseDown);
        renderer.domElement.removeEventListener('touchstart', touchStart);
        renderer.domElement.removeEventListener('touchmove', touchMove);
        if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
        renderer.dispose();
        scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
          }
        });
      };
    } catch (err) {
      setError(true);
      setLoading(false);
    }
  }, [size, containerType]);

  if (error) {
    return (
      <div className="aspect-[4/3] bg-outback-concrete flex items-center justify-center">
        <p className="text-sm text-muted-foreground">360° view unavailable for this device.</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] bg-outback-concrete overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-outback-red animate-spin" />
        </div>
      )}
      <div className="absolute top-4 right-4 bg-outback-charcoal/80 text-white px-3 py-1.5 flex items-center gap-1.5 backdrop-blur-sm pointer-events-none z-10">
        <RotateCw className="w-3.5 h-3.5 text-[#FFD500]" />
        <span className="font-heading font-bold text-xs uppercase tracking-wider">360° View</span>
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 px-4 py-2 pointer-events-none z-10">
        <span className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal">Drag to Rotate</span>
      </div>
    </div>
  );
}