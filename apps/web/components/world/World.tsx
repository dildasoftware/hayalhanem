'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import { useNow } from '../../hooks/useNow';
import { todayIstanbul } from '../../lib/date';
import { phaseOf } from '../../lib/moon';
import { isSimpleView } from '../../lib/simpleView';
import { hourAt, type Hour, type Season } from '../../lib/seasons';
import type { GardenTree, SkyLight, View, World as Engine } from './engine/createWorld';

export type { GardenTree, SkyLight };
export interface WorldHandle {
  setProgress(p: number): void;
  setPhase(p: number): void;
  release(x: number, y: number, tree?: string): Promise<void>;
}

interface Props {
  view: View;
  /** Verilmezse ziyaretçinin gerçek mevsimi */
  season?: Season;
  /** Verilmezse İstanbul saati */
  hour?: Hour;
  lights?: SkyLight[];
  onLight?: (id: string, x: number, y: number) => void;
  /** Bahçedeki hayal ağaçları */
  trees?: GardenTree[];
  /** "fidan" bakışının yaklaşacağı ağaç */
  focus?: string;
  onTree?: (id: string, x: number, y: number) => void;
  /** Göldeki Ramazan kandilleri: kaç tane, hilalin kaç yeri var */
  lanterns?: { count: number; total: number };
  /** 3B sahne yokken saatin görseli yerine gösterilecek resim */
  poster?: string;
  /** 3B sahne çalışınca true, yerine görsel gösterilince false */
  onLive?: (live: boolean) => void;
  className?: string;
  children?: ReactNode;
}

/**
 * Site boyunca tek dünya yaşar. Sayfa değişince aynı tuval yeni yerine taşınır ve kamera oraya
 * uçar; sahne baştan yüklenmez. Açılamadıysa diğer sayfalarda yeniden denenmez.
 */
let stage: Promise<{ canvas: HTMLCanvasElement; engine: Engine }> | null = null;
/** Dünya bir kez göründüyse sonraki sayfalar bekleme görselini hiç göstermez */
let warm = false;
/** Dünyayı isteyen yerler; en son açılan gösterir, kapanınca bir öncekine döner */
const holders: (() => void)[] = [];

function openStage(
  options: Parameters<typeof import('./engine/createWorld').createWorld>[1],
) {
  stage ??= (async () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full';
    // three ölçüyü yerleşimden okur; kurulurken de sayfada durmalı
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    // Dosyalar kodu beklemeden, onunla aynı anda iner
    for (const n of ['cimen', 'su', 'ay', 'igne', 'yaprak', 'kabuk', 'orman']) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = `/dunya/${n}.webp`;
    }
    for (const n of ['ladin', 'mese'])
      void fetch(`/dunya/${n}.bin`).catch(() => undefined);
    const { createWorld } = await import('./engine/createWorld');
    const engine = await createWorld(canvas, options);
    canvas.addEventListener('webglcontextlost', () => {
      // Zayıf cihazda sahneyi biz kapattık; yeniden denenmesin
      if (!engine.onWeak) return;
      engine.stop();
      stage = null;
      warm = false;
      canvas.dispatchEvent(new Event('sahne-kapandi'));
    });
    engine.onWeak = () => {
      engine.onWeak = null;
      stage = Promise.reject(new Error('Cihaz sahneyi taşıyamıyor'));
      stage.catch(() => undefined);
      warm = false;
      canvas.dispatchEvent(new Event('sahne-kapandi'));
      engine.dispose();
    };
    return { canvas, engine };
  })();
  return stage;
}

/**
 * Gerçek zamanlı 3B dünya: göl, ev, orman ve ziyaretçinin gerçek mevsimi, saati ve ayı.
 * Yüklenene kadar ve ekran kartı olmayan cihazlarda aynı sahnenin görseli durur.
 */
