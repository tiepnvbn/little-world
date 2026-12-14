"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { BODY_PARTS, heardFrom, wordById, type VocabWord } from "../words";
import { WordCard, WordChips } from "../WordPanel";
import { buildBody } from "./bodyModel";

const TOPIC = BODY_PARTS;
/** Pixels a finger may move before a tap becomes a turn. */
const DRAG_SLOP = 10;
const FOV = 32;

/**
 * "My Body": a cartoon child the kid can spin all the way round (swipe or the
 * arrow buttons) and tap anywhere to hear the English name of that part
 * ("Nose!" then "cái mũi"). The word list below works the other way round:
 * tap a word and the figure turns to show it. Done once every part was heard.
 */
export default function BodyParts({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const [heard, setHeard] = useState<string[]>(() => heardFrom(savedState, TOPIC));
  const [current, setCurrent] = useState<VocabWord | null>(null);
  const [finished, setFinished] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  /** Imperative handle into the three.js scene. */
  const sceneRef = useRef<{ show(part: string, point?: THREE.Vector3, turn?: boolean): void; turn(by: number): void } | null>(null);
  const pausedRef = useRef(paused);
  const onPartRef = useRef<(part: string) => void>(() => {});

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => void speakParts(t.bodyIntro), 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const learn = (part: string) => {
    const w = wordById(TOPIC, part);
    if (!w || finished) return;
    playSfx("pop");
    setCurrent(w);
    const next = heard.includes(w.id) ? heard : [...heard, w.id];
    setHeard(next);
    api.correct({ word: w.id });
    if (next.length === TOPIC.words.length && !finished) {
      setFinished(true);
      api.clearState();
      void speakParts(t.vocabTap(w)).then(() => {
        timers.schedule(() => {
          void speakParts(t.bodyDone).then(() => api.complete({ stars: 3 }));
        }, 300);
      });
    } else {
      api.saveState({ heard: next });
      void speakParts(t.vocabTap(w));
    }
  };
  useEffect(() => {
    pausedRef.current = paused;
    onPartRef.current = (part) => {
      if (!pausedRef.current) learn(part);
    };
  });

  // ---- three.js scene (created once) --------------------------------------
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the word list below still works.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.display = "block";
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(2, 4, 5);
    scene.add(sun);
    const back = new THREE.DirectionalLight(0xffffff, 0.6);
    back.position.set(-3, 2, -4);
    scene.add(back);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    const body = buildBody();
    // Yaw spins the figure around; a little pitch lets the child peek at the feet or hair.
    const pivot = new THREE.Group();
    pivot.add(body.root);
    scene.add(pivot);

    // Pulsing ring that marks the chosen part.
    const markerGeo = new THREE.SphereGeometry(0.13, 20, 14);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55, depthTest: false });
    const marker = new THREE.Mesh(markerGeo, markerMat);
    marker.renderOrder = 10;
    marker.visible = false;
    body.root.add(marker);

    let yaw = 0;
    let pitch = 0;
    let targetYaw: number | null = null;
    let spin = 0; // inertia, radians per frame
    let glow: { meshes: THREE.Mesh[]; until: number } | null = null;
    const center = new THREE.Vector3(0, 0.45, 0);

    const fit = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      // Fit a 5 × 2.8 box (the figure plus a margin) in the view.
      const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const dist = Math.max(5 / 2 / tan, 2.8 / 2 / (tan * camera.aspect)) + 1;
      camera.position.set(0, center.y + 0.3, dist);
      camera.lookAt(center);
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);

    const setGlow = (meshes: THREE.Mesh[], on: boolean) => {
      for (const m of meshes) {
        const mm = m.material as THREE.MeshLambertMaterial;
        mm.emissive.setHex(on ? 0xffc83d : 0x000000);
        mm.emissiveIntensity = on ? 0.45 : 0;
      }
    };

    const nearestYaw = (want: number) => {
      const full = Math.PI * 2;
      return yaw + ((((want - yaw) % full) + full * 1.5) % full) - full / 2;
    };

    sceneRef.current = {
      show(part, point, turn) {
        const anchor = body.anchors[part];
        marker.position.copy(point ?? anchor?.point ?? new THREE.Vector3());
        marker.visible = true;
        if (glow) setGlow(glow.meshes, false);
        const meshes = body.meshesOf(part);
        setGlow(meshes, true);
        glow = { meshes, until: performance.now() + 1600 };
        if (turn && anchor) {
          spin = 0;
          targetYaw = nearestYaw(-anchor.yaw);
        }
      },
      turn(by) {
        spin = 0;
        targetYaw = (targetYaw ?? yaw) + by;
      },
    };

    // ---- Pointer: swipe to turn, tap to pick a part ------------------------
    const raycaster = new THREE.Raycaster();
    let drag: { id: number; x: number; y: number; lastX: number; lastY: number; moved: boolean } | null = null;
    const el = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      if (drag) return;
      el.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
      spin = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > DRAG_SLOP) drag.moved = true;
      if (drag.moved) {
        const k = 7 / Math.max(300, box.clientWidth);
        const dx = (e.clientX - drag.lastX) * k;
        yaw += dx;
        spin = dx;
        targetYaw = null;
        pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.lastY) * k * 0.5, -0.35, 0.35);
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasTap = !drag.moved;
      drag = null;
      if (reducedMotion) spin = 0;
      if (!wasTap || e.type === "pointercancel") return;
      const rect = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(body.targets, false)[0];
      if (!hit) return;
      const part = body.partOf(hit);
      if (!part) return;
      sceneRef.current?.show(part, body.root.worldToLocal(hit.point.clone()));
      onPartRef.current(part);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    // ---- Render loop ---------------------------------------------------------
    const screen = new THREE.Vector3();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (pausedRef.current) return;
      if (targetYaw !== null) {
        const d = targetYaw - yaw;
        yaw += reducedMotion ? d : d * 0.12;
        if (Math.abs(d) < 0.002) {
          yaw = targetYaw;
          targetYaw = null;
        }
      } else if (!drag && Math.abs(spin) > 0.0005) {
        yaw += spin;
        spin *= 0.93;
      }
      pivot.rotation.set(pitch, yaw, 0);
      // A gentle "breathing" bob so the figure feels alive.
      body.root.position.y = reducedMotion ? 0 : Math.sin(now / 700) * 0.025;

      if (marker.visible) {
        const s = reducedMotion ? 1 : 1 + Math.sin(now / 160) * 0.18;
        marker.scale.setScalar(s);
      }
      if (glow && now > glow.until) {
        setGlow(glow.meshes, false);
        glow = null;
      }
      renderer.render(scene, camera);

      // Keep the word bubble next to the marked part.
      const bubble = bubbleRef.current;
      if (bubble) {
        if (marker.visible) {
          marker.getWorldPosition(screen).project(camera);
          const x = ((screen.x + 1) / 2) * box.clientWidth;
          // Keep the bubble inside the view when the part is near the top edge.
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
      sceneRef.current = null;
      body.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      renderer.dispose();
      el.remove();
    };
  }, [reducedMotion]);

  const pickWord = (w: VocabWord) => {
    if (paused) return;
    sceneRef.current?.show(w.id, undefined, true);
    learn(w.id);
  };

  const turnBtn = "kid-btn grid size-14 place-items-center rounded-full bg-white text-3xl text-slate-600 shadow-md sm:size-16";

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      <WordCard word={current} hint={ui.bodyHint} count={heard.length} total={TOPIC.words.length} showMeaning={mode !== "en"} />
      <div className="relative min-h-0 w-full max-w-4xl flex-1 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-100 to-orange-50 shadow-inner short:self-stretch">
        <div ref={boxRef} className="absolute inset-0" />
        <div
          ref={bubbleRef}
          className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity"
          aria-hidden
        >
          {current && (
            <span className="block -translate-x-1/2 -translate-y-[calc(100%+18px)] rounded-2xl bg-white px-3 py-1 text-xl font-extrabold whitespace-nowrap text-slate-700 shadow-lg sm:text-2xl">
              {current.en}
            </span>
          )}
        </div>
        <button type="button" aria-label={ui.turnLeft} onClick={() => sceneRef.current?.turn(-Math.PI / 2)} className={`${turnBtn} absolute bottom-3 left-3`}>
          ⟲
        </button>
        <button type="button" aria-label={ui.turnRight} onClick={() => sceneRef.current?.turn(Math.PI / 2)} className={`${turnBtn} absolute right-3 bottom-3`}>
          ⟳
        </button>
      </div>
      <WordChips words={TOPIC.words} heard={heard} current={current?.id ?? null} showMeaning={mode !== "en"} onPick={pickWord} />
    </div>
  );
}
