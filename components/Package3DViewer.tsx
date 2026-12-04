'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import {
  buildLuxuryPackageRig,
  BuiltPackageRig,
  createProceduralTextures,
  PACKAGE_FINISHES,
  PackageFinishKey,
  PackagePresetKey,
} from '@/lib/three/packageBuilder';

interface Package3DViewerProps {
  initialPreset?: PackagePresetKey;
  initialFinish?: PackageFinishKey;
  fullViewport?: boolean;
  showOrderAction?: boolean;
}

type CameraPresetKey = 'hero' | 'inside' | 'top';

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: 'نمای سه‌چهارم', pos: [3.95, 2.95, 4.15], target: [0, 0.45, 0] },
  inside: { label: 'نمای داخل پک', pos: [0.35, 3.3, 2.75], target: [0, 0.65, 0] },
  top: { label: 'نمای بالا', pos: [0.01, 4.9, 0.65], target: [0, 0.55, 0] },
};

const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

export default function Package3DViewer({
  initialPreset = 'memorial',
  initialFinish = 'charcoal',
  fullViewport = false,
  showOrderAction = true,
}: Package3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<PackagePresetKey>(initialPreset);
  const [finish, setFinish] = useState<PackageFinishKey>(initialFinish);
  const [explode, setExplode] = useState<number>(0.65);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('hero');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const targetStateRef = useRef({
    preset: initialPreset,
    finish: initialFinish,
    explode: 0.65,
    camActive: false,
    camPos: new THREE.Vector3(...CAMERA_PRESETS.hero.pos),
    camTarget: new THREE.Vector3(...CAMERA_PRESETS.hero.target),
  });

  const requestRenderRef = useRef<() => void>(() => {});
  const rigRef = useRef<BuiltPackageRig | null>(null);

  useEffect(() => {
    targetStateRef.current.preset = preset;
    if (rigRef.current) {
      rigRef.current.memorialItems.visible = preset === 'memorial';
      rigRef.current.conferenceItems.visible = preset === 'conference';
    }
    requestRenderRef.current();
  }, [preset]);

  useEffect(() => {
    targetStateRef.current.finish = finish;
    if (rigRef.current) {
      const f = PACKAGE_FINISHES[finish];
      rigRef.current.boxMat.color.setHex(f.boxHex);
      rigRef.current.trayMat.color.setHex(f.trayHex);
      rigRef.current.ribbonMat.color.setHex(f.ribbonHex);
      rigRef.current.goldMat.color.setHex(f.accentHex);
    }
    requestRenderRef.current();
  }, [finish]);

  useEffect(() => {
    targetStateRef.current.explode = explode;
    requestRenderRef.current();
  }, [explode]);

  const applyCameraPreset = (key: CameraPresetKey) => {
    setCameraPreset(key);
    const p = CAMERA_PRESETS[key];
    targetStateRef.current.camPos.set(...p.pos);
    targetStateRef.current.camTarget.set(...p.target);
    targetStateRef.current.camActive = true;
    requestRenderRef.current();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection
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
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0xede9df;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.2;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // Lighting rig: warm key + cool hemi + rim + optional softbox
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdce6f7, 0x3b342b, 0.75);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffdca8, 0.9);
    rimLight.position.set(-4, 3.5, -4);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff8ee, 2.5, 4, 2.5);
      softbox.position.set(0, 4.5, 2.5);
      softbox.lookAt(0, 0.5, 0);
      scene.add(softbox);
    }

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const rig = buildLuxuryPackageRig(textures, isSoftwareGl);
    rigRef.current = rig;
    scene.add(rig.root);

    // Sync initial props to rig
    rig.memorialItems.visible = targetStateRef.current.preset === 'memorial';
    rig.conferenceItems.visible = targetStateRef.current.preset === 'conference';
    const initFin = PACKAGE_FINISHES[targetStateRef.current.finish];
    rig.boxMat.color.setHex(initFin.boxHex);
    rig.trayMat.color.setHex(initFin.trayHex);
    rig.ribbonMat.color.setHex(initFin.ribbonHex);
    rig.goldMat.color.setHex(initFin.accentHex);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentExplode = targetStateRef.current.explode;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let disposed = false;

    const applyExplodeToRig = (t: number) => {
      rig.lidGroup.position.y = t * 1.48;
      rig.lidGroup.position.z = -t * 0.55;
      rig.lidGroup.rotation.x = -t * 0.38;
      rig.itemsGroup.position.y = t * 0.22;
      rig.trayGroup.position.y = t * 0.08;
    };

    applyExplodeToRig(currentExplode);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        const targetExplode = targetStateRef.current.explode;
        const diffExplode = Math.abs(targetExplode - currentExplode);
        if (diffExplode > 0.002) {
          currentExplode = isSoftwareGl
            ? targetExplode
            : THREE.MathUtils.damp(currentExplode, targetExplode, 7, dt);
          applyExplodeToRig(currentExplode);
          renderDirty = true;
        } else if (diffExplode > 0) {
          currentExplode = targetExplode;
          applyExplodeToRig(currentExplode);
        }

        if (targetStateRef.current.camActive) {
          _targetCamPos.copy(targetStateRef.current.camPos);
          _targetLook.copy(targetStateRef.current.camTarget);
          if (isSoftwareGl) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLook);
            targetStateRef.current.camActive = false;
          } else {
            const k = 1 - Math.exp(-6 * dt);
            camera.position.lerp(_targetCamPos, k);
            controls.target.lerp(_targetLook, k);
            if (camera.position.distanceTo(_targetCamPos) < 0.02) {
              camera.position.copy(_targetCamPos);
              controls.target.copy(_targetLook);
              targetStateRef.current.camActive = false;
            } else {
              renderDirty = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    const onControlsStart = () => {
      targetStateRef.current.camActive = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      rig.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      rigRef.current = null;
    };
  }, []);

  const containerHeightClass = fullViewport
    ? 'h-[calc(100vh-4.5rem)] min-h-[540px]'
    : 'h-[460px] md:h-[540px]';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-[#EDE9DF] ${containerHeightClass}`}
    >
      {/* Stable Isolated WebGL Mount */}
      <div
        ref={mountRef}
        data-testid="three-package-canvas"
        data-preset={preset}
        data-finish={finish}
        className="w-full h-full"
      />

      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F8F6F1] p-6 text-center">
          <p className="text-sm font-medium text-[#292929]">
            مرورگر شما از نمایشگر سه‌بعدی WebGL پشتیبانی نمی‌کند.
          </p>
        </div>
      )}

      {/* Top-Right Compact Specification Label (No backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 right-4 z-10 flex items-center gap-2 rounded-lg bg-[#292929]/90 px-3.5 py-2 text-xs text-[#F8F6F1]">
        <Layers className="h-3.5 w-3.5 text-[#C6A56B]" />
        <span>
          {preset === 'memorial' ? 'مدل پک ترحیم و یادبود' : 'مدل پک همایش و سازمانی'}
        </span>
        <span aria-hidden="true">·</span>
        <span>{PACKAGE_FINISHES[finish].label}</span>
      </div>

      {/* Top-Left Order CTA */}
      {showOrderAction && (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          <Link
            href={`/order?type=${preset === 'memorial' ? 'پک یادبود سفارشی' : 'پک همایشی سفارشی'}&finish=${encodeURIComponent(PACKAGE_FINISHES[finish].label)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#1E1C19] shadow-sm transition-colors hover:bg-[#b59358] whitespace-nowrap"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>سفارش با این طراحی</span>
          </Link>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#292929]/15 bg-[#F8F6F1]/95 px-3 py-1 text-[11px] font-medium text-[#292929] shadow-sm transition-colors hover:bg-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>نمایش کنترل‌ها</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>مخفی‌سازی کنترل‌ها</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[920px] rounded-xl border border-[#292929]/15 bg-[#F8F6F1]/95 p-3 shadow-lg text-[#292929]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Package Type Toggle */}
              <div className="flex items-center gap-1 rounded-lg bg-[#EAE7E0] p-1">
                <button
                  type="button"
                  onClick={() => setPreset('memorial')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    preset === 'memorial'
                      ? 'bg-[#292929] text-[#F8F6F1]'
                      : 'text-[#292929]/75 hover:text-[#292929]'
                  }`}
                >
                  پک ترحیم
                </button>
                <button
                  type="button"
                  onClick={() => setPreset('conference')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    preset === 'conference'
                      ? 'bg-[#292929] text-[#F8F6F1]'
                      : 'text-[#292929]/75 hover:text-[#292929]'
                  }`}
                >
                  پک همایش
                </button>
              </div>

              {/* Explode / Open Slider */}
              <div className="flex items-center gap-2.5 min-w-[170px]">
                <label htmlFor="explode-range" className="text-xs font-medium whitespace-nowrap">
                  باز شدن درب:
                </label>
                <input
                  id="explode-range"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explode}
                  onChange={(e) => setExplode(Number(e.target.value))}
                  className="w-28 accent-[#C6A56B] cursor-pointer"
                />
              </div>

              {/* Finish Swatches */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium whitespace-nowrap">رنگ جعبه:</span>
                <div className="flex items-center gap-1.5">
                  {(Object.keys(PACKAGE_FINISHES) as PackageFinishKey[]).map((key) => {
                    const item = PACKAGE_FINISHES[key];
                    const active = finish === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-label={`انتخاب رنگ ${item.label}`}
                        title={item.label}
                        onClick={() => setFinish(key)}
                        style={{ backgroundColor: item.swatchCss }}
                        className={`h-6 w-6 rounded-md border transition-transform ${
                          active
                            ? 'scale-110 border-[#C6A56B] ring-2 ring-[#C6A56B]'
                            : 'border-[#292929]/25 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-1">
                {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyCameraPreset(key)}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      cameraPreset === key
                        ? 'bg-[#C6A56B] text-[#1E1C19]'
                        : 'bg-[#EAE7E0] text-[#292929]/80 hover:bg-[#ded9ce]'
                    }`}
                  >
                    {key === 'hero' ? <RotateCcw className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    <span>{CAMERA_PRESETS[key].label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
