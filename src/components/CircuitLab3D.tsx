import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Zap,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  Info,
} from "lucide-react";
import {
  ELECTRONIC_COMPONENTS,
  type ComponentId,
} from "../data/electronicsData";
import { buildCircuitLabScene, type CircuitLabAssets } from "../lib/circuitSceneBuilder";
import { ElectronicSymbolSvg } from "./ElectronicSymbolSvg";
import { audioSynth } from "../lib/audioSynth";

interface CircuitLab3DProps {
  initialFocusId?: ComponentId | null;
  onBackToMenu: () => void;
  onContinueToSlides: () => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 6.6, 9.2);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.25, 0.1);

// Module-scope reusable scratch math objects (zero GC in render loop)
const _scratchTarget = new THREE.Vector3();
const _scratchPos = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

export function CircuitLab3D({
  initialFocusId = null,
  onBackToMenu,
  onContinueToSlides,
}: CircuitLab3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<ComponentId | null>(initialFocusId);
  const [autoRotate, setAutoRotate] = useState(false);
  const [circuitEnergized, setCircuitEnergized] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs synced to animation loop without tearing down WebGL
  const selectedIdRef = useRef<ComponentId | null>(initialFocusId);
  const autoRotateRef = useRef(false);
  const energizedRef = useRef(true);
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const zoomDeltaRef = useRef<number>(0);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const assetsRef = useRef<CircuitLabAssets | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
    if (selectedId && assetsRef.current) {
      const comp = assetsRef.current.components[selectedId];
      cameraGoalRef.current = {
        pos: comp.focusPosition.clone().add(comp.cameraOffset),
        target: comp.focusPosition.clone(),
      };
    }
  }, [selectedId]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    energizedRef.current = circuitEnergized;
  }, [circuitEnergized]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL probe via WEBGL_debug_renderer_info
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement("canvas");
        const gl = probeCanvas.getContext("webgl2");
        if (!gl) return true;
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("Peranti ini tidak menyokong paparan WebGL 3D.");
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x090d16;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.032);

    const camera = new THREE.PerspectiveCamera(
      44,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      80
    );
    camera.position.copy(DEFAULT_CAM_POS);
    cameraRef.current = camera;

    // Studio IBL reflections on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Three-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(7, 11, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
    rimLight.position.set(-8, 5, -7);
    scene.add(rimLight);

    const assets = buildCircuitLabScene(renderer, isSoftwareGl);
    assetsRef.current = assets;
    scene.add(assets.boardGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 17.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotateSpeed = 0.9;
    controls.autoRotate = autoRotateRef.current;
    controls.update();
    controlsRef.current = controls;

    // Cancel automated camera glide when user interacts manually
    const onControlStart = () => {
      cameraGoalRef.current = null;
    };
    controls.addEventListener("start", onControlStart);

    // If initial focus component was passed (e.g. from search), smoothly focus it
    if (initialFocusId && assets.components[initialFocusId]) {
      const comp = assets.components[initialFocusId];
      cameraGoalRef.current = {
        pos: comp.focusPosition.clone().add(comp.cameraOffset),
        target: comp.focusPosition.clone(),
      };
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster on Layer 1 hitboxes
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveCheck = 0;

    const getHitComponent = (clientX: number, clientY: number): ComponentId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(assets.hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.componentId as ComponentId) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return; // Dragged camera, not a click
      const hitId = getHitComponent(e.clientX, e.clientY);
      if (hitId) {
        audioSynth.playClick();
        setSelectedId(hitId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 50) return;
      lastMoveCheck = now;
      const hitId = getHitComponent(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hitId ? "pointer" : "grab";
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError("Konteks WebGL terhenti seketika. Sila muat semula paparan.");
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation loop with delta clamping & software WebGL fence pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Smooth camera preset glide
      if (cameraGoalRef.current) {
        const alpha = isSoftwareGl ? 0.35 : 1 - Math.exp(-6.5 * dt);
        camera.position.lerp(cameraGoalRef.current.pos, alpha);
        controls.target.lerp(cameraGoalRef.current.target, alpha);
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.03
        ) {
          cameraGoalRef.current = null;
        }
      }

      // Smooth zoom buttons impulse
      if (Math.abs(zoomDeltaRef.current) > 0.001) {
        _scratchPos.copy(camera.position).sub(controls.target);
        const currentDist = _scratchPos.length();
        const nextDist = THREE.MathUtils.clamp(
          currentDist + zoomDeltaRef.current * dt * 8,
          controls.minDistance,
          controls.maxDistance
        );
        _scratchPos.normalize().multiplyScalar(nextDist);
        camera.position.copy(controls.target).add(_scratchPos);
        zoomDeltaRef.current *= Math.exp(-10 * dt);
      }

      // Animate circuit components based on energized state
      const energized = energizedRef.current;
      const leverTarget = energized ? 0.32 : -0.35;
      const suisComp = assets.components.suis;
      if (suisComp.switchLever) {
        suisComp.switchLever.rotation.z = THREE.MathUtils.damp(
          suisComp.switchLever.rotation.z,
          leverTarget,
          9,
          dt
        );
      }

      const ledMat = assets.components.diod.ledDomeMat;
      if (ledMat) {
        const targetGlow = energized ? 1.55 + Math.sin(elapsed * 4) * 0.25 : 0.12;
        ledMat.emissiveIntensity = THREE.MathUtils.damp(
          ledMat.emissiveIntensity,
          targetGlow,
          8,
          dt
        );
      }

      // Electron flow pulses along PCB curve
      assets.electronPulses.forEach((p) => {
        p.mesh.visible = energized;
        if (energized) {
          const t = (p.offset + elapsed * 0.14) % 1;
          p.curve.getPointAt(t, _scratchTarget);
          p.mesh.position.copy(_scratchTarget);
        }
      });

      // Acoustic pulse ring above buzzer
      const buzzRing = assets.components.pembaz.buzzerPulseRing;
      if (buzzRing) {
        const ringMat = buzzRing.material as THREE.MeshBasicMaterial;
        if (energized) {
          const wave = (elapsed * 1.4) % 1;
          const s = 1 + wave * 1.8;
          buzzRing.scale.set(s, s, 1);
          ringMat.opacity = (1 - wave) * 0.55;
        } else {
          ringMat.opacity = 0;
        }
      }

      // Highlight ring emphasis for selected component
      const activeId = selectedIdRef.current;
      (Object.keys(assets.components) as ComponentId[]).forEach((cid) => {
        const comp = assets.components[cid];
        const isSel = cid === activeId;
        comp.highlightRings.forEach((r) => {
          const mat = r.material as THREE.MeshBasicMaterial;
          mat.opacity = THREE.MathUtils.damp(mat.opacity, isSel ? 0.92 : 0.22, 10, dt);
          const targetScale = isSel ? 1.08 : 1.0;
          r.scale.setScalar(THREE.MathUtils.damp(r.scale.x, targetScale, 10, dt));
        });
      });

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("resize", onResize);
      controls.removeEventListener("start", onControlStart);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      controls.dispose();
      assets.disposables.geometries.forEach((g) => g.dispose());
      assets.disposables.materials.forEach((m) => m.dispose());
      assets.disposables.textures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [initialFocusId]);

  const selectedInfo = selectedId
    ? ELECTRONIC_COMPONENTS.find((c) => c.id === selectedId) ?? null
    : null;

  const handleZoom = (delta: number) => {
    audioSynth.playClick();
    cameraGoalRef.current = null;
    zoomDeltaRef.current = delta;
  };

  const handleResetView = () => {
    audioSynth.playClick();
    setSelectedId(null);
    cameraGoalRef.current = {
      pos: DEFAULT_CAM_POS.clone(),
      target: DEFAULT_TARGET.clone(),
    };
  };

  const handleToggleEnergize = () => {
    const next = !circuitEnergized;
    setCircuitEnergized(next);
    audioSynth.playSwitchToggle(next);
    if (next) {
      setTimeout(() => audioSynth.playBuzzerBeep(), 140);
    }
  };

  const handleSelectComponent = (id: ComponentId) => {
    audioSynth.playClick();
    setSelectedId(id);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#090D16] select-none">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#090D16] p-6">
          <div className="max-w-md rounded-xl border border-slate-800 bg-[#101827] p-6 text-center space-y-4">
            <p className="text-base font-semibold text-slate-100">{webglError}</p>
            <button
              type="button"
              onClick={onContinueToSlides}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-semibold text-white cursor-pointer"
            >
              Teruskan ke Slaid Pengajaran
            </button>
          </div>
        </div>
      )}

      {/* Top minimal navigation & title bar (zero backdrop-blur over WebGL) */}
      <header className="absolute top-0 left-0 right-0 z-10 pointer-events-none px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl bg-[#0D1524]/95 border border-slate-800 px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onBackToMenu();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            KEMBALI KE MENU UTAMA
          </button>
          <span className="text-slate-700" aria-hidden="true">|</span>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold tracking-wide text-slate-100 whitespace-nowrap">
              TEROKA LITAR 3D
            </h1>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onContinueToSlides();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>TERUSKAN KE SLAID PENGAJARAN</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Selected Component Info Banner inside top-left below header, compact & non-occluding */}
      {selectedInfo && !dockCollapsed && (
        <aside className="absolute top-20 left-4 sm:left-6 z-10 w-[min(360px,calc(100vw-2rem))] rounded-xl bg-[#0D1524]/95 border border-slate-700/80 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono text-cyan-400">
                {selectedInfo.category} · {selectedInfo.unitOrCode}
              </div>
              <h2 className="text-lg font-bold text-white leading-tight">
                {selectedInfo.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded border border-slate-700 cursor-pointer"
            >
              Tutup
            </button>
          </div>

          <div className="rounded-lg bg-[#090D16] border border-slate-800 p-2 flex items-center justify-center">
            <ElectronicSymbolSvg componentId={selectedInfo.id} className="w-44 h-20" />
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {selectedInfo.shortDesc}
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-300">Binaan 3D:</strong> {selectedInfo.modelPartsSummary}
          </p>
        </aside>
      )}

      {!selectedInfo && !dockCollapsed && (
        <div className="hidden md:flex absolute top-20 left-6 z-10 items-center gap-2 rounded-lg bg-[#0D1524]/92 border border-slate-800 px-3.5 py-2 text-xs text-slate-300 pointer-events-none">
          <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>Klik mana-mana komponen 3D atau seret untuk memutar sudut papan litar</span>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (solid/rgba surface, <=15% height) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(940px,95vw)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#0D1524]/95 border border-b-0 border-slate-700 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Papar Kawalan</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sembunyi Kawalan</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full rounded-xl bg-[#0D1524]/95 border border-slate-700/90 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            {/* 6 Component Quick Selectors */}
            <div className="flex flex-wrap items-center gap-1.5">
              {ELECTRONIC_COMPONENTS.map((comp) => {
                const active = selectedId === comp.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => handleSelectComponent(comp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "bg-cyan-600 text-white"
                        : "bg-[#152033] text-slate-300 hover:bg-slate-700 hover:text-white"
                    }`}
                  >
                    {comp.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>

            {/* Camera & Lab Actions */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleZoom(-2.4)}
                title="Zum Masuk"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#152033] hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Zum Masuk</span>
              </button>
              <button
                type="button"
                onClick={() => handleZoom(2.4)}
                title="Zum Keluar"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#152033] hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Zum Keluar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  setAutoRotate((r) => !r);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  autoRotate
                    ? "bg-cyan-600/30 border border-cyan-500 text-cyan-200"
                    : "bg-[#152033] hover:bg-slate-700 text-slate-200"
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Putar</span>
              </button>
              <button
                type="button"
                onClick={handleResetView}
                title="Set Semula Pandangan"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#152033] hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Set Semula</span>
              </button>
              <button
                type="button"
                onClick={handleToggleEnergize}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  circuitEnergized
                    ? "bg-amber-500/20 border border-amber-500/60 text-amber-200"
                    : "bg-[#152033] hover:bg-slate-700 text-slate-300"
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>{circuitEnergized ? "Litar Aktif" : "Hidupkan Litar"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
