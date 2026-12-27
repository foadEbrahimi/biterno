'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createAfterDrawScheduler,
  createBrushedMetalTextures,
  createCoinFaceTexture,
  createCoinRimProfile,
  createVaultRibbonShape,
  detectSoftwareWebGL,
  disposeSceneHierarchy,
} from './scene-utils';

// Pre-allocated scratch helpers outside the animation loop (zero per-frame GC)
const _dummyObj = new THREE.Object3D();
const _targetEuler = new THREE.Euler();

interface BiternoHeroSceneProps {
  /** Align hero 3D focal assembly slightly away from the text column (RTL/LTR aware). */
  alignSide?: 'left' | 'right';
}

export function BiternoHeroScene({ alignSide = 'left' }: BiternoHeroSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const alignRef = useRef(alignSide);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    alignRef.current = alignSide;
  }, [alignSide]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false; // subtle ambient hero backdrop stays ultra-fast
    renderer.setClearColor(0x111416, 0);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111416, 0.055);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.4, 9.2);

    // Studio RoomEnvironment reflection map via PMREMGenerator on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Warm/cool contrast studio lighting rig
    const hemi = new THREE.HemisphereLight(0xd9e8f5, 0x181f22, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8e45a, 1.85);
    rimLight.position.set(-7, -3, -4);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const darkMetal = createBrushedMetalTextures('#202629', maxAniso, 256);
    const extraTextures: THREE.Texture[] = [
      darkMetal.map,
      darkMetal.bumpMap,
      darkMetal.roughnessMap,
    ];

    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: darkMetal.map,
      bumpMap: darkMetal.bumpMap,
      bumpScale: 0.015,
      roughnessMap: darkMetal.roughnessMap,
      metalness: 0.88,
      roughness: 0.28,
      anisotropy: 0.65,
      clearcoat: 0.2,
    });

    const limeEdgeMat = new THREE.MeshPhysicalMaterial({
      color: 0xb8e45a,
      emissive: 0x3b5212,
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.8,
      clearcoatRoughness: 0.14,
    });

    const satinGraphiteMat = new THREE.MeshStandardMaterial({
      color: 0x181d1f,
      metalness: 0.55,
      roughness: 0.62,
    });

    const glassRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff5ab,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 1,
      ior: 1.52,
      thickness: 0.4,
      clearcoat: 1,
      depthWrite: false,
    });

    // Root hero assembly shifted gently toward the focal side
    const heroGroup = new THREE.Group();
    const baseOffsetX = alignRef.current === 'left' ? -2.35 : 2.35;
    heroGroup.position.set(baseOffsetX, 0.15, -0.8);
    scene.add(heroGroup);

    // 1. Composite Multi-Part Biterno Concept 01 Vault Emblem
    const emblemGroup = new THREE.Group();
    heroGroup.add(emblemGroup);

    const ribbonShape = createVaultRibbonShape(1.0);
    const ribbonGeo = new THREE.ExtrudeGeometry(ribbonShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 16,
    });
    ribbonGeo.center();

    // Top interlocking ribbon (Brushed dark titanium)
    const upperRibbon = new THREE.Mesh(ribbonGeo, titaniumMat);
    upperRibbon.position.set(-0.22, 0.66, 0.16);
    upperRibbon.rotation.z = 0.08;
    emblemGroup.add(upperRibbon);

    // Bottom interlocking ribbon (Anodized lime metallic core)
    const lowerRibbon = new THREE.Mesh(ribbonGeo, limeEdgeMat);
    lowerRibbon.position.set(0.24, -0.66, -0.14);
    lowerRibbon.rotation.z = 0.08;
    emblemGroup.add(lowerRibbon);

    // Connecting structural bridge beam (Satin graphite contrast)
    const bridgeGeo = new THREE.BoxGeometry(0.42, 1.38, 0.32);
    const bridgeMesh = new THREE.Mesh(bridgeGeo, satinGraphiteMat);
    bridgeMesh.position.set(0.0, 0.0, 0.01);
    bridgeMesh.rotation.z = -0.34;
    emblemGroup.add(bridgeMesh);

    // Outer optical sapphire precision ring framing the emblem
    const lensRingGeo = new THREE.TorusGeometry(2.12, 0.055, 20, 96);
    const lensRing = new THREE.Mesh(lensRingGeo, glassRingMat);
    lensRing.renderOrder = 2;
    emblemGroup.add(lensRing);

    // Hairline metallic chapter ring behind the sapphire lens
    const innerRingGeo = new THREE.TorusGeometry(1.94, 0.018, 12, 96);
    const innerRing = new THREE.Mesh(innerRingGeo, titaniumMat);
    innerRing.position.z = -0.12;
    emblemGroup.add(innerRing);

    // 4 Corner precision hex bolts seated on the upper ribbon
    const boltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.38, 6);
    boltGeo.rotateX(Math.PI / 2);
    const boltCoords: Array<[number, number, number]> = [
      [-1.08, 0.66, 0.16],
      [0.64, 0.66, 0.16],
      [-0.62, -0.66, -0.14],
      [1.1, -0.66, -0.14],
    ];
    for (const [bx, by, bz] of boltCoords) {
      const bolt = new THREE.Mesh(boltGeo, satinGraphiteMat);
      bolt.position.set(bx, by, bz);
      emblemGroup.add(bolt);
    }

    // 2. Inclined Orbital Metallic Tracks (TubeGeometry)
    const createOrbitTrack = (radiusX: number, radiusZ: number) => {
      const pts: THREE.Vector3[] = [];
      const segs = 96;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radiusX, 0, Math.sin(a) * radiusZ));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true);
      return new THREE.TubeGeometry(curve, 96, 0.014, 8, true);
    };

    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x43504f,
      metalness: 0.85,
      roughness: 0.32,
      transparent: true,
      opacity: 0.65,
    });

    const orbit1Group = new THREE.Group();
    orbit1Group.rotation.set(0.46, 0.18, -0.26);
    heroGroup.add(orbit1Group);
    orbit1Group.add(new THREE.Mesh(createOrbitTrack(3.15, 2.55), trackMat));

    const orbit2Group = new THREE.Group();
    orbit2Group.rotation.set(-0.38, -0.28, 0.42);
    heroGroup.add(orbit2Group);
    orbit2Group.add(new THREE.Mesh(createOrbitTrack(2.85, 2.95), trackMat));

    // 3. Multi-Part Orbiting Asset Medallions (BTC, ETH, USDT, USD)
    const coinRimGeo = new THREE.LatheGeometry(createCoinRimProfile(0.44, 0.11), 36);
    coinRimGeo.rotateX(Math.PI / 2);
    const coinDiscGeo = new THREE.CircleGeometry(0.39, 36);

    const coinSpecs = [
      {
        symbol: '₿',
        label: 'BTC',
        accent: '#F7931A',
        bg: '#23180C',
        parent: orbit1Group,
        rx: 3.15,
        rz: 2.55,
        angle: 0.35,
        speed: 0.24,
      },
      {
        symbol: 'Ξ',
        label: 'ETH',
        accent: '#8FA9FF',
        bg: '#131A2B',
        parent: orbit1Group,
        rx: 3.15,
        rz: 2.55,
        angle: 3.55,
        speed: 0.24,
      },
      {
        symbol: '₮',
        label: 'USDT',
        accent: '#26A17B',
        bg: '#0E241E',
        parent: orbit2Group,
        rx: 2.85,
        rz: 2.95,
        angle: 1.85,
        speed: -0.21,
      },
      {
        symbol: '$',
        label: 'USD',
        accent: '#B8E45A',
        bg: '#182411',
        parent: orbit2Group,
        rx: 2.85,
        rz: 2.95,
        angle: 5.0,
        speed: -0.21,
      },
    ];

    const medallions: Array<{
      group: THREE.Group;
      rx: number;
      rz: number;
      angle: number;
      speed: number;
    }> = [];

    for (const spec of coinSpecs) {
      const coinGroup = new THREE.Group();
      const rimMat = new THREE.MeshPhysicalMaterial({
        color: spec.accent,
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 0.5,
      });
      const rimMesh = new THREE.Mesh(coinRimGeo, rimMat);
      coinGroup.add(rimMesh);

      const faceTex = createCoinFaceTexture(
        spec.symbol,
        spec.label,
        spec.accent,
        spec.bg,
        maxAniso,
        256
      );
      extraTextures.push(faceTex);

      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        metalness: 0.45,
        roughness: 0.35,
      });

      const frontDisc = new THREE.Mesh(coinDiscGeo, faceMat);
      frontDisc.position.z = 0.044;
      coinGroup.add(frontDisc);

      const backDisc = new THREE.Mesh(coinDiscGeo, faceMat);
      backDisc.position.z = -0.044;
      backDisc.rotation.y = Math.PI;
      coinGroup.add(backDisc);

      coinGroup.position.set(
        Math.cos(spec.angle) * spec.rx,
        0,
        Math.sin(spec.angle) * spec.rz
      );
      spec.parent.add(coinGroup);
      medallions.push({
        group: coinGroup,
        rx: spec.rx,
        rz: spec.rz,
        angle: spec.angle,
        speed: spec.speed,
      });
    }

    // 4. Instanced Ambient Lattice Nodes (42 floating geometric micro-octahedrons)
    const nodeCount = 42;
    const nodeGeo = new THREE.OctahedronGeometry(0.065, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.85,
      roughness: 0.25,
    });
    const latticeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);

    const nodeSeeds: Array<{
      x: number;
      y: number;
      z: number;
      phase: number;
      speed: number;
      scale: number;
    }> = [];
    const tintA = new THREE.Color(0xb8e45a);
    const tintB = new THREE.Color(0x5f6e68);
    const tintC = new THREE.Color(0xe6f0d5);
    const tmpColor = new THREE.Color();

    let rng = 4242;
    const rand = () => {
      rng = (rng * 16807) % 2147483647;
      return (rng - 1) / 2147483646;
    };

    for (let i = 0; i < nodeCount; i++) {
      const theta = rand() * Math.PI * 2;
      const radius = 3.2 + rand() * 3.8;
      const y = (rand() - 0.5) * 5.2;
      const scale = 0.72 + rand() * 0.65;
      nodeSeeds.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius * 0.7 - 1.2,
        phase: rand() * Math.PI * 2,
        speed: 0.4 + rand() * 0.65,
        scale,
      });

      const pick = i % 3 === 0 ? tintA : i % 3 === 1 ? tintB : tintC;
      tmpColor.copy(pick).multiplyScalar(0.85 + rand() * 0.25);
      latticeMesh.setColorAt(i, tmpColor);

      _dummyObj.position.set(nodeSeeds[i].x, y, nodeSeeds[i].z);
      _dummyObj.scale.setScalar(scale);
      _dummyObj.updateMatrix();
      latticeMesh.setMatrixAt(i, _dummyObj.matrix);
    }
    latticeMesh.instanceMatrix.needsUpdate = true;
    if (latticeMesh.instanceColor) latticeMesh.instanceColor.needsUpdate = true;
    latticeMesh.computeBoundingSphere();
    latticeMesh.frustumCulled = false;
    scene.add(latticeMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => setWebglFailed(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width === 0 || rect.height === 0) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    });
    resizeObserver.observe(container);

    const scheduler = createAfterDrawScheduler(renderer);
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let elapsed = 0;
    let curCamX = 0;
    let curCamY = 0.4;
    let curOffsetX = baseOffsetX;

    const updateFrame = (dt: number) => {
      elapsed += dt;
      const mobileNarrow = container.clientWidth < 768;
      const desiredOffsetX = mobileNarrow
        ? 0
        : alignRef.current === 'left'
          ? -2.35
          : 2.35;
      curOffsetX = THREE.MathUtils.damp(curOffsetX, desiredOffsetX, 4, dt);
      heroGroup.position.x = curOffsetX;
      heroGroup.position.y = Math.sin(elapsed * 0.7) * 0.14;

      // Damped mouse-parallax camera drift
      const targetCamX = pointerRef.current.x * 0.65;
      const targetCamY = 0.4 - pointerRef.current.y * 0.4;
      curCamX = THREE.MathUtils.damp(curCamX, targetCamX, 3.2, dt);
      curCamY = THREE.MathUtils.damp(curCamY, targetCamY, 3.2, dt);
      camera.position.x = curCamX;
      camera.position.y = curCamY;
      camera.lookAt(curOffsetX * 0.18, 0, -0.5);

      // Emblem gentle sculptural breathing & yaw
      emblemGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.38;
      emblemGroup.rotation.x = Math.cos(elapsed * 0.25) * 0.1;

      // Medallions orbit & face camera gently
      for (const m of medallions) {
        m.angle += m.speed * dt;
        m.group.position.set(
          Math.cos(m.angle) * m.rx,
          Math.sin(elapsed * 1.1 + m.angle) * 0.08,
          Math.sin(m.angle) * m.rz
        );
        m.group.rotation.y += dt * 0.9;
        _targetEuler.set(0.15, m.group.rotation.y, 0);
        m.group.rotation.x = _targetEuler.x;
      }

      // Lattice ambient wave motion
      for (let i = 0; i < nodeCount; i++) {
        const s = nodeSeeds[i];
        _dummyObj.position.set(
          s.x + Math.sin(elapsed * 0.25 + s.phase) * 0.16,
          s.y + Math.sin(elapsed * s.speed + s.phase) * 0.22,
          s.z
        );
        _dummyObj.rotation.set(elapsed * 0.3 + s.phase, elapsed * 0.45, 0);
        _dummyObj.scale.setScalar(s.scale);
        _dummyObj.updateMatrix();
        latticeMesh.setMatrixAt(i, _dummyObj.matrix);
      }
      latticeMesh.instanceMatrix.needsUpdate = true;
    };

    const renderOnce = () => {
      updateFrame(0.016);
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      updateFrame(dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        scheduler.schedule(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (prefersReducedMotion) {
      renderOnce();
    } else {
      tick();
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      scheduler.cancel();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeSceneHierarchy(scene, renderer, extraTextures);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 45%, rgba(184, 228, 90, 0.12) 0%, transparent 48%), radial-gradient(circle at 78% 20%, rgba(52, 61, 62, 0.25) 0%, transparent 42%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
    />
  );
}