const World = forwardRef<WorldHandle, Props>(function World(
  {
    view,
    season,
    hour,
    lights,
    onLight,
    trees,
    focus,
    onTree,
    lanterns,
    onLive,
    poster,
    className = '',
    children,
  },
  ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const progress = useRef(0);
  const reduced = useReducedMotion();
  const now = useNow();
  const [live, setLive] = useState(false);
  // Dünya hazırsa bekleme görseli gösterilmez; ilk belirişte geçiş bitene kadar durur
  const [cold, setCold] = useState(() => !warm);
  useEffect(() => {
    if (!live || !cold) return;
    const t = setTimeout(() => setCold(false), 1200);
    return () => clearTimeout(t);
  }, [live, cold]);
  const [stuck, setStuck] = useState(false);

  const showSeason = season ?? now?.season;
  const showHour = hour ?? (now ? hourAt(now.hour) : undefined);
  const latest = {
    season: showSeason,
    hour: showHour,
    lights,
    onLight,
    trees,
    focus,
    onTree,
    lanterns,
    onLive,
  };
  // Sayfadaki örtüler sahnenin ışığına uyar (globals.css)
  useEffect(() => {
    if (showHour) document.documentElement.dataset.saat = showHour;
  }, [showHour]);
  const state = useRef(latest);
  state.current = latest;
  const ready = !!now;

  useEffect(() => {
    const el = box.current;
    const slot = holder.current;
    if (!ready || !el || !slot) return;
    if (isSimpleView()) {
      setStuck(true);
      state.current.onLive?.(false);
      return;
    }
    let gone = false;
    let visible = false;
    let mine: { canvas: HTMLCanvasElement; engine: Engine } | null = null;
    let waiting = false;

    const play = () => {
      if (!mine || engine.current !== mine.engine) return;
      if (reduced) mine.engine.still();
      else if (visible) mine.engine.start();
      else mine.engine.stop();
    };
    const lost = () => {
      setStuck(true);
      engine.current = null;
      setLive(false);
      state.current.onLive?.(false);
    };

    /** Tuvali bu sayfaya alır, kamerayı buranın bakışına uçurur */
    const take = () => {
      if (gone || !mine) return;
      const { canvas, engine: world } = mine;
      const first = !canvas.isConnected && !canvas.dataset.acildi;
      canvas.dataset.acildi = '1';
      slot.append(canvas);
      engine.current = world;
      world.onLight = (id, x, y) => state.current.onLight?.(id, x, y);
      world.onTree = (id, x, y) => state.current.onTree?.(id, x, y);
      if (state.current.trees) world.setGarden(state.current.trees, state.current.focus);
      const lit = state.current.lanterns;
      if (lit) world.setLanterns(lit.count, lit.total);
      world.resize();
      const instant = first || !!reduced;
      world.setView(view, instant ? 0 : undefined);
      world.set(
        {
          season: state.current.season!,
          hour: state.current.hour!,
          phase: phaseOf(todayIstanbul()),
        },
        instant ? 0 : 2.4,
      );
      world.setProgress(progress.current);
      if (first) world.still();
      world.setLights(state.current.lights ?? []);
      play();
      warm = true;
      setLive(true);
      state.current.onLive?.(true);
    };
    const drop = () => {
      engine.current = null;
      setLive(false);
    };

    const open = async () => {
      waiting = true;
      holders.push(enter);
      try {
        mine = await openStage({
          view,
          season: state.current.season!,
          hour: state.current.hour!,
          phase: phaseOf(todayIstanbul()),
        });
        if (gone) return;
        mine.canvas.addEventListener('sahne-kapandi', lost);
        if (holders.at(-1) === enter) take();
      } catch {
        // WebGL yok ya da dosyalar gelmedi: görsel yerinde kalır
        if (gone) return;
        setStuck(true);
        state.current.onLive?.(false);
      }
    };
    const enter = () => take();

    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !waiting) void open();
      play();
    });
    seen.observe(el);
    // Sayfalar arası geçişte gözlemciyi beklemeden, aynı karede devral
    const r = el.getBoundingClientRect();
    if (warm && r.width > 0 && r.top < innerHeight && r.bottom > 0) {
      visible = true;
      void open();
    }
    const sized = new ResizeObserver(() => {
      if (engine.current !== mine?.engine) return;
      engine.current?.resize();
      if (reduced) engine.current?.still();
    });
    sized.observe(slot);
    const touch = (e: PointerEvent) => {
      const r = slot.getBoundingClientRect();
      const y = (e.clientY - r.y) / r.height;
      if (y > 0 && y < 1) engine.current?.ripple((e.clientX - r.x) / r.width, y);
    };
    let last = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      engine.current?.pointer(
        (e.clientX / innerWidth) * 2 - 1,
        (e.clientY / innerHeight) * 2 - 1,
      );
      // İmleç suyun üstünde gezerken arkasında halkalar bırakır
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 90) return;
      last = { x: e.clientX, y: e.clientY };
      touch(e);
    };
    if (!reduced) {
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', touch, { passive: true });
    }

    return () => {
      gone = true;
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', touch);
      mine?.canvas.removeEventListener('sahne-kapandi', lost);
      const i = holders.indexOf(enter);
      const top = i >= 0 && i === holders.length - 1;
      if (i >= 0) holders.splice(i, 1);
      if (top && mine && engine.current) {
        mine.engine.stop();
        mine.engine.setLights([]);
        mine.engine.setLanterns(0, 0);
        mine.engine.onLight = mine.engine.onTree = null;
      }
      drop();
      if (top) holders.at(-1)?.();
    };
  }, [ready, view, reduced]);

  useEffect(() => {
    if (!showSeason || !showHour) return;
    engine.current?.set({ season: showSeason, hour: showHour }, reduced ? 0 : 2.4);
    if (reduced) engine.current?.still();
  }, [showSeason, showHour, reduced]);

  useEffect(() => {
    engine.current?.setLights(lights ?? []);
    if (reduced) engine.current?.still();
  }, [lights, reduced]);

  useEffect(() => {
    if (!trees) return;
    engine.current?.setGarden(trees, focus);
    if (reduced) engine.current?.still();
  }, [trees, focus, reduced]);

  const lit = lanterns?.count;
  const total = lanterns?.total;
  // Hazır gelen kandiller yerinde durur, yalnızca sonradan bırakılan süzülür
  const placed = useRef(false);
  useEffect(() => {
    if (lit === undefined || total === undefined) return;
    engine.current?.setLanterns(lit, total, placed.current && !reduced);
    placed.current = true;
    if (reduced) engine.current?.still();
  }, [lit, total, reduced]);

  useImperativeHandle(
    ref,
    () => ({
      setProgress(p) {
        progress.current = p;
        engine.current?.setProgress(p);
      },
      setPhase(p) {
        engine.current?.setPhase(p);
      },
      release(x, y, tree) {
        return engine.current && !reduced
          ? engine.current.release(x, y, tree)
          : Promise.resolve();
      },
    }),
    [reduced],
  );

  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden bg-gece ${className}`}>
      {showHour && (cold || stuck) && (
        <picture aria-hidden="true">
          <source
            media="(max-aspect-ratio: 19/20)"
            srcSet={poster ?? `/dunya/${showHour}-dik.webp`}
          />
          <img
            src={poster ?? `/dunya/${showHour}.webp`}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${poster ? 'object-[72%_50%]' : ''}`}
          />
        </picture>
      )}
      <div
        ref={holder}
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity ${cold ? 'duration-1000' : 'duration-0'} ${live ? '' : 'opacity-0'}`}
      />
      {children}
    </div>
  );
});
export default World;
