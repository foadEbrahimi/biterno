import * as THREE from 'three';

/**
 * Detects software WebGL rasterizers (SwiftShader, llvmpipe, WARP) from the GPU
 * renderer string only—never from the user agent. Used strictly to adjust
 * rendering cost (pixel ratio, AA, shadows, frame pacing) without changing scene
 * content, geometry, or UX.
 */
export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface AfterDrawController {
  schedule: (cb: () => void) => void;
  cancel: () => void;
}

/**
 * Uses a WebGL2 fence sync to pace frames on software WebGL so the CPU finishes
 * rasterizing before scheduling the next frame after an 80ms breathing gap.
 */
export function createAfterDrawScheduler(
  renderer: THREE.WebGLRenderer
): AfterDrawController {
  let timeoutId: number | null = null;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const schedule = (cb: () => void) => {
    cancelled = false;
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timeoutId = window.setTimeout(() => {
        if (!cancelled) cb();
      }, 80);
      return;
    }

    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();

    const poll = () => {
      if (cancelled) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        timeoutId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timeoutId = window.setTimeout(() => {
          if (!cancelled) cb();
        }, 80);
      }
    };

    timeoutId = window.setTimeout(poll, 5);
  };

  return { schedule, cancel };
}

/**
 * Generates procedural brushed-titanium albedo + roughness + bump CanvasTextures.
 * Color texture uses SRGBColorSpace; roughness/bump remain linear (NoColorSpace).
 */
export function createBrushedMetalTextures(
  baseHex: string,
  anisotropy: number,
  size = 256
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = baseHex;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#4c4c4c';
    rCtx.fillRect(0, 0, size, size);

    // Deterministic pseudo-random streaks so results are identical across renders
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const y = Math.floor(rand() * size);
      const x = Math.floor(rand() * size);
      const len = 30 + Math.floor(rand() * 140);
      const bright = rand() > 0.5;

      cCtx.fillStyle = bright ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.06)';
      cCtx.fillRect(x, y, len, 1);

      const bv = bright ? 148 + Math.floor(rand() * 30) : 95 + Math.floor(rand() * 25);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, len, 1);

      const rv = bright ? 58 + Math.floor(rand() * 24) : 88 + Math.floor(rand() * 35);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, len, 1);
    }

    // Subtle hairline machined grid bevel overlay
    cCtx.strokeStyle = 'rgba(255,255,255,0.025)';
    cCtx.lineWidth = 1;
    cCtx.strokeRect(2, 2, size - 4, size - 4);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = anisotropy;

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates a soft radial contact shadow CanvasTexture for studio grounding.
 */
export function createContactShadowTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(0.78, 'rgba(0, 0, 0, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a razor-sharp procedural coin face texture for orbiting medallions.
 */
export function createCoinFaceTexture(
  symbol: string,
  label: string,
  accentHex: string,
  bgHex: string,
  anisotropy: number,
  size = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Metallic radial face gradient
    const bg = ctx.createRadialGradient(cx * 0.78, cy * 0.72, 10, cx, cy, cx);
    bg.addColorStop(0, '#2C3438');
    bg.addColorStop(0.65, bgHex);
    bg.addColorStop(1, '#0C0F11');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Outer engraved concentric ring
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.78;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Inner hairline tick ring
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const r1 = i % 3 === 0 ? size * 0.35 : size * 0.37;
      const r2 = size * 0.395;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    // Center glyph
    ctx.globalAlpha = 1;
    ctx.fillStyle = accentHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(size * 0.34)}px "IBM Plex Mono", system-ui, sans-serif`;
    ctx.fillText(symbol, cx, cy - size * 0.04);

    // Ticker micro label
    ctx.fillStyle = 'rgba(242, 244, 239, 0.85)';
    ctx.font = `600 ${Math.round(size * 0.11)}px "IBM Plex Mono", system-ui, sans-serif`;
    ctx.fillText(label, cx, cy + size * 0.21);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Generates a subtle procedural grid plate CanvasTexture for the studio stage floor.
 */
export function createStageFloorTexture(anisotropy: number, size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14181B';
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    // Subtle concentric calibration circles
    ctx.strokeStyle = 'rgba(184, 228, 90, 0.18)';
    ctx.lineWidth = 1.5;
    for (const frac of [0.18, 0.29, 0.4, 0.47]) {
      ctx.beginPath();
      ctx.arc(cx, cy, size * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crosshair axes
    ctx.strokeStyle = 'rgba(242, 244, 239, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, size);
    ctx.moveTo(0, cy);
    ctx.lineTo(size, cy);
    ctx.stroke();

    // Tick marks around outer ring
    ctx.strokeStyle = 'rgba(184, 228, 90, 0.35)';
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const inner = i % 4 === 0 ? size * 0.44 : size * 0.455;
      const outer = size * 0.47;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Builds the approved Biterno Concept 01 geometric vault bar shape for ExtrudeGeometry.
 */
export function createVaultRibbonShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  const w = 1.45 * scale;
  const h = 0.42 * scale;
  const skew = 0.34 * scale;
  const r = 0.1 * scale;

  s.moveTo(-w + r, -h);
  s.lineTo(w - skew - r, -h);
  s.quadraticCurveTo(w - skew, -h, w - skew + r * 0.6, -h + r * 0.8);
  s.lineTo(w - r * 0.3, h - r * 0.8);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + skew + r, h);
  s.quadraticCurveTo(-w + skew, h, -w + skew - r * 0.6, h - r * 0.8);
  s.lineTo(-w + r * 0.3, -h + r * 0.8);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  return s;
}

/**
 * Builds a precision toothed gear THREE.Shape for the Trading Bots procedural layer.
 */
export function createGearShape(
  teeth: number,
  outerRadius: number,
  rootRadius: number,
  holeRadius: number
): THREE.Shape {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.72;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return shape;
}

/**
 * Builds a rounded octagon shape for the beveled architectural base plate.
 */
export function createChamferOctagonShape(radius: number, holeRadius = 0): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 8;
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  if (holeRadius > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  return shape;
}

/**
 * Builds a milled coin rim profile for LatheGeometry so orbiting medallions have
 * beveled metallic edges instead of flat cylinder caps.
 */
export function createCoinRimProfile(radius: number, thickness: number): THREE.Vector2[] {
  const h = thickness / 2;
  const lip = radius * 0.88;
  return [
    new THREE.Vector2(lip, -h * 0.72),
    new THREE.Vector2(radius * 0.94, -h),
    new THREE.Vector2(radius, -h * 0.65),
    new THREE.Vector2(radius * 1.015, 0),
    new THREE.Vector2(radius, h * 0.65),
    new THREE.Vector2(radius * 0.94, h),
    new THREE.Vector2(lip, h * 0.72),
  ];
}

/**
 * Cleanly disposes all geometries, materials, and textures attached to a scene.
 */
export function disposeSceneHierarchy(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  extraTextures: THREE.Texture[] = []
): void {
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>(extraTextures);

  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Line) {
      if (obj.geometry && !disposedGeometries.has(obj.geometry)) {
        disposedGeometries.add(obj.geometry);
        obj.geometry.dispose();
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || disposedMaterials.has(m)) continue;
        disposedMaterials.add(m);
        for (const value of Object.values(m)) {
          if (value instanceof THREE.Texture) {
            disposedTextures.add(value);
          }
        }
        m.dispose();
      }
    }
  });

  if (scene.environment instanceof THREE.Texture) {
    disposedTextures.add(scene.environment);
  }

  for (const tex of disposedTextures) {
    tex.dispose();
  }

  renderer.dispose();
}
