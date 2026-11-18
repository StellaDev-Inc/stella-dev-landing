'use client';

import {useEffect, useRef} from 'react';

const tau = 2 * Math.PI;
const margin = .07;
const ribbonTop = .38;

function seededRandom(seed: number) {
  return () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
}

// Shared by the cached silver dust cloud and the moving grains in front of it.
function orbit(x: number) {
  return .59 - .11 * (x - .5) + .41 * (x - .62) ** 2;
}

function makeRibbon(width: number, height: number) {
  const image = document.createElement('canvas');
  const scale = Math.min(1, 1500 / width);
  image.width = Math.ceil(width * (1 + 2 * margin) * scale);
  image.height = Math.ceil(height * (1 - ribbonTop) * scale);
  const ctx = image.getContext('2d');
  if (!ctx) return image;

  const random = seededRandom(31197);
  const lattice = Float32Array.from({length:4096}, random);
  function noise(x: number, y: number) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = (iy & 63) * 64, b = ((iy + 1) & 63) * 64;
    const left = ix & 63, right = (ix + 1) & 63;
    return (lattice[a+left]*(1-u) + lattice[a+right]*u)*(1-v)
      + (lattice[b+left]*(1-u) + lattice[b+right]*u)*v;
  }

  const pixels = ctx.createImageData(image.width, image.height);
  for (let col = 0; col < image.width; col++) {
    const x = col / image.width * (1 + 2 * margin) - margin;
    const axis = orbit(x);
    const nucleus = Math.exp(-(((x - .72) / .075) ** 2));
    const widthFactor = .70 + .34 * Math.sin(5.4*x-.4)**2 + nucleus*.48;
    const tail = .003 + .011 * Math.sin(6.3*x+1.1)**2;
    for (let row = 0; row < image.height; row++) {
      const y = ribbonTop + row / image.height * (1-ribbonTop);
      const d = (y-axis) / widthFactor;
      if (Math.abs(d) > .14) continue;
      const cloud = noise(x*18,d*78) * .53 + noise(x*76,d*262)*.31 + noise(x*215,d*650)*.16;
      const waviness = (noise(x*32,d*53)-.5)*.005;
      const core = Math.exp(-Math.abs(d+waviness) / .0029);
      const veil = Math.exp(-Math.abs(d+tail) / .009);
      const mist = Math.exp(-Math.abs(d+.009) / .027);
      const dust = .60 + random()*.68;
      const light = ((96+65*nucleus)*core + 82*veil*cloud + 104*mist*cloud**2
        + 110*nucleus*Math.exp(-Math.abs(d)/.019)) * dust;
      const offset = (row*image.width+col)*4;
      pixels.data[offset] = 248;
      pixels.data[offset+1] = 247;
      pixels.data[offset+2] = 243;
      pixels.data[offset+3] = Math.min(252, light);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return image;
}

function makeGrains(count: number) {
  const random = seededRandom(11027);
  return Array.from({length: count}, (_, i) => {
    const dust = i % 4 !== 0;
    return {
      dust, x:random(), y:random(),
      offset:(random()-.5)*(random()-.5)*.28,
      phase:random()*tau, depth:.2+.8*random(), size:.45+1.15*random()**3,
    };
  });
}

export default function OrbitalSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const field = ref.current;
    const ctx = field?.getContext('2d');
    const hero = field?.closest<HTMLElement>('.opening');
    if (!field || !ctx || !hero) return;
    const element = field, context = ctx;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const grains = makeGrains(matchMedia('(max-width:700px)').matches ? 550 : 1400);
    const target = {x:.5, y:.6, strength:0};
    const pointer = {...target};
    let width=0, height=0, ratio=0, pageTop=0, frame=0, last=0, elapsed=0, visible=true;
    let texture: HTMLCanvasElement;

    function resize() {
      const rect=element.getBoundingClientRect();
      const density=Math.min(devicePixelRatio || 1,2);
      if (!rect.width || !rect.height) return;
      if (width!==rect.width || height!==rect.height || ratio!==density) {
        width=rect.width; height=rect.height; ratio=density;
        element.width=Math.round(width*density);
        element.height=Math.round(height*density);
        context.setTransform(density,0,0,density,0,0);
        texture=makeRibbon(width,height);
      }
      pageTop=rect.top+scrollY;
      schedule();
    }
    function draw(now: number) {
      frame=0;
      if (!visible || document.hidden || !texture) return;
      const still=reduced.matches;
      const dt=Math.min(50, now-(last || now));
      last=now;
      if (!still) elapsed+=dt/1000;
      const follow=1-Math.exp(-dt/78);
      pointer.x+=(target.x-pointer.x)*follow;
      pointer.y+=(target.y-pointer.y)*follow;
      pointer.strength=still ? 0 : pointer.strength+(target.strength-pointer.strength)*follow;
      const progress=still ? 0 : Math.max(0,Math.min(1,(scrollY-pageTop)/height));
      const drift=(pointer.x-.5)*pointer.strength*13;
      const lift=(pointer.y-.5)*pointer.strength*11 + progress*height*.14;
      const px=pointer.x*width, py=pointer.y*height;
      const reach=Math.min(150,Math.max(75,width*.14));

      context.clearRect(0,0,width,height);
      context.globalAlpha=1;
      context.drawImage(texture, -width*margin+drift, height*ribbonTop+lift, width*(1+2*margin),height*(1-ribbonTop));
      context.fillStyle='#fff';
      for (const star of grains) {
        let x, y;
        if (star.dust) {
          const u=(star.x+elapsed*.002*star.depth+progress*.075)%1.12-.06;
          x=u*width+drift;
          y=(orbit(u)+star.offset*(1+progress*.45))*height+lift;
        } else {
          x=star.x*width+drift*star.depth*1.5;
          y=(star.y*height + progress*height*star.depth*.34)%height;
        }
        const dx=x-px, dy=y-py, d=Math.hypot(dx,dy);
        if(pointer.strength>.001 && d<reach) {
          const force=(1-d/reach)**2 * 42*pointer.strength/Math.max(1,d);
          x+=dx*force; y+=dy*force;
        }
        const brightness = star.dust ? .2 + .61 * star.depth : .16 + .60 * star.depth;
        context.globalAlpha = brightness * (still ? 1 : .87 + .13 * Math.sin(star.phase + elapsed * .6));
        context.fillRect(x,y,star.size,star.size);
      }
      context.globalAlpha=1;
      element.dataset.ready='true';
      if (!still) schedule();
    }
    function schedule() {
      if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw);
    }
    function suspend() { cancelAnimationFrame(frame); frame=0; last=0; }
    function move(event: PointerEvent) {
      if(event.pointerType==='touch' || reduced.matches) return;
      const rect=element.getBoundingClientRect();
      target.x=(event.clientX-rect.left)/width; target.y=(event.clientY-rect.top)/height;
      target.strength=1; schedule();
    }
    function release() { target.strength=0; schedule(); }
    function visibility() { if(document.hidden) suspend(); else schedule(); }

    const intersection=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible) schedule(); else suspend();
    });
    const observer=new ResizeObserver(resize);
    observer.observe(hero); intersection.observe(hero);
    hero.addEventListener('pointermove',move,{passive:true});
    hero.addEventListener('pointerleave',release);
    window.addEventListener('blur',release);
    reduced.addEventListener('change',release);
    document.addEventListener('visibilitychange',visibility);
    resize();
    return ()=>{
      suspend(); observer.disconnect(); intersection.disconnect();
      hero.removeEventListener('pointermove',move); hero.removeEventListener('pointerleave',release);
      window.removeEventListener('blur',release); reduced.removeEventListener('change',release);
      document.removeEventListener('visibilitychange',visibility);
    };
  },[]);
  return <div className="orbital-sky" aria-hidden="true"><canvas ref={ref} /><div className="orbit-fallback" /></div>;
}
