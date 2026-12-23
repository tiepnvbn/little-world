"use client";

import { useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import * as THREE from "three";

/**
 * Shared 3D viewer for the "tap a thing, hear its English name" lessons.
 * It renders a model (a child's body, a room...), lets the child turn it by
 * swiping or with the arrow buttons, and reports which part was tapped. The
 * chosen part glows, a pulsing dot marks it and a bubble shows the word.
 */

/** What a lesson scene provides. Every tappable mesh (or one of its parents) carries `userData.part`. */
export interface TapModel {
  root: THREE.Object3D;
  /** Meshes the raycaster checks. */
  targets: THREE.Object3D[];
  /** Where to put the marker for each part (model space), and optionally which way to turn to show it. */
  anchors: Record<string, { point: THREE.Vector3; yaw?: number }>;
  /** Part id for a raycast hit. */
  partOf(hit: THREE.Intersection): string | null;
  /** Meshes that light up when a part is chosen. */
  meshesOf(part: string): THREE.Mesh[];
  /** Called every frame (seconds since the last frame), for scenes that move. */
  update?(dt: number): void;
  /**
   * Lets the scene drive the camera (e.g. follow a character); return false to
   * use the normal framing. Model points must go through `root.localToWorld`.
   */
  camera?(cam: THREE.PerspectiveCamera): boolean;
  /** Swipes on a fixed view (pixels moved), e.g. to look around. */
  onDrag?(dx: number, dy: number): void;
  dispose(): void;
}

export interface TapView {
  /** Size of the box (width, height) that must stay in view, in model units. */
  fit: [number, number];
  /** Point the camera looks at. */
  center: [number, number, number];
  /** How far above the horizon the camera sits, radians. */
  elevation: number;
  /** Turn limits (radians); omit for a full 360° turn. */
  yawRange?: [number, number];
  /** Starting turn, radians. */
  startYaw?: number;
  /** How far one press of an arrow button turns, radians. */
  step: number;
  /** The camera never turns (no swipe, no arrow buttons). */
  fixed?: boolean;
  /** Warmer light with more shape to it, for sculpted figures. */
  softLight?: boolean;
  /** Show the pulsing dot and glow on the tapped part (default true). */
  markTaps?: boolean;
}

export interface TapSceneHandle {
  /** Mark a part; with `turn` the model rotates to show it. */
  show(part: string, turn?: boolean): void;
  /** Turn the model by this much (radians), e.g. a full twirl. */
  turn(by: number): void;
}

/** Pixels a finger may move before a tap becomes a turn. */
const DRAG_SLOP = 10;
const FOV = 32;

/** Tags every mesh under `obj` as showing `part` (for grouped objects like a sofa). */
export function tagPart(obj: THREE.Object3D, part: string) {
  obj.traverse((o) => {
    o.userData.part = part;
  });
  return obj;
}

/** Default `partOf` / `meshesOf` for models whose meshes are tagged with `tagPart`. */
export function taggedModel(
  root: THREE.Object3D,
  anchors: TapModel["anchors"],
  extraDispose: () => void = () => {},
): TapModel {
  const targets: THREE.Mesh[] = [];
  const byPart = new Map<string, THREE.Mesh[]>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.userData.part) return;
    targets.push(o);
    byPart.set(o.userData.part, [...(byPart.get(o.userData.part) ?? []), o]);
  });
  return {
    root,
    targets,
    anchors,
    partOf: (hit) => (hit.object.userData.part as string | undefined) ?? null,
    meshesOf: (part) => byPart.get(part) ?? [],
    dispose() {
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      extraDispose();
    },
  };
}

/**
 * The thing a tap means. Small things carry an invisible, bigger box
 * (`userData.hitbox`, see shapes.ts). A tap on a thing picks it, unless the
 * tap is also in the box of a much smaller thing in front (a cup on the
 * table, a toothbrush on the sink): then the small thing wins. Of several
 * such boxes, the one whose centre is nearest the finger wins.
 */
export function pickHit(hits: THREE.Intersection[], ray: THREE.Ray): THREE.Intersection | undefined {
  const real = hits.find((h) => !h.object.userData.hitbox);
  const realSize = (real?.object.userData.size as number | undefined) ?? Infinity;
  const boxes = hits.filter(
    (h) =>
      h.object.userData.hitbox &&
      (!real || (h.distance < real.distance && h.object.userData.part !== real.object.userData.part && h.object.userData.size * 4 < realSize)),
  );
  if (!boxes.length) return real ?? hits[0];
  const centre = new THREE.Vector3();
  const off = (h: THREE.Intersection) => ray.distanceToPoint(h.object.getWorldPosition(centre));
  return boxes.reduce((x, y) => (off(y) < off(x) ? y : x));
}

