import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildWasteItemMesh } from '../game3d/wasteModels';

interface WasteViewer3DProps {
  kind: 'bottle' | 'sachet' | 'straw' | 'can' | 'glass' | 'ceramic';
  label: string;
}

export function WasteViewer3D({ kind, label }: WasteViewer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = mount.clientWidth || 320;
    const height = mount.clientHeight || 240;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);
    camera.position.set(1.35, 1.15, 1.55);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff7ed, 1.6);
    key.position.set(2.5, 4, 2.5);
    scene.add(key);

    // Pedestal base grounded at y = 0
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.1 })
    );
    pedestal.position.y = -0.04;
    scene.add(pedestal);

    const modelGroup = buildWasteItemMesh(kind, isSoftwareGl);
    modelGroup.scale.setScalar(1.3);
    modelGroup.position.y = 0;
    scene.add(modelGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.42, 0);
    controls.enablePan = false;
    controls.minDistance = 1.2;
    controls.maxDistance = 3.6;
    controls.enableDamping = !isSoftwareGl;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 2.0;
    controls.update();

    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 320;
      const h = mount.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (isSoftwareGl) {
      renderer.render(scene, camera);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    const onControlChange = () => {
      if (isSoftwareGl && !disposed) {
        renderer.render(scene, camera);
      }
    };
    controls.addEventListener('change', onControlChange);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (m.material) {
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [kind]);

  return (
    <div className="relative h-full min-h-[240px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <div
        ref={mountRef}
        className="h-full min-h-[240px] w-full cursor-grab active:cursor-grabbing"
        aria-label={`Model 3D interaktif ${label}`}
      />
      <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-[11px] font-medium text-slate-600">
        Seret untuk memutar model 3D · Gulir untuk perbesar
      </p>
    </div>
  );
}