export function TapScene({
  build,
  view,
  word,
  paused,
  reducedMotion,
  labels,
  onPart,
  ref,
  children,
}: {
  /** Builds the model; called again when this function changes (e.g. another room). */
  build: () => TapModel;
  view: TapView;
  /** Word shown in the bubble next to the marked part. */
  word: string | null;
  paused: boolean;
  reducedMotion: boolean;
  labels: { turnLeft: string; turnRight: string };
  /** A part was tapped; `point` is where, in model space. */
  onPart(part: string, point: THREE.Vector3): void;
  ref?: Ref<TapSceneHandle>;
  /** Overlays drawn on top of the scene (dialogue, coins...). */
  children?: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ show(part: string, point?: THREE.Vector3, turn?: boolean): void; turn(by: number): void } | null>(null);
  const pausedRef = useRef(paused);
  const onPartRef = useRef(onPart);
  useEffect(() => {
    pausedRef.current = paused;
    onPartRef.current = onPart;
  });

  useImperativeHandle(ref, () => ({ show: (part, turn) => api.current?.show(part, undefined, turn), turn: (by) => api.current?.turn(by) }), []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the word list still works.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const el = renderer.domElement;
    el.style.touchAction = "none";
    el.style.display = "block";
    box.appendChild(el);

    const scene = new THREE.Scene();
    const soft = view.softLight;
    scene.add(soft ? new THREE.HemisphereLight(0xfffaf4, 0xffe6d6, 2.5) : new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.2));
    const sun = soft ? new THREE.DirectionalLight(0xfff4e8, 1.25) : new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(soft ? -2.5 : 2, 4, 5);
    scene.add(sun);
    const back = new THREE.DirectionalLight(0xffffff, soft ? 0.8 : 0.6);
    back.position.set(soft ? 3 : -3, soft ? 3 : 2, -4);
    scene.add(back);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    const model = build();
    // The pivot turns the model; the stage carries the small idle bob.
    const pivot = new THREE.Group();
    const stage = new THREE.Group();
    stage.add(model.root);
    pivot.add(stage);
    scene.add(pivot);

    const markerGeo = new THREE.SphereGeometry(0.13, 20, 14);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55, depthTest: false });
    const marker = new THREE.Mesh(markerGeo, markerMat);
    marker.renderOrder = 10;
    marker.visible = false;
    model.root.add(marker);

    const [minYaw, maxYaw] = view.yawRange ?? [-Infinity, Infinity];
    const clampYaw = (y: number) => THREE.MathUtils.clamp(y, minYaw, maxYaw);
    let yaw = view.startYaw ?? 0;
    let pitch = 0;
    let targetYaw: number | null = null;
    let spin = 0;
    let glow: { meshes: THREE.Mesh[]; until: number } | null = null;
    const center = new THREE.Vector3(...view.center);

    const fit = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.fov = FOV;
      const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const dist = Math.max(view.fit[1] / 2 / tan, view.fit[0] / 2 / (tan * camera.aspect)) + 1;
      camera.position.set(0, center.y + Math.sin(view.elevation) * dist, center.z + Math.cos(view.elevation) * dist);
      camera.lookAt(center);
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);

    const setGlow = (meshes: THREE.Mesh[], on: boolean) => {
      for (const m of meshes) {
        const mm = m.material as THREE.MeshLambertMaterial;
        if (!mm.emissive) continue;
        mm.emissive.setHex(on ? 0xffc83d : 0x000000);
        mm.emissiveIntensity = on ? 0.45 : 0;
      }
    };

    const nearestYaw = (want: number) => {
      if (view.yawRange) return clampYaw(want);
      const full = Math.PI * 2;
      return yaw + ((((want - yaw) % full) + full * 1.5) % full) - full / 2;
    };

    api.current = {
      show(part, point, turn) {
        const anchor = model.anchors[part];
        marker.position.copy(point ?? anchor?.point ?? new THREE.Vector3());
        marker.visible = true;
        if (glow) setGlow(glow.meshes, false);
        const meshes = model.meshesOf(part);
        setGlow(meshes, true);
        glow = { meshes, until: performance.now() + 1600 };
        if (turn && anchor?.yaw !== undefined) {
          spin = 0;
          targetYaw = nearestYaw(-anchor.yaw);
        }
      },
      turn(by) {
        spin = 0;
        targetYaw = clampYaw((targetYaw ?? yaw) + by);
      },
    };

    // ---- Pointer: swipe to turn, tap to pick a part --------------------------
    const raycaster = new THREE.Raycaster();
    let drag: { id: number; x: number; y: number; lastX: number; lastY: number; moved: boolean } | null = null;

    const onDown = (e: PointerEvent) => {
      if (drag) return;
      el.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
      spin = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > DRAG_SLOP) drag.moved = true;
      if (drag.moved && view.fixed) model.onDrag?.(e.clientX - drag.lastX, e.clientY - drag.lastY);
      if (drag.moved && !view.fixed) {
        const k = 7 / Math.max(300, box.clientWidth);
        const dx = (e.clientX - drag.lastX) * k;
        yaw = clampYaw(yaw + dx);
        spin = dx;
        targetYaw = null;
        pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.lastY) * k * 0.5, -0.3, 0.3);
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasTap = !drag.moved;
      drag = null;
      if (reducedMotion) spin = 0;
      if (!wasTap || e.type === "pointercancel" || pausedRef.current) return;
      const rect = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = pickHit(raycaster.intersectObjects(model.targets, false), raycaster.ray);
      if (!hit) return;
      const part = model.partOf(hit);
      if (!part) return;
      const point = model.root.worldToLocal(hit.point.clone());
      if (view.markTaps !== false) api.current?.show(part, point);
      onPartRef.current(part, point);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    // ---- Render loop -----------------------------------------------------------
    const screen = new THREE.Vector3();
    let raf = 0;
    let last = performance.now();
    let customCamera = false;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (pausedRef.current) return;
      model.update?.(dt);
      const custom = model.camera?.(camera) ?? false;
      if (!custom && customCamera) fit();
      customCamera = custom;
      if (targetYaw !== null) {
        const d = targetYaw - yaw;
        yaw += reducedMotion ? d : d * 0.12;
        if (Math.abs(d) < 0.002) {
          yaw = targetYaw;
          targetYaw = null;
        }
      } else if (!drag && Math.abs(spin) > 0.0005) {
        yaw = clampYaw(yaw + spin);
        spin *= 0.93;
      }
      pivot.rotation.set(pitch, yaw, 0);
      stage.position.y = reducedMotion ? 0 : Math.sin(now / 700) * 0.025;
      if (marker.visible) marker.scale.setScalar(reducedMotion ? 1 : 1 + Math.sin(now / 160) * 0.18);
      if (glow && now > glow.until) {
        setGlow(glow.meshes, false);
        glow = null;
      }
      renderer.render(scene, camera);

      // Keep the word bubble next to the marked part, inside the view.
      const bubble = bubbleRef.current;
      if (bubble) {
        if (marker.visible) {
          marker.getWorldPosition(screen).project(camera);
          const x = THREE.MathUtils.clamp(((screen.x + 1) / 2) * box.clientWidth, 60, box.clientWidth - 60);
          const y = Math.max(64, ((1 - screen.y) / 2) * box.clientHeight);
          bubble.style.transform = `translate(${x}px, ${y}px)`;
          bubble.style.opacity = "1";
        } else {
          bubble.style.opacity = "0";
        }
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      api.current = null;
      model.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      renderer.dispose();
      el.remove();
    };
  }, [build, view, reducedMotion]);

  const turnBtn = "kid-btn grid size-14 place-items-center rounded-full bg-white text-3xl text-slate-600 shadow-md sm:size-16";

  return (
    <div className="relative min-h-0 w-full max-w-4xl flex-1 overflow-hidden short:self-stretch rounded-3xl bg-gradient-to-b from-sky-100 to-orange-50 shadow-inner">
      <div ref={boxRef} className="absolute inset-0" />
      <div ref={bubbleRef} className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity" aria-hidden>
        {word && (
          <span className="block -translate-x-1/2 -translate-y-[calc(100%+18px)] rounded-2xl bg-white px-3 py-1 text-xl font-extrabold whitespace-nowrap text-slate-700 shadow-lg sm:text-2xl">
            {word}
          </span>
        )}
      </div>
      {!view.fixed && (
        <>
          <button type="button" aria-label={labels.turnLeft} onClick={() => api.current?.turn(-view.step)} className={`${turnBtn} absolute bottom-3 left-3`}>
            ⟲
          </button>
          <button type="button" aria-label={labels.turnRight} onClick={() => api.current?.turn(view.step)} className={`${turnBtn} absolute right-3 bottom-3`}>
            ⟳
          </button>
        </>
      )}
      {children}
    </div>
  );
}
