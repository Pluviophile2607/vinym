import { useEffect, useRef, useState } from "react";

/* ─── INSTALL BEFORE USE ───────────────────────────────────────────
   npm install gsap @studio-freight/lenis
   ─────────────────────────────────────────────────────────────────── */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700;1,900&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: auto; }

:root {
  --bg:      #080806;
  --bg2:     #0e0e0b;
  --surface: #141410;
  --surface2:#1c1c16;
  --coral:   #ff6b4a;
  --sky:     #6ab8ff;
  --violet:  #a78bfa;
  --gold:    #c8a96e;
  --gold2:   #e8c98e;
  --gold3:   #f5e4c0;
  --lime:    #c6f135;
  --white:   #f0ede4;
  --muted:   #5a5a4a;
  --border:  rgba(200,169,110,0.12);
  --ff-serif: 'Playfair Display', Georgia, serif;
  --ff-sans:  'Syne', sans-serif;
  --ff-body:  'DM Sans', sans-serif;
}

body {
  background: var(--bg);
  color: var(--white);
  font-family: var(--ff-body);
  overflow-x: hidden;
  cursor: none;
}

/* ── CUSTOM CURSOR ── */
.cur-dot {
  width: 8px; height: 8px;
  background: var(--gold);
  border-radius: 50%;
  position: fixed; top: 0; left: 0;
  pointer-events: none; z-index: 9999;
  transform: translate(-50%,-50%);
  transition: width .15s, height .15s, background .2s;
  mix-blend-mode: difference;
}
.cur-ring {
  width: 40px; height: 40px;
  border: 1.5px solid rgba(200,169,110,0.5);
  border-radius: 50%;
  position: fixed; top: 0; left: 0;
  pointer-events: none; z-index: 9998;
  transform: translate(-50%,-50%);
  transition: width .3s, height .3s, border-color .3s;
}
.cur-text {
  position: fixed; top: 0; left: 0;
  pointer-events: none; z-index: 9997;
  transform: translate(-50%,-50%);
  font-size: 0.6rem; font-family: var(--ff-sans); font-weight: 700;
  color: var(--gold); letter-spacing: 0.08em; opacity: 0;
  transition: opacity .2s;
  white-space: nowrap;
}
body.cursor-hover .cur-dot { width: 16px; height: 16px; }
body.cursor-hover .cur-ring { width: 64px; height: 64px; border-color: var(--gold); }
body.cursor-hover .cur-text { opacity: 1; }

/* ── GRAIN OVERLAY ── */
.grain {
  position: fixed; inset: 0; pointer-events: none; z-index: 9990; opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ── PROGRESS BAR ── */
.scroll-progress {
  position: fixed; top: 0; left: 0; height: 2px;
  background: linear-gradient(90deg, var(--gold), var(--lime));
  z-index: 9997; transform-origin: left; transform: scaleX(0);
  transition: none;
}

/* ── NAV ── */
.nav {
  position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
  padding: 1.6rem 4%;
  display: flex; align-items: center; justify-content: space-between;
  transition: padding .4s, background .4s, border-color .4s;
  border-bottom: 1px solid transparent;
}
.nav.scrolled {
  padding: 1rem 4%;
  background: rgba(8,8,6,0.92);
  backdrop-filter: blur(20px) saturate(180%);
  border-color: var(--border);
}
.nav-logo {
  font-family: var(--ff-serif); font-size: 1.5rem; font-weight: 900;
  letter-spacing: -0.02em; color: var(--white); cursor: pointer;
  display: flex; align-items: center; gap: 0;
}
.nav-logo-accent { color: var(--gold); }
.nav-center {
  display: flex; gap: 2.5rem; list-style: none;
}
.nav-center a {
  font-family: var(--ff-sans); font-size: 0.82rem; font-weight: 600;
  color: var(--muted); text-decoration: none; letter-spacing: 0.06em;
  text-transform: uppercase; transition: color .2s; position: relative;
}
.nav-center a::after {
  content: ''; position: absolute; bottom: -4px; left: 0; right: 0;
  height: 1px; background: var(--gold); transform: scaleX(0);
  transform-origin: left; transition: transform .3s;
}
.nav-center a:hover { color: var(--white); }
.nav-center a:hover::after { transform: scaleX(1); }
.nav-right { display: flex; align-items: center; gap: 1.2rem; }
.nav-btn {
  font-family: var(--ff-sans); font-size: 0.8rem; font-weight: 700;
  letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer;
  padding: 0.65rem 1.6rem; border-radius: 100px; transition: all .25s;
  border: 1.5px solid var(--border); background: transparent; color: var(--muted);
}
.nav-btn-primary {
  background: var(--gold); color: var(--bg); border-color: var(--gold);
}
.nav-btn:hover { color: var(--white); border-color: var(--white); }
.nav-btn-primary:hover { background: var(--gold2); border-color: var(--gold2); transform: translateY(-1px); box-shadow: 0 8px 24px rgba(200,169,110,0.3); }
.hamburger { display: none; flex-direction: column; gap: 5px; cursor: pointer; padding: 4px; }
.hamburger span { display: block; width: 22px; height: 1.5px; background: var(--white); border-radius: 2px; transition: all .3s; }
.mobile-menu {
  display: none; flex-direction: column;
  position: fixed; inset: 0; background: var(--bg);
  z-index: 999; padding: 5rem 4% 3rem;
  animation: menuIn .3s ease;
}
.mobile-menu.open { display: flex; }
@keyframes menuIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
.mobile-menu a {
  font-family: var(--ff-serif); font-size: 3rem; font-weight: 700;
  color: var(--white); text-decoration: none; padding: 0.6rem 0;
  border-bottom: 1px solid var(--border); letter-spacing: -0.03em;
  transition: color .2s;
}
.mobile-menu a:hover { color: var(--gold); }
.mobile-menu .nav-btn-primary { margin-top: 2rem; text-align: center; padding: 1rem; border-radius: 12px; }

/* ── HERO ── */
.hero {
  min-height: 100vh;
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 0 4% 6rem;
  position: relative; overflow: hidden;
}
.hero-bg {
  position: absolute; inset: 0; pointer-events: none;
}
.hero-orb {
  position: absolute; border-radius: 50%;
  filter: blur(120px); pointer-events: none;
}
.hero-orb-1 {
  width: 50vw; height: 50vw; max-width: 700px; max-height: 700px;
  background: radial-gradient(circle, rgba(200,169,110,0.18) 0%, transparent 70%);
  top: -10%; right: -5%;
  animation: orbDrift 12s ease-in-out infinite;
}
.hero-orb-2 {
  width: 35vw; height: 35vw; max-width: 500px; max-height: 500px;
  background: radial-gradient(circle, rgba(198,241,53,0.08) 0%, transparent 70%);
  bottom: 10%; left: -5%;
  animation: orbDrift 15s ease-in-out infinite reverse;
}
@keyframes orbDrift {
  0%,100% { transform: translate(0,0) scale(1); }
  33% { transform: translate(30px,-20px) scale(1.05); }
  66% { transform: translate(-20px,30px) scale(0.95); }
}
/* Grid lines */
.hero-grid {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.04;
  background-image:
    linear-gradient(rgba(200,169,110,1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(200,169,110,1) 1px, transparent 1px);
  background-size: 80px 80px;
}
.hero-content { position: relative; z-index: 2; max-width: 1400px; margin: 0 auto; width: 100%; }
.hero-eyebrow {
  display: inline-flex; align-items: center; gap: 0.8rem;
  font-family: var(--ff-sans); font-size: 0.72rem; font-weight: 700;
  letter-spacing: 0.18em; text-transform: uppercase; color: var(--gold);
  margin-bottom: 2.5rem; overflow: hidden;
}
.hero-eyebrow-line { width: 32px; height: 1px; background: var(--gold); }
.hero-h1 {
  font-family: var(--ff-serif);
  font-size: clamp(4rem, 9vw, 11rem);
  font-weight: 900; line-height: 0.9; letter-spacing: -0.04em;
  margin-bottom: 3rem; color: var(--white);
  overflow: hidden;
}
.hero-h1 .word { display: inline-block; overflow: hidden; margin-right: 0.3em; }
.hero-h1 .word:last-child { overflow: visible; }
.hero-h1 .inner { display: inline-block; }
.hero-h1 em { font-style: italic; color: var(--gold); }
.hero-h1 .stroke {
  -webkit-text-stroke: 1.5px var(--gold);
  color: transparent;
}
.hero-bottom {
  display: flex; flex-direction: column; align-items: flex-start;
  gap: 2.5rem; max-width: 55%;
}
.hero-desc {
  font-family: var(--ff-body); font-size: clamp(0.95rem, 1.5vw, 1.1rem);
  color: var(--muted); line-height: 1.8; max-width: 480px; font-weight: 300;
}
.hero-desc strong { color: var(--white); font-weight: 500; }
.hero-cta-group { display: flex; flex-direction: column; gap: 1.5rem; align-items: flex-start; }
.hero-cta-btns { display: flex; gap: 0.8rem; }
.btn-gold {
  background: var(--gold); color: var(--bg); border: none;
  padding: 1rem 2.2rem; font-family: var(--ff-sans); font-weight: 700;
  font-size: 0.85rem; letter-spacing: 0.06em; text-transform: uppercase;
  border-radius: 100px; cursor: pointer; transition: all .25s;
  display: flex; align-items: center; gap: 0.6rem;
}
.btn-gold:hover { background: var(--gold2); transform: translateY(-2px); box-shadow: 0 12px 36px rgba(200,169,110,0.35); }
.btn-outline {
  background: transparent; color: var(--muted);
  border: 1px solid var(--border); padding: 1rem 1.8rem;
  font-family: var(--ff-sans); font-weight: 600; font-size: 0.82rem;
  letter-spacing: 0.06em; text-transform: uppercase;
  border-radius: 100px; cursor: pointer; transition: all .25s;
}
.btn-outline:hover { color: var(--white); border-color: rgba(200,169,110,0.4); }
.hero-social-proof {
  display: flex; align-items: center; gap: 1rem;
}
.hero-avs { display: flex; }
.hero-av {
  width: 34px; height: 34px; border-radius: 50%;
  border: 2px solid var(--bg); margin-left: -10px;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ff-sans); font-weight: 800; font-size: 0.7rem; color: var(--bg);
}
.hero-av:first-child { margin-left: 0; }
.proof-text { font-family: var(--ff-body); font-size: 0.78rem; color: var(--muted); line-height: 1.5; font-weight: 300; }
.proof-text strong { color: var(--gold); font-weight: 600; }

/* Hero floating card */
.hero-card-wrap {
  position: absolute; right: 4%; top: 50%; transform: translateY(-50%);
  z-index: 2;
}
.hero-card {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 20px; padding: 2rem; width: min(320px, 40vw);
  box-shadow: 0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(200,169,110,0.1);
  backdrop-filter: blur(10px);
}
.hcard-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.6rem; }
.hcard-user { display: flex; gap: 0.8rem; align-items: center; }
.hcard-av {
  width: 40px; height: 40px; border-radius: 50%;
  background: linear-gradient(135deg, var(--gold), #8B6914);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ff-sans); font-weight: 800; font-size: 0.9rem; color: var(--bg);
}
.hcard-name { font-family: var(--ff-sans); font-weight: 700; font-size: 0.9rem; color: var(--white); }
.hcard-college { font-size: 0.7rem; color: var(--muted); font-weight: 400; }
.hcard-badge {
  font-family: var(--ff-sans); font-size: 0.62rem; font-weight: 700;
  letter-spacing: 0.08em; color: var(--lime); background: rgba(198,241,53,0.1);
  border: 1px solid rgba(198,241,53,0.25); padding: 0.28rem 0.7rem; border-radius: 100px;
}
.hcard-label { font-family: var(--ff-sans); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.5rem; }
.hcard-pills { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 1.2rem; }
.hpill {
  padding: 0.3rem 0.75rem; border-radius: 100px; font-family: var(--ff-body);
  font-size: 0.74rem; font-weight: 500;
}
.hpill-offer { background: rgba(200,169,110,0.1); color: var(--gold); border: 1px solid rgba(200,169,110,0.2); }
.hpill-want { background: rgba(198,241,53,0.08); color: var(--lime); border: 1px solid rgba(198,241,53,0.2); }
.hcard-foot {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 1.2rem; border-top: 1px solid var(--border);
}
.hcard-cred { font-family: var(--ff-serif); font-size: 2rem; font-weight: 900; color: var(--gold); letter-spacing: -0.04em; }
.hcard-cred-label { font-size: 0.68rem; color: var(--muted); font-weight: 400; letter-spacing: 0.04em; }
.hcard-swap {
  background: var(--gold); color: var(--bg); border: none;
  padding: 0.55rem 1.2rem; border-radius: 100px;
  font-family: var(--ff-sans); font-weight: 700; font-size: 0.78rem;
  cursor: pointer; transition: all .2s;
}
.hcard-swap:hover { background: var(--gold2); transform: scale(1.05); }

/* Floating micro badges */
.micro-badge {
  position: absolute; background: var(--surface); border: 1px solid var(--border);
  border-radius: 12px; padding: 0.65rem 1rem;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  display: flex; align-items: center; gap: 0.5rem;
  font-family: var(--ff-sans); font-size: 0.75rem; font-weight: 600; color: var(--white);
  white-space: nowrap; backdrop-filter: blur(10px);
}
.micro-badge-icon { font-size: 1rem; }
.micro-badge.badge-1 { top: -28px; right: -24px; }
.micro-badge.badge-2 { bottom: -24px; left: -24px; }

/* ── TICKER ── */
.ticker-wrap { overflow: hidden; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); background: var(--surface); padding: 1rem 0; }
.ticker-track { display: flex; animation: tickRoll 30s linear infinite; white-space: nowrap; }
.ticker-track:hover { animation-play-state: paused; }
@keyframes tickRoll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.tick-item { display: inline-flex; align-items: center; gap: 1.2rem; padding: 0 1.5rem; font-family: var(--ff-sans); font-size: 0.82rem; font-weight: 600; color: var(--muted); letter-spacing: 0.06em; transition: color .2s; }
.tick-item:hover { color: var(--gold); }
.tick-sep { color: var(--gold); opacity: 0.5; }

/* ── MARQUEE SECTION (large text scroll) ── */
.marquee-section { overflow: hidden; padding: 3rem 0; border-bottom: 1px solid var(--border); }
.marquee-row { display: flex; white-space: nowrap; }
.marquee-row.row1 { animation: marqueeL 20s linear infinite; }
.marquee-row.row2 { animation: marqueeR 20s linear infinite; }
@keyframes marqueeL { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes marqueeR { from { transform: translateX(-50%); } to { transform: translateX(0); } }
.marquee-item {
  font-family: var(--ff-serif); font-size: clamp(3.5rem, 7vw, 6rem);
  font-weight: 900; letter-spacing: -0.04em; color: transparent;
  -webkit-text-stroke: 1px rgba(200,169,110,0.3);
  padding: 0 2rem; transition: all .3s; cursor: default;
  display: inline-block;
}
.marquee-item:hover { color: var(--gold); -webkit-text-stroke-color: var(--gold); }
.marquee-item.filled { color: var(--surface2); -webkit-text-stroke: 1px rgba(200,169,110,0.1); }

/* ── STATS ── */
.stats-section { display: grid; grid-template-columns: repeat(4,1fr); }
.stat-cell {
  padding: 4rem 3rem; border-right: 1px solid var(--border);
  position: relative; overflow: hidden; transition: background .4s;
}
.stat-cell:last-child { border-right: none; }
.stat-cell::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(200,169,110,0.04) 0%, transparent 60%);
  opacity: 0; transition: opacity .4s;
}
.stat-cell:hover { background: var(--surface); }
.stat-cell:hover::before { opacity: 1; }
.stat-num {
  font-family: var(--ff-serif); font-size: clamp(3rem, 5vw, 5rem);
  font-weight: 900; color: var(--gold); letter-spacing: -0.05em; line-height: 1;
  margin-bottom: 0.4rem;
}
.stat-label { font-family: var(--ff-sans); font-size: 0.75rem; font-weight: 600; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }

/* ── SECTION COMMON ── */
.section { padding: 8rem 4%; position: relative; }
.section-inner { max-width: 1400px; margin: 0 auto; }
.sec-tag {
  display: inline-flex; align-items: center; gap: 0.7rem;
  font-family: var(--ff-sans); font-size: 0.7rem; font-weight: 700;
  letter-spacing: 0.18em; text-transform: uppercase; color: var(--gold);
  margin-bottom: 1.5rem;
}
.sec-tag-line { width: 28px; height: 1px; background: var(--gold); }
.sec-h2 {
  font-family: var(--ff-serif); font-size: clamp(2.8rem, 5vw, 5rem);
  font-weight: 900; letter-spacing: -0.04em; line-height: 0.95;
  margin-bottom: 1.5rem; color: var(--white);
}
.sec-h2 em { font-style: italic; color: var(--gold); }
.sec-desc { font-family: var(--ff-body); font-size: 1rem; color: var(--muted); line-height: 1.8; max-width: 500px; font-weight: 300; }

/* ── HOW IT WORKS ── */
.hiw-bg { background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.hiw-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1.5rem; margin-top: 5rem; }
.hiw-card {
  background: var(--bg); border: 1px solid var(--border);
  border-radius: 18px; padding: 2.5rem 2rem;
  position: relative; overflow: hidden; transition: all .4s;
  cursor: default;
}
.hiw-card::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(200,169,110,0.06) 0%, transparent 50%);
  opacity: 0; transition: opacity .4s;
}
.hiw-card:hover { border-color: rgba(200,169,110,0.3); transform: translateY(-6px); box-shadow: 0 24px 64px rgba(0,0,0,0.4); }
.hiw-card:hover::before { opacity: 1; }
.hiw-num {
  font-family: var(--ff-serif); font-size: 5rem; font-weight: 900;
  color: rgba(200,169,110,0.1); line-height: 1; margin-bottom: 1.2rem;
  letter-spacing: -0.06em; transition: color .4s;
}
.hiw-card:hover .hiw-num { color: rgba(200,169,110,0.2); }
.hiw-icon { font-size: 2.2rem; margin-bottom: 1rem; display: block; }
.hiw-title { font-family: var(--ff-sans); font-weight: 700; font-size: 1.05rem; color: var(--white); margin-bottom: 0.7rem; }
.hiw-text { font-family: var(--ff-body); font-size: 0.85rem; color: var(--muted); line-height: 1.75; font-weight: 300; }

/* ── FEATURES — BENTO GRID ── */
.bento {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-auto-rows: minmax(80px, auto);
  gap: 1.2rem;
  margin-top: 5rem;
}

/* Card base */
.bc {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 2.2rem;
  position: relative;
  overflow: hidden;
  transition: border-color 0.4s, box-shadow 0.4s, transform 0.4s;
  cursor: default;
  display: flex; flex-direction: column;
}
.bc:hover {
  border-color: rgba(200,169,110,0.3);
  box-shadow: 0 24px 72px rgba(0,0,0,0.5);
  transform: translateY(-4px);
  z-index: 2;
}

/* Grid spans */
.bc-1 { grid-column: span 5; grid-row: span 5; }
.bc-2 { grid-column: span 7; grid-row: span 5; }
.bc-3 { grid-column: span 4; grid-row: span 5; }
.bc-4 { grid-column: span 4; grid-row: span 5; }
.bc-5 { grid-column: span 4; grid-row: span 5; }
.bc-6 { grid-column: span 12; grid-row: span 4; }

/* Card shimmer on hover */
.bc::before {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(200,169,110,0.04) 0%, transparent 50%);
  opacity: 0; transition: opacity 0.4s; pointer-events: none; border-radius: 20px;
}
.bc:hover::before { opacity: 1; }

/* Bottom accent line */
.bc::after {
  content: '';
  position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
  border-radius: 0 0 20px 20px;
  transform: scaleX(0); transform-origin: left;
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.bc:hover::after { transform: scaleX(1); }

.bc-gold::after { background: linear-gradient(90deg, var(--gold), var(--gold2)); }
.bc-lime::after { background: linear-gradient(90deg, var(--lime), #d9ff55); }
.bc-coral::after { background: linear-gradient(90deg, #ff6b4a, #ff9a7a); }
.bc-sky::after { background: linear-gradient(90deg, #6ab8ff, #a0d8ff); }
.bc-violet::after { background: linear-gradient(90deg, #a78bfa, #c4b5fd); }
.bc-multi::after { background: linear-gradient(90deg, var(--gold), var(--lime), #ff6b4a, #6ab8ff, #a78bfa); }

/* Card text */
.bc-label {
  font-family: var(--ff-sans); font-size: 0.65rem; font-weight: 700;
  letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 0.6rem;
}
.bc-title {
  font-family: var(--ff-sans); font-size: 1.2rem; font-weight: 800;
  color: var(--white); margin-bottom: 0.6rem; letter-spacing: -0.01em;
  line-height: 1.2;
}
.bc-desc {
  font-family: var(--ff-body); font-size: 0.84rem; color: var(--muted);
  line-height: 1.75; font-weight: 300;
}

/* ── OTP CARD ── */
.otp-visual {
  flex: 1; display: flex; flex-direction: column;
  justify-content: center; align-items: center; gap: 2rem;
  margin-top: 1.5rem; position: relative;
}
.otp-phone {
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 16px; padding: 1.4rem 1.6rem; width: 100%;
  max-width: 260px; position: relative; overflow: hidden;
}
.otp-phone::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, var(--gold), var(--gold2));
}
.otp-msg {
  font-family: var(--ff-body); font-size: 0.72rem; color: var(--muted);
  font-weight: 300; margin-bottom: 1.2rem; line-height: 1.5;
}
.otp-msg strong { color: var(--gold); font-weight: 600; }
.otp-boxes { display: flex; gap: 0.5rem; justify-content: center; margin-bottom: 1.2rem; }
.otp-box {
  width: 38px; height: 44px; border-radius: 8px;
  border: 1px solid var(--border); background: var(--surface);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ff-sans); font-size: 1.2rem; font-weight: 700;
  color: var(--white); transition: border-color 0.2s;
}
.otp-box.active { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(200,169,110,0.15); color: var(--gold); }
.otp-box.filled { border-color: rgba(200,169,110,0.3); color: var(--gold2); }
.otp-verify {
  width: 100%; padding: 0.7rem; background: var(--gold);
  border: none; border-radius: 8px; font-family: var(--ff-sans); font-weight: 700;
  font-size: 0.78rem; color: var(--bg); cursor: pointer; letter-spacing: 0.06em;
  transition: all 0.2s;
}
.otp-verify:hover { background: var(--gold2); }
.otp-badge {
  display: flex; align-items: center; gap: 0.6rem;
  background: rgba(198,241,53,0.08); border: 1px solid rgba(198,241,53,0.2);
  border-radius: 100px; padding: 0.5rem 1rem; width: fit-content;
  font-family: var(--ff-sans); font-size: 0.72rem; font-weight: 700; color: var(--lime);
  animation: badgePulse 3s ease-in-out infinite;
}
.otp-badge-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--lime); animation: dotBlink 1.5s ease-in-out infinite; }
@keyframes badgePulse { 0%,100% { box-shadow: 0 0 0 0 rgba(198,241,53,0); } 50% { box-shadow: 0 0 0 8px rgba(198,241,53,0); } }
@keyframes dotBlink { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

/* ── SWAP CARD ── */
.swap-visual {
  flex: 1; display: flex; flex-direction: column; gap: 0.8rem;
  margin-top: 1.5rem; justify-content: center;
}
.swap-user-row {
  display: flex; align-items: center; gap: 1rem;
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 14px; padding: 1rem 1.2rem;
  transition: border-color 0.3s, transform 0.3s;
}
.swap-user-row:hover { border-color: rgba(200,169,110,0.25); transform: translateX(4px); }
.swap-av {
  width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ff-sans); font-weight: 800; font-size: 0.9rem;
}
.swap-user-info { flex: 1; }
.swap-user-name { font-family: var(--ff-sans); font-weight: 700; font-size: 0.88rem; color: var(--white); }
.swap-user-skill { font-family: var(--ff-body); font-size: 0.72rem; color: var(--muted); font-weight: 300; }
.swap-user-tag {
  font-family: var(--ff-sans); font-size: 0.65rem; font-weight: 700;
  letter-spacing: 0.06em; padding: 0.28rem 0.65rem; border-radius: 100px;
}
.swap-tag-offer { background: rgba(200,169,110,0.1); color: var(--gold); border: 1px solid rgba(200,169,110,0.2); }
.swap-tag-want { background: rgba(198,241,53,0.08); color: var(--lime); border: 1px solid rgba(198,241,53,0.2); }
.swap-connector {
  display: flex; align-items: center; justify-content: center; gap: 0.6rem; padding: 0.3rem 0;
}
.swap-line { flex: 1; height: 1px; background: var(--border); }
.swap-icon-mid {
  width: 32px; height: 32px; border-radius: 50%;
  background: var(--surface2); border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center; font-size: 0.9rem;
  animation: spinSlow 8s linear infinite;
}
@keyframes spinSlow { to { transform: rotate(360deg); } }
.swap-action-row { display: flex; gap: 0.6rem; margin-top: 0.4rem; }
.swap-act-btn {
  flex: 1; padding: 0.7rem; border-radius: 10px; border: none;
  font-family: var(--ff-sans); font-weight: 700; font-size: 0.78rem;
  cursor: pointer; transition: all 0.2s; letter-spacing: 0.04em;
}
.swap-act-accept { background: var(--gold); color: var(--bg); }
.swap-act-accept:hover { background: var(--gold2); transform: translateY(-1px); }
.swap-act-decline { background: var(--surface); color: var(--muted); border: 1px solid var(--border); }
.swap-act-decline:hover { color: var(--white); border-color: rgba(200,169,110,0.2); }

/* ── WALLET MINI CARD ── */
.wallet-mini-visual {
  flex: 1; display: flex; flex-direction: column; gap: 1rem;
  margin-top: 1.5rem; justify-content: center;
}
.wallet-bal-display {
  background: linear-gradient(135deg, #1c1608, #0e0c04);
  border: 1px solid rgba(200,169,110,0.2);
  border-radius: 14px; padding: 1.4rem;
  position: relative; overflow: hidden;
}
.wallet-bal-display::before {
  content: '';
  position: absolute; top: -30%; right: -10%;
  width: 120px; height: 120px; border-radius: 50%;
  background: radial-gradient(circle, rgba(200,169,110,0.15) 0%, transparent 70%);
  pointer-events: none;
}
.wbal-sm-label { font-family: var(--ff-sans); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.3rem; }
.wbal-sm-num { font-family: var(--ff-serif); font-size: 2.8rem; font-weight: 900; color: var(--gold); letter-spacing: -0.06em; line-height: 1; }
.wbal-sm-trend { font-family: var(--ff-sans); font-size: 0.68rem; font-weight: 700; color: var(--lime); margin-top: 0.4rem; }
.wmini-txs { display: flex; flex-direction: column; gap: 0.5rem; }
.wmini-tx {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 10px; padding: 0.7rem 1rem; transition: background 0.2s;
}
.wmini-tx:hover { background: var(--surface); }
.wmini-tx-left { display: flex; align-items: center; gap: 0.6rem; }
.wmini-tx-icon { font-size: 0.9rem; }
.wmini-tx-name { font-family: var(--ff-sans); font-size: 0.76rem; font-weight: 600; color: var(--white); }
.wmini-tx-sub { font-family: var(--ff-body); font-size: 0.64rem; color: var(--muted); font-weight: 300; }
.wmini-tx-amt { font-family: var(--ff-sans); font-weight: 800; font-size: 0.82rem; }
.wmini-earn { color: var(--lime); }
.wmini-spend { color: var(--gold); }

/* ── RATINGS CARD ── */
.ratings-visual {
  flex: 1; display: flex; flex-direction: column; gap: 0.8rem;
  margin-top: 1.5rem; justify-content: center;
}
.rating-card {
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 12px; padding: 1rem 1.1rem; transition: all 0.3s;
}
.rating-card:hover { border-color: rgba(200,169,110,0.25); transform: translateX(3px); }
.rating-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.rating-user { font-family: var(--ff-sans); font-weight: 700; font-size: 0.8rem; color: var(--white); }
.rating-stars { display: flex; gap: 2px; }
.star { font-size: 0.75rem; }
.star.lit { color: var(--gold); }
.star.dim { color: var(--surface); }
.rating-text { font-family: var(--ff-body); font-size: 0.74rem; color: var(--muted); line-height: 1.5; font-weight: 300; font-style: italic; }
.rating-skill-badge {
  display: inline-block; margin-top: 0.5rem;
  font-family: var(--ff-sans); font-size: 0.6rem; font-weight: 700;
  letter-spacing: 0.08em; color: var(--gold);
  background: rgba(200,169,110,0.08); border: 1px solid rgba(200,169,110,0.15);
  padding: 0.2rem 0.5rem; border-radius: 100px;
}
.rating-agg {
  display: flex; align-items: center; gap: 1rem;
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 12px; padding: 1rem 1.1rem;
}
.rating-big { font-family: var(--ff-serif); font-size: 2.2rem; font-weight: 900; color: var(--gold); letter-spacing: -0.05em; line-height: 1; }
.rating-bars { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.rbar-row { display: flex; align-items: center; gap: 0.5rem; }
.rbar-num { font-family: var(--ff-sans); font-size: 0.6rem; font-weight: 700; color: var(--muted); width: 8px; }
.rbar-track { flex: 1; height: 4px; background: var(--surface); border-radius: 100px; overflow: hidden; }
.rbar-fill { height: 100%; background: var(--gold); border-radius: 100px; }

/* ── MESSAGING CARD ── */
.msg-visual {
  flex: 1; display: flex; flex-direction: column; gap: 0.6rem;
  margin-top: 1.5rem; justify-content: flex-end;
}
.msg-bubble {
  max-width: 85%; padding: 0.7rem 0.95rem; border-radius: 14px;
}
.msg-bubble.them {
  background: var(--surface2); border: 1px solid var(--border);
  border-bottom-left-radius: 4px; align-self: flex-start;
}
.msg-bubble.me {
  background: linear-gradient(135deg, rgba(200,169,110,0.18), rgba(200,169,110,0.1));
  border: 1px solid rgba(200,169,110,0.2);
  border-bottom-right-radius: 4px; align-self: flex-end;
}
.msg-text { font-family: var(--ff-body); font-size: 0.78rem; color: var(--white); line-height: 1.5; font-weight: 300; }
.msg-meta { font-family: var(--ff-body); font-size: 0.6rem; color: var(--muted); margin-top: 0.25rem; font-weight: 300; }
.msg-input-row {
  display: flex; gap: 0.5rem; align-items: center;
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 100px; padding: 0.5rem 0.6rem 0.5rem 1rem; margin-top: 0.5rem;
}
.msg-input-fake { flex: 1; font-family: var(--ff-body); font-size: 0.75rem; color: var(--muted); font-weight: 300; }
.msg-send-btn {
  width: 30px; height: 30px; border-radius: 50%; background: var(--gold);
  border: none; display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; cursor: pointer; transition: all 0.2s;
}
.msg-send-btn:hover { background: var(--gold2); transform: scale(1.1); }
.msg-typing {
  display: flex; align-items: center; gap: 0.4rem;
  font-family: var(--ff-body); font-size: 0.68rem; color: var(--muted); font-weight: 300;
  padding: 0 0.4rem;
}
.typing-dot {
  width: 5px; height: 5px; background: var(--muted); border-radius: 50%;
  animation: typingAnim 1.2s ease-in-out infinite;
}
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes typingAnim { 0%,60%,100% { transform: translateY(0); opacity: 0.4; } 30% { transform: translateY(-5px); opacity: 1; } }

/* ── GAMIFICATION CARD ── */
.game-card {
  flex-direction: row !important; gap: 3rem; align-items: center;
  background: linear-gradient(135deg, #0f0e08, #151208, #0a0c10) !important;
  border-color: rgba(167,139,250,0.15) !important;
  overflow: hidden;
}
.game-card::before {
  background: linear-gradient(135deg, rgba(167,139,250,0.05) 0%, rgba(198,241,53,0.03) 50%, transparent 70%) !important;
  opacity: 1 !important;
}
.game-card-glow {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 50% 80% at 70% 50%, rgba(167,139,250,0.06) 0%, transparent 60%);
}
.game-info { flex-shrink: 0; max-width: 320px; }
.game-soon-pill {
  display: inline-flex; align-items: center; gap: 0.5rem;
  background: rgba(167,139,250,0.1); border: 1px solid rgba(167,139,250,0.25);
  border-radius: 100px; padding: 0.35rem 0.9rem; margin-bottom: 1rem;
  font-family: var(--ff-sans); font-size: 0.65rem; font-weight: 700;
  letter-spacing: 0.1em; text-transform: uppercase; color: #a78bfa;
}
.game-title {
  font-family: var(--ff-sans); font-weight: 800; font-size: 1.6rem;
  color: var(--white); letter-spacing: -0.02em; line-height: 1.15; margin-bottom: 0.8rem;
}
.game-title span { color: #a78bfa; }
.game-info-desc { font-family: var(--ff-body); font-size: 0.84rem; color: var(--muted); line-height: 1.75; font-weight: 300; }
.game-visual { flex: 1; display: flex; flex-direction: column; gap: 1rem; min-width: 0; }
.game-leaderboard {
  background: var(--surface2); border: 1px solid rgba(167,139,250,0.15);
  border-radius: 14px; overflow: hidden;
}
.game-lb-header {
  display: flex; justify-content: space-between; padding: 0.8rem 1.2rem;
  border-bottom: 1px solid var(--border);
  font-family: var(--ff-sans); font-size: 0.68rem; font-weight: 700;
  letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted);
}
.game-lb-row {
  display: flex; align-items: center; gap: 0.8rem;
  padding: 0.75rem 1.2rem; border-bottom: 1px solid var(--border); transition: background 0.2s;
}
.game-lb-row:last-child { border-bottom: none; }
.game-lb-row:hover { background: rgba(167,139,250,0.04); }
.game-lb-row.top1 { background: rgba(200,169,110,0.05); }
.game-rank { font-family: var(--ff-sans); font-weight: 800; font-size: 0.8rem; width: 24px; text-align: center; }
.game-rank.r1 { color: var(--gold); }
.game-rank.r2 { color: var(--muted); }
.game-rank.r3 { color: #cd7f32; }
.game-lb-av {
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ff-sans); font-weight: 800; font-size: 0.72rem; color: var(--bg);
}
.game-lb-name { flex: 1; font-family: var(--ff-sans); font-weight: 700; font-size: 0.82rem; color: var(--white); }
.game-lb-college { font-family: var(--ff-body); font-size: 0.65rem; color: var(--muted); font-weight: 300; }
.game-lb-credits { font-family: var(--ff-sans); font-weight: 800; font-size: 0.82rem; color: var(--gold); }
.game-lb-badge { font-size: 1rem; }
.game-extras { display: flex; gap: 1rem; }
.game-xp-card {
  flex: 1; background: var(--surface2); border: 1px solid rgba(167,139,250,0.15);
  border-radius: 14px; padding: 1.1rem;
}
.game-xp-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem; }
.game-xp-label { font-family: var(--ff-sans); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.game-xp-val { font-family: var(--ff-sans); font-weight: 800; font-size: 0.8rem; color: #a78bfa; }
.game-xp-track { height: 6px; background: var(--surface); border-radius: 100px; overflow: hidden; margin-bottom: 0.6rem; }
.game-xp-fill {
  height: 100%; border-radius: 100px;
  background: linear-gradient(90deg, #a78bfa, #6ab8ff);
  width: 68%; animation: xpGrow 2s 0.5s ease-out both;
}
@keyframes xpGrow { from { width: 0; } to { width: 68%; } }
.game-xp-sub { font-family: var(--ff-body); font-size: 0.64rem; color: var(--muted); font-weight: 300; }
.game-badges-card {
  background: var(--surface2); border: 1px solid rgba(167,139,250,0.15);
  border-radius: 14px; padding: 1.1rem; display: flex; flex-direction: column; gap: 0.8rem;
}
.game-badges-label { font-family: var(--ff-sans); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.game-badges-row { display: flex; gap: 0.6rem; flex-wrap: wrap; }
.game-badge {
  display: flex; align-items: center; gap: 0.4rem;
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 100px; padding: 0.3rem 0.65rem;
  font-family: var(--ff-sans); font-size: 0.65rem; font-weight: 700;
  color: var(--muted); transition: all 0.3s;
}
.game-badge.earned { color: var(--white); border-color: rgba(200,169,110,0.2); background: rgba(200,169,110,0.08); }
.game-badge.gb-violet { color: #a78bfa; border-color: rgba(167,139,250,0.2); background: rgba(167,139,250,0.08); }
.game-badge.gb-lime { color: var(--lime); border-color: rgba(198,241,53,0.2); background: rgba(198,241,53,0.06); }
.game-badge:hover { transform: scale(1.05); }

/* ── WALLET SECTION ── */
.wallet-sec {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8rem; align-items: center;
}
.wallet-ui {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 24px; overflow: hidden;
  box-shadow: 0 40px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(200,169,110,0.08);
}
.wallet-head {
  background: linear-gradient(135deg, #1a1508, #2a2010);
  border-bottom: 1px solid var(--border);
  padding: 2rem 2.2rem; display: flex; justify-content: space-between; align-items: flex-end;
}
.wbal { font-family: var(--ff-serif); font-size: 4rem; font-weight: 900; color: var(--gold); letter-spacing: -0.06em; line-height: 1; }
.wbal-label { font-family: var(--ff-sans); font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.3rem; }
.wbal-trend { font-family: var(--ff-sans); font-size: 0.72rem; font-weight: 700; color: var(--lime); margin-top: 0.3rem; }
.wname { font-family: var(--ff-sans); font-weight: 700; font-size: 0.88rem; color: rgba(200,169,110,0.7); text-align: right; }
.wbrand { font-family: var(--ff-serif); font-size: 1.1rem; font-weight: 700; color: var(--gold); letter-spacing: -0.02em; text-align: right; margin-bottom: 0.3rem; }
.wtx-list { padding: 0.5rem 0; }
.wtx {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1rem 2.2rem; transition: background .2s;
}
.wtx:hover { background: rgba(200,169,110,0.04); }
.wtx-left { display: flex; align-items: center; gap: 1rem; }
.wtx-icon-wrap {
  width: 38px; height: 38px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; font-size: 1rem;
  flex-shrink: 0;
}
.wtx-earn-icon { background: rgba(198,241,53,0.08); }
.wtx-spend-icon { background: rgba(200,169,110,0.08); }
.wtx-title { font-family: var(--ff-sans); font-weight: 600; font-size: 0.86rem; color: var(--white); }
.wtx-sub { font-family: var(--ff-body); font-size: 0.7rem; color: var(--muted); font-weight: 300; }
.wtx-amount { font-family: var(--ff-serif); font-size: 1.15rem; font-weight: 900; letter-spacing: -0.03em; }
.wtx-earn-amt { color: var(--lime); }
.wtx-spend-amt { color: var(--gold); }
.wtx-sep { height: 1px; background: var(--border); margin: 0 2.2rem; }

/* ── PRICING ── */
.pricing-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin: 5rem auto 0; max-width: 820px; }
.plan {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 20px; padding: 2.8rem; position: relative;
  transition: all .4s;
}
.plan:hover { transform: translateY(-6px); box-shadow: 0 24px 64px rgba(0,0,0,0.4); }
.plan-premium {
  background: linear-gradient(135deg, #1c1608, #14100a);
  border-color: rgba(200,169,110,0.3);
  box-shadow: 0 0 0 1px rgba(200,169,110,0.08), 0 32px 80px rgba(0,0,0,0.4);
}
.plan-ribbon {
  position: absolute; top: -1px; left: 50%; transform: translateX(-50%);
  background: linear-gradient(90deg, var(--gold), var(--gold2));
  color: var(--bg); font-family: var(--ff-sans); font-size: 0.65rem;
  font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase;
  padding: 0.35rem 1.2rem; border-radius: 0 0 10px 10px; white-space: nowrap;
}
.plan-tier { font-family: var(--ff-sans); font-size: 0.7rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.8rem; }
.plan-premium .plan-tier { color: var(--gold); }
.plan-price { font-family: var(--ff-serif); font-size: 4rem; font-weight: 900; letter-spacing: -0.05em; color: var(--white); line-height: 1; margin-bottom: 0.3rem; }
.plan-premium .plan-price { color: var(--gold); }
.plan-period { font-family: var(--ff-body); font-size: 0.8rem; color: var(--muted); font-weight: 300; margin-bottom: 2rem; }
.plan-ul { list-style: none; margin-bottom: 2.5rem; }
.plan-ul li { font-family: var(--ff-body); font-size: 0.88rem; color: var(--muted); padding: 0.6rem 0; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 0.8rem; font-weight: 300; }
.plan-premium .plan-ul li { color: rgba(200,169,110,0.7); border-color: rgba(200,169,110,0.1); }
.plan-check { color: var(--lime); font-size: 0.85rem; flex-shrink: 0; }
.plan-premium .plan-check { color: var(--gold); }
.plan-btn {
  width: 100%; padding: 0.95rem; border-radius: 100px;
  font-family: var(--ff-sans); font-weight: 700; font-size: 0.85rem;
  letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer; transition: all .25s; border: none;
}
.plan-btn-free { background: rgba(200,169,110,0.08); color: var(--gold); border: 1px solid rgba(200,169,110,0.2); }
.plan-btn-free:hover { background: rgba(200,169,110,0.15); }
.plan-btn-gold { background: linear-gradient(135deg, var(--gold), var(--gold2)); color: var(--bg); }
.plan-btn-gold:hover { background: linear-gradient(135deg, var(--gold2), var(--gold3)); transform: translateY(-2px); box-shadow: 0 8px 28px rgba(200,169,110,0.4); }

/* ── CTA SECTION ── */
.cta-section {
  background: var(--surface); border-top: 1px solid var(--border);
  text-align: center; padding: 10rem 4%; position: relative; overflow: hidden;
}
.cta-orb {
  position: absolute; width: 800px; height: 800px; border-radius: 50%;
  background: radial-gradient(circle, rgba(200,169,110,0.07) 0%, transparent 70%);
  top: 50%; left: 50%; transform: translate(-50%,-50%); pointer-events: none;
  animation: orbPulse 6s ease-in-out infinite;
}
@keyframes orbPulse { 0%,100% { transform: translate(-50%,-50%) scale(1); } 50% { transform: translate(-50%,-50%) scale(1.1); } }
.cta-h2 {
  font-family: var(--ff-serif); font-size: clamp(3.5rem, 7vw, 8rem);
  font-weight: 900; letter-spacing: -0.04em; line-height: 0.9;
  color: var(--white); margin-bottom: 1.8rem; position: relative;
}
.cta-h2 em { font-style: italic; color: var(--gold); }
.cta-sub { font-family: var(--ff-body); font-size: 1.05rem; color: var(--muted); line-height: 1.8; max-width: 460px; margin: 0 auto 3.5rem; font-weight: 300; position: relative; }
.cta-form { display: flex; gap: 0.8rem; justify-content: center; max-width: 520px; margin: 0 auto; position: relative; flex-wrap: wrap; }
.cta-input {
  flex: 1; min-width: 200px;
  background: var(--bg); border: 1px solid var(--border);
  color: var(--white); padding: 1rem 1.5rem;
  font-family: var(--ff-body); font-size: 0.95rem; font-weight: 300;
  border-radius: 100px; outline: none; transition: border-color .2s, box-shadow .2s;
}
.cta-input::placeholder { color: var(--muted); }
.cta-input:focus { border-color: rgba(200,169,110,0.5); box-shadow: 0 0 0 4px rgba(200,169,110,0.08); }
.cta-submit {
  background: linear-gradient(135deg, var(--gold), var(--gold2));
  color: var(--bg); border: none; padding: 1rem 2rem;
  font-family: var(--ff-sans); font-weight: 700; font-size: 0.85rem;
  letter-spacing: 0.06em; text-transform: uppercase; border-radius: 100px; cursor: pointer;
  transition: all .25s; white-space: nowrap;
}
.cta-submit:hover { background: linear-gradient(135deg, var(--gold2), var(--gold3)); transform: translateY(-2px); box-shadow: 0 10px 32px rgba(200,169,110,0.35); }
.cta-note { font-family: var(--ff-body); font-size: 0.76rem; color: var(--muted); margin-top: 1.2rem; font-weight: 300; position: relative; }
.cta-success {
  background: rgba(200,169,110,0.08); border: 1px solid rgba(200,169,110,0.2);
  border-radius: 16px; padding: 2rem 2.5rem; display: inline-block; position: relative;
}
.cta-success-icon { font-size: 2.5rem; margin-bottom: 0.8rem; }
.cta-success h3 { font-family: var(--ff-serif); font-size: 2rem; font-weight: 900; color: var(--gold); letter-spacing: -0.04em; margin-bottom: 0.4rem; }
.cta-success p { font-family: var(--ff-body); font-size: 0.88rem; color: var(--muted); font-weight: 300; }

/* ── FOOTER ── */
.footer {
  background: var(--bg); border-top: 1px solid var(--border);
  padding: 3rem 4%; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;
}
.footer-brand { font-family: var(--ff-serif); font-size: 1.3rem; font-weight: 900; color: var(--white); letter-spacing: -0.03em; }
.footer-brand span { color: var(--gold); }
.footer-links { display: flex; gap: 2rem; flex-wrap: wrap; }
.footer-links a { font-family: var(--ff-sans); font-size: 0.78rem; font-weight: 600; color: var(--muted); text-decoration: none; letter-spacing: 0.06em; transition: color .2s; }
.footer-links a:hover { color: var(--gold); }
.footer-copy { font-family: var(--ff-body); font-size: 0.75rem; color: var(--muted); font-weight: 300; }

/* ── ANIMATIONS ── */
.gsap-reveal { opacity: 0; }

/* ── RESPONSIVE ── */
@media (max-width: 1100px) {
  .hero { padding-top: 0; }
  .hero-card-wrap { display: none; }
  .hero-h1 { font-size: clamp(3.5rem, 10vw, 6rem); }
  .hiw-grid { grid-template-columns: repeat(2,1fr); }
  .wallet-sec { grid-template-columns: 1fr; gap: 4rem; }
  .stats-section { grid-template-columns: repeat(2,1fr); }
  .stat-cell:nth-child(2) { border-right: none; }
  .stat-cell:nth-child(n+3) { border-top: 1px solid var(--border); }
  /* Bento 6-col on tablet */
  .bento { grid-template-columns: repeat(6, 1fr); }
  .bc-1 { grid-column: span 6; grid-row: span 4; }
  .bc-2 { grid-column: span 6; grid-row: span 5; }
  .bc-3 { grid-column: span 2; grid-row: span 5; }
  .bc-4 { grid-column: span 2; grid-row: span 5; }
  .bc-5 { grid-column: span 2; grid-row: span 5; }
  .bc-6 { grid-column: span 6; }
  .game-card { flex-direction: column !important; gap: 2rem; }
  .game-info { max-width: 100%; }
  .game-visual { width: 100%; }
}
@media (max-width: 768px) {
  .nav-center { display: none; }
  .nav-right { display: none; }
  .hamburger { display: flex; }
  .hero { min-height: 100svh; padding: 6.5rem 4% 4.5rem; }
  .hero-bottom { flex-direction: column; align-items: flex-start; }
  .hero-cta-group { align-items: flex-start; }
  .hiw-grid { grid-template-columns: 1fr; }
  .pricing-grid { grid-template-columns: 1fr; max-width: 100%; }
  .section { padding: 5rem 4%; }
  .wallet-sec { gap: 3rem; }
  footer { flex-direction: column; text-align: center; }
  .footer-links { justify-content: center; }
  .stats-section { grid-template-columns: 1fr 1fr; }
  .marquee-item { font-size: clamp(2.5rem, 8vw, 4rem); }
  /* Bento single col on mobile */
  .bento { grid-template-columns: 1fr; grid-auto-rows: auto; }
  .bc-1, .bc-2, .bc-3, .bc-4, .bc-5, .bc-6 { grid-column: span 1; grid-row: span 1; }
  .bc { padding: 1.6rem; }
  .game-extras { flex-direction: column; }
}
@media (max-width: 480px) {
  .hero-h1 { font-size: clamp(3rem, 12vw, 4rem); }
  .hero-cta-btns { flex-direction: column; width: 100%; }
  .btn-gold, .btn-outline { justify-content: center; }
  .cta-form { flex-direction: column; }
  .cta-input, .cta-submit { width: 100%; }
  .stats-section { grid-template-columns: 1fr; }
  .stat-cell { border-right: none !important; border-top: 1px solid var(--border); }
  .stat-cell:first-child { border-top: none; }
  .pricing-grid { grid-template-columns: 1fr; }
}
`;

const FEATURES = [
  { icon: "🔐", title: "OTP Verification", text: "Secure sign-up via phone or email OTP with optional college verification badge for added trust." },
  { icon: "🔄", title: "Smart Swap System", text: "Send and receive swap requests with an in-app session timer. Credits transfer automatically on completion." },
  { icon: "⏱", title: "Time Credit Wallet", text: "Teach 1 hour, earn 1 credit. Full earn/spend history — always transparent, always fair." },
  { icon: "⭐", title: "Ratings & Reviews", text: "Rate every session. Community trust is built transparently with verified two-way reviews." },
  { icon: "💬", title: "In-app Messaging", text: "Schedule sessions, share notes, and coordinate everything inside Vinym. No external apps needed." },
  { icon: "🏆", title: "Gamification (Soon)", text: "Leaderboards, streak rewards, badges, and a resume builder powered by your completed swaps." },
];

const STEPS = [
  { num: "01", icon: "🎓", title: "Verify & Join", text: "OTP sign-up with optional college badge. Real students, real community." },
  { num: "02", icon: "📋", title: "Build Your Profile", text: "List skills you offer and skills you want. Tags make discovery instant." },
  { num: "03", icon: "🔍", title: "Find Your Match", text: "Browse peers by skill, rating, or college. Send a swap request in one tap." },
  { num: "04", icon: "⚡", title: "Earn & Spend", text: "Teach, earn time credits automatically. Use them to learn anything on the platform." },
];

const TXS = [
  { icon: "⚛️", type: "earn", title: "Taught React Hooks", sub: "to Rohan M. · 2h ago", amount: "+2.0" },
  { icon: "🧮", type: "spend", title: "Learnt DSA Session", sub: "from Ananya K. · 1d ago", amount: "−1.5" },
  { icon: "🎨", type: "earn", title: "Taught UI/UX Design", sub: "to Arjun V. · 2d ago", amount: "+2.0" },
  { icon: "🐍", type: "spend", title: "Learnt Python Basics", sub: "from Meera S. · 3d ago", amount: "−1.0" },
];

const SKILLS_TICK = ["React.js", "DSA", "Figma", "Python", "ML / AI", "Video Editing", "Copywriting", "Photography", "Node.js", "Guitar", "Data Analysis", "Public Speaking"];

// ─────────────────────────────────────────────────────────────
// BENTO FEATURE CARD SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

function OTPCard() {
  const [step, setStep] = useState(0);
  const timeoutIds = useRef([]);
  const digits = ["4", "2", "7", "1", "9"];

  useEffect(() => {
    let active = true;
    const schedule = () => {
      timeoutIds.current.push(setTimeout(() => active && setStep(1), 1000));
      timeoutIds.current.push(setTimeout(() => active && setStep(2), 2500));
      timeoutIds.current.push(setTimeout(() => active && setStep(3), 4500));
      timeoutIds.current.push(setTimeout(() => {
        if (active) { setStep(0); timeoutIds.current = []; schedule(); }
      }, 7000));
    };
    schedule();
    return () => {
      active = false;
      timeoutIds.current.forEach(clearTimeout);
    };
  }, []);

  const filled = step >= 2 ? digits.slice(0, step === 2 ? 3 : 5) : [];

  return (
    <div className="bc bc-1 bc-gold">
      <div className="bc-label" style={{ color: "var(--gold)" }}>01 — Security</div>
      <div className="bc-title">OTP Verification</div>
      <div className="bc-desc">Secure, instant sign-up. No passwords to remember.</div>
      <div className="otp-visual">
        <div className="otp-phone">
          <div className="otp-msg">
            {step === 0 && <><strong>Vinym</strong> — Enter your college email to get started.</>}
            {step >= 1 && <><strong>Vinym</strong>: Your one-time code is <strong style={{ color: "var(--lime)" }}>427-19</strong>. Valid for 5 mins.</>}
          </div>
          <div className="otp-boxes">
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} className={`otp-box ${filled[i] ? "filled" : ""} ${i === filled.length && step === 2 ? "active" : ""}`}>
                {filled[i] || (i === filled.length && step === 2 ? "|" : "")}
              </div>
            ))}
          </div>
          <button className="otp-verify">
            {step === 3 ? "✓ Verified!" : step === 0 ? "Send OTP →" : "Verify Code →"}
          </button>
        </div>
        <div className="otp-badge">
          <div className="otp-badge-dot" />
          {step === 3 ? "🎓 College badge unlocked" : "Trusted by 170+ students"}
        </div>
      </div>
    </div>
  );
}

function SwapCard() {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="bc bc-2 bc-lime">
      <div className="bc-label" style={{ color: "var(--lime)" }}>02 — Exchange</div>
      <div className="bc-title">Smart Swap System</div>
      <div className="bc-desc">Send, accept, or negotiate session requests in seconds.</div>
      <div className="swap-visual">
        <div className="swap-user-row">
          <div className="swap-av" style={{ background: "rgba(200,169,110,0.15)", color: "var(--gold)" }}>P</div>
          <div className="swap-user-info">
            <div className="swap-user-name">Priya Sharma</div>
            <div className="swap-user-skill">Offers React.js · IIIT-H ★ 4.9</div>
          </div>
          <div className="swap-user-tag swap-tag-offer">OFFERS</div>
        </div>
        <div className="swap-connector">
          <div className="swap-line" />
          <div className="swap-icon-mid">🔄</div>
          <div className="swap-line" />
        </div>
        <div className="swap-user-row">
          <div className="swap-av" style={{ background: "rgba(106,184,255,0.15)", color: "var(--sky)" }}>R</div>
          <div className="swap-user-info">
            <div className="swap-user-name">Rohan Mehta</div>
            <div className="swap-user-skill">Offers DSA · DTU ★ 4.7</div>
          </div>
          <div className="swap-user-tag swap-tag-want">WANTS</div>
        </div>
        {!accepted ? (
          <div className="swap-action-row" style={{ marginTop: "0.8rem" }}>
            <button className="swap-act-btn swap-act-accept" onClick={() => setAccepted(true)}>✓ Accept Swap</button>
            <button className="swap-act-btn swap-act-decline">Decline</button>
          </div>
        ) : (
          <div style={{
            background: "rgba(198,241,53,0.08)", border: "1px solid rgba(198,241,53,0.2)",
            borderRadius: "12px", padding: "0.9rem 1.1rem", display: "flex", alignItems: "center",
            gap: "0.7rem", marginTop: "0.4rem"
          }}>
            <span style={{ fontSize: "1.2rem" }}>🎉</span>
            <div>
              <div style={{ fontFamily: "var(--ff-sans)", fontWeight: 700, fontSize: "0.82rem", color: "var(--lime)" }}>Swap Accepted!</div>
              <div style={{ fontFamily: "var(--ff-body)", fontSize: "0.68rem", color: "var(--muted)", fontWeight: 300 }}>Session timer started · Credits transfer automatically</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WalletMiniCard() {
  const txs = [
    { icon: "⚛️", name: "Taught React", sub: "to Rohan · 2h ago", amt: "+2.0", earn: true },
    { icon: "🧮", name: "Learnt DSA", sub: "from Ananya · 1d ago", amt: "−1.5", earn: false },
  ];
  return (
    <div className="bc bc-3 bc-gold">
      <div className="bc-label" style={{ color: "var(--gold)" }}>03 — Economy</div>
      <div className="bc-title">Time Credit Wallet</div>
      <div className="bc-desc">Earn by teaching. Spend to learn.</div>
      <div className="wallet-mini-visual">
        <div className="wallet-bal-display">
          <div className="wbal-sm-label">Balance</div>
          <div className="wbal-sm-num">12.5</div>
          <div className="wbal-sm-trend">↑ +4.0 this week</div>
        </div>
        <div className="wmini-txs">
          {txs.map((tx, i) => (
            <div key={i} className="wmini-tx">
              <div className="wmini-tx-left">
                <div className="wmini-tx-icon">{tx.icon}</div>
                <div>
                  <div className="wmini-tx-name">{tx.name}</div>
                  <div className="wmini-tx-sub">{tx.sub}</div>
                </div>
              </div>
              <div className={`wmini-tx-amt ${tx.earn ? "wmini-earn" : "wmini-spend"}`}>{tx.amt}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RatingsCard() {
  const reviews = [
    { user: "Rohan M.", stars: 5, text: "Priya explained React hooks crystal clearly. Best session!", skill: "React.js" },
    { user: "Ananya K.", stars: 5, text: "Very patient teacher. Highly recommend.", skill: "UI / UX" },
  ];
  const bars = [
    { n: 5, pct: "82%" }, { n: 4, pct: "12%" }, { n: 3, pct: "4%" },
    { n: 2, pct: "1%" }, { n: 1, pct: "1%" },
  ];
  return (
    <div className="bc bc-4 bc-coral">
      <div className="bc-label" style={{ color: "var(--coral)" }}>04 — Trust</div>
      <div className="bc-title">Ratings & Reviews</div>
      <div className="bc-desc">Two-way verified trust after every swap.</div>
      <div className="ratings-visual">
        <div className="rating-agg">
          <div>
            <div className="rating-big">4.9</div>
            <div style={{ fontSize: "0.8rem", marginTop: "0.2rem" }}>⭐⭐⭐⭐⭐</div>
          </div>
          <div className="rating-bars">
            {bars.map(b => (
              <div key={b.n} className="rbar-row">
                <div className="rbar-num">{b.n}</div>
                <div className="rbar-track">
                  <div className="rbar-fill" style={{ width: b.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        {reviews.map((r, i) => (
          <div key={i} className="rating-card">
            <div className="rating-card-top">
              <div className="rating-user">{r.user}</div>
              <div className="rating-stars">
                {[...Array(5)].map((_, j) => (
                  <span key={j} className={`star ${j < r.stars ? "lit" : "dim"}`}>★</span>
                ))}
              </div>
            </div>
            <div className="rating-text">"{r.text}"</div>
            <div className="rating-skill-badge">{r.skill}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessagingCard() {
  const messages = [
    { them: true,  text: "Hey! Available this Saturday at 3pm for the React session?", time: "2:41 PM" },
    { them: false, text: "Yes! Works perfectly. Should we do 90 mins?", time: "2:43 PM" },
    { them: true,  text: "Sounds good. I'll bring my project for a live code review 🔥", time: "2:44 PM" },
  ];
  const [visible, setVisible] = useState(1);

  useEffect(() => {
    const id = setInterval(() => setVisible(v => v < messages.length ? v + 1 : 1), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bc bc-5 bc-sky">
      <div className="bc-label" style={{ color: "var(--sky)" }}>05 — Connect</div>
      <div className="bc-title">In-app Messaging</div>
      <div className="bc-desc">Schedule sessions inside Vinym.</div>
      <div className="msg-visual">
        {messages.slice(0, visible).map((m, i) => (
          <div key={i} className={`msg-bubble ${m.them ? "them" : "me"}`}>
            <div className="msg-text">{m.text}</div>
            <div className="msg-meta">{m.time} {!m.them && "✓✓"}</div>
          </div>
        ))}
        {visible < messages.length && (
          <div className="msg-typing">
            <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
            <span>Priya is typing...</span>
          </div>
        )}
        <div className="msg-input-row">
          <div className="msg-input-fake">Type a message...</div>
          <button className="msg-send-btn">→</button>
        </div>
      </div>
    </div>
  );
}

function GameCard() {
  const leaders = [
    { cls: "r1", emoji: "🥇", av: "P", avBg: "#c8a96e", name: "Priya Sharma", college: "IIIT-H", credits: "48.5", badge: "🔥" },
    { cls: "r2", emoji: "🥈", av: "R", avBg: "#6ab8ff", name: "Rohan Mehta", college: "DTU", credits: "41.0", badge: "⚡" },
    { cls: "r3", emoji: "🥉", av: "A", avBg: "#a78bfa", name: "Ananya Kumar", college: "BITS", credits: "37.5", badge: "🎯" },
  ];
  const badges = [
    { label: "🔥 Top Mentor", cls: "earned" },
    { label: "⚡ Speed Swap", cls: "gb-lime" },
    { label: "🎯 5-Star Streak", cls: "earned" },
    { label: "👑 Campus King", cls: "gb-violet" },
    { label: "🌟 10 Swaps", cls: "gb-lime" },
  ];
  return (
    <div className="bc bc-6 game-card">
      <div className="game-card-glow" />
      <div className="game-info">
        <div className="game-soon-pill">✦ Coming Soon</div>
        <div className="game-title">Level up your<br /><span>campus rep.</span></div>
        <div className="game-info-desc">Leaderboards, XP streaks, achievement badges, and a skill resume — all built from your real swaps. Show colleges what you've actually learned.</div>
      </div>
      <div className="game-visual">
        <div className="game-leaderboard">
          <div className="game-lb-header">
            <span>This Week's Top Swappers</span>
            <span>Credits Earned</span>
          </div>
          {leaders.map((l, i) => (
            <div key={i} className={`game-lb-row${i === 0 ? " top1" : ""}`}>
              <div className={`game-rank ${l.cls}`}>{l.emoji}</div>
              <div className="game-lb-av" style={{ background: l.avBg, color: "#080806" }}>{l.av}</div>
              <div style={{ flex: 1 }}>
                <div className="game-lb-name">{l.name}</div>
                <div className="game-lb-college">{l.college}</div>
              </div>
              <div className="game-lb-credits">{l.credits}</div>
              <div className="game-lb-badge">{l.badge}</div>
            </div>
          ))}
        </div>
        <div className="game-extras">
          <div className="game-xp-card">
            <div className="game-xp-top">
              <div className="game-xp-label">Your XP Level</div>
              <div className="game-xp-val">Lv. 7 — Expert</div>
            </div>
            <div className="game-xp-track"><div className="game-xp-fill" /></div>
            <div className="game-xp-sub">680 / 1000 XP · Next: Master</div>
          </div>
          <div className="game-badges-card">
            <div className="game-badges-label">Achievements</div>
            <div className="game-badges-row">
              {badges.map((b, i) => (
                <div key={i} className={`game-badge ${b.cls}`}>{b.label}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function VinymPremium() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [count, setCount] = useState(0);

  const curDot = useRef(null);
  const curRing = useRef(null);
  const curText = useRef(null);
  const progressRef = useRef(null);
  const heroH1Ref = useRef(null);
  const heroEyeRef = useRef(null);
  const heroDescRef = useRef(null);
  const heroCtaRef = useRef(null);
  const heroTrustRef = useRef(null);
  const heroCardRef = useRef(null);
  const statRefs = useRef([]);
  const hiwCards = useRef([]);
  const walletRef = useRef(null);
  const walletInfoRef = useRef(null);
  const pricingRef = useRef(null);
  const ctaRef = useRef(null);

  // ─── Lenis smooth scroll ───────────────────────────────────────────
  useEffect(() => {
    let lenis;
    let rafId;
    let isMounted = true;
    let fallbackScroll;

    const initLenis = async () => {
      try {
        const { default: Lenis } = await import("@studio-freight/lenis");
        if (!isMounted) return;
        lenis = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: "vertical",
          smoothWheel: true,
        });

        // Scroll progress bar
        lenis.on("scroll", ({ progress }) => {
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${progress})`;
          }
        });

        function raf(time) {
          if (!isMounted) return;
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        }
        rafId = requestAnimationFrame(raf);
      } catch {
        if (!isMounted) return;
        // Lenis not available, fall back gracefully
        fallbackScroll = () => {
          const prog = window.scrollY / (document.body.scrollHeight - window.innerHeight);
          if (progressRef.current) progressRef.current.style.transform = `scaleX(${prog})`;
        };
        window.addEventListener("scroll", fallbackScroll);
      }
    };

    initLenis();
    return () => {
      isMounted = false;
      if (lenis) lenis.destroy();
      if (rafId) cancelAnimationFrame(rafId);
      if (fallbackScroll) window.removeEventListener("scroll", fallbackScroll);
    };
  }, []);

  // ─── GSAP animations ─────────────────────────────────────────────
  useEffect(() => {
    let ctx;
    let isMounted = true;
    const initGSAP = async () => {
      try {
        const gsap = (await import("gsap")).default;
        const { ScrollTrigger } = await import("gsap/ScrollTrigger");
        if (!isMounted) return;
        gsap.registerPlugin(ScrollTrigger);
        ctx = gsap.context(() => {

          // ── Hero entrance ──
          const tl = gsap.timeline({ delay: 0.1 });
          tl.from(heroEyeRef.current, { y: 30, opacity: 0, duration: 0.7, ease: "power3.out" })
            .from(heroH1Ref.current?.querySelectorAll(".inner"), {
              y: "105%", opacity: 0, duration: 1, ease: "power4.out", stagger: 0.12
            }, "-=0.4")
            .from(heroDescRef.current, { y: 24, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=0.5")
            .from(heroCtaRef.current, { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.45")
            .from(heroTrustRef.current, { y: 16, opacity: 0, duration: 0.5, ease: "power3.out" }, "-=0.35")
            .from(heroCardRef.current, { x: 60, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.9");

          // ── Hero card floating ──
          if (heroCardRef.current) {
            gsap.to(heroCardRef.current, {
              y: -18, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1,
            });
          }

          // ── Stats count up ──
          statRefs.current.forEach((el) => {
            if (!el) return;
            const numEl = el.querySelector(".stat-num");
            if (!numEl) return;
            const raw = numEl.dataset.val;
            if (!raw) return;
            const isNum = /^\d/.test(raw);
            ScrollTrigger.create({
              trigger: el,
              start: "top 85%",
              once: true,
              onEnter: () => {
                if (isNum) {
                  const numVal = parseFloat(raw);
                  const suffix = raw.replace(/[\d.]/g, '');
                  gsap.to({ val: 0 }, {
                    val: numVal,
                    duration: 1.8,
                    ease: "power2.out",
                    onUpdate: function () {
                      numEl.textContent = Math.floor(this.targets()[0].val) + suffix;
                    },
                  });
                } else {
                  gsap.from(numEl, { opacity: 0, scale: 0.5, duration: 0.6, ease: "back.out(2)" });
                }
              },
            });
          });

          // ── How It Works cards ──
          gsap.from(hiwCards.current.filter(Boolean), {
            scrollTrigger: { trigger: ".hiw-grid", start: "top 80%" },
            y: 60, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12,
            clearProps: "all"
          });

          // ── Feature cards ──
          const bcs = gsap.utils.toArray('.bento .bc');
          if (bcs.length > 0) {
            gsap.from(bcs, {
              scrollTrigger: { trigger: ".bento", start: "top 80%" },
              y: 50, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.1,
              clearProps: "all"
            });
          }

          // ── Wallet section ──
          if (walletInfoRef.current) gsap.set(walletInfoRef.current, { opacity: 0, x: -60 });
          if (walletRef.current) gsap.set(walletRef.current, { opacity: 0, x: 60 });

          if (walletInfoRef.current) {
            gsap.to(walletInfoRef.current, {
              scrollTrigger: { trigger: ".wallet-sec", start: "top 80%" },
              x: 0, opacity: 1, duration: 1, ease: "power3.out",
              clearProps: "all"
            });
          }
          if (walletRef.current) {
            gsap.to(walletRef.current, {
              scrollTrigger: { trigger: ".wallet-sec", start: "top 80%" },
              x: 0, opacity: 1, duration: 1, ease: "power3.out",
              clearProps: "all"
            });
          }

          // ── Pricing ──
          if (pricingRef.current) {
            gsap.from(pricingRef.current.querySelectorAll(".plan"), {
              scrollTrigger: { trigger: ".pricing-grid", start: "top 80%" },
              y: 50, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.18,
              clearProps: "all"
            });
          }

          // ── CTA ──
          if (ctaRef.current) {
            gsap.from(ctaRef.current.querySelectorAll(".cta-h2, .cta-sub, .cta-form, .cta-note"), {
              scrollTrigger: { trigger: ctaRef.current, start: "top 80%" },
              y: 40, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12,
              clearProps: "all"
            });
          }

          // ── Parallax on hero orbs ──
          gsap.to(".hero-orb-1", {
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1.5 },
            y: -120, x: 40,
          });
          gsap.to(".hero-orb-2", {
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 2 },
            y: -80, x: -30,
          });

          // ── Section headings slide in ──
          document.querySelectorAll(".sec-h2, .sec-tag, .sec-desc").forEach((el) => {
            gsap.from(el, {
              scrollTrigger: { trigger: el, start: "top 88%" },
              y: 32, opacity: 0, duration: 0.7, ease: "power3.out",
            });
          });

        });
      } catch (e) {
        if (!isMounted) return;
        document.querySelectorAll(
          ".hero-h1 .inner, .hero-eyebrow, .hero-desc, .hero-cta-group, " +
          ".hiw-card, .bc, .stat-cell, .plan, .wallet-sec > div, .cta-h2, .cta-sub"
        ).forEach(el => {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      }
    };
    initGSAP();
    return () => {
      isMounted = false;
      if (ctx) ctx.revert();
    };
  }, []);

  // ─── Custom cursor ──────────────────────────────────────────────
  useEffect(() => {
    let mx = 0, my = 0, rx = 0, ry = 0;
    const onMove = (e) => { mx = e.clientX; my = e.clientY; };
    document.addEventListener("mousemove", onMove);

    const dot = curDot.current;
    const ring = curRing.current;

    if (dot) { dot.style.left = "0px"; dot.style.top = "0px"; }

    let rafId;
    const tick = () => {
      if (dot) { dot.style.left = mx + "px"; dot.style.top = my + "px"; }
      if (ring) {
        rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
        ring.style.left = rx + "px"; ring.style.top = ry + "px";
        if (curText.current) { curText.current.style.left = rx + "px"; curText.current.style.top = (ry + 28) + "px"; }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onEnter = (e) => {
      if (e.target.closest("button, a, .hiw-card, .bc, .plan, .hcard-swap")) 
        document.body.classList.add("cursor-hover");
    };
    const onLeave = (e) => {
      if (e.target.closest("button, a, .hiw-card, .bc, .plan, .hcard-swap")) 
        document.body.classList.remove("cursor-hover");
    };
    document.addEventListener("mouseover", onEnter);
    document.addEventListener("mouseout", onLeave);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onEnter);
      document.removeEventListener("mouseout", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // ─── Nav scroll ─────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ─── Counter ────────────────────────────────────────────────────
  useEffect(() => {
    let id;
    const t = setTimeout(() => {
      let v = 0; const target = 170;
      const step = target / (2000 / 16);
      id = setInterval(() => {
        v = Math.min(v + step, target);
        setCount(Math.floor(v));
        if (v >= target) clearInterval(id);
      }, 16);
    }, 800);
    return () => {
      clearTimeout(t);
      if (id) clearInterval(id);
    };
  }, []);

  const handleJoin = () => { if (email.trim().match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)) setJoined(true); };
  const scrollTo = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };

  const tickContent = [...SKILLS_TICK, ...SKILLS_TICK].map((s, i) => (
    <span key={i} className="tick-item">{s} <span className="tick-sep">◆</span></span>
  ));

  const marqueeContent = (filled = false) =>
    ["Teach", "Learn", "Swap", "Earn", "Grow", "Teach", "Learn", "Swap", "Earn", "Grow"].map((w, i) => (
      <span key={i} className={`marquee-item${filled && i % 2 === 0 ? " filled" : ""}`}>{w}</span>
    ));

  return (
    <>
      <style>{CSS}</style>

      {/* Cursor */}
      <div className="cur-dot" ref={curDot} />
      <div className="cur-ring" ref={curRing} />
      <div className="cur-text" ref={curText} />
      <div className="grain" />
      <div className="scroll-progress" ref={progressRef} />

      {/* NAV */}
      <nav className={`nav${navScrolled ? " scrolled" : ""}`}>
        <div className="nav-logo" onClick={() => scrollTo("hero")}>Vin<span className="nav-logo-accent">ym</span></div>
        <ul className="nav-center">
          {[["How It Works", "hiw"], ["Features", "features"], ["Pricing", "pricing"]].map(([l, id]) => (
            <li key={id}><a href="#" onClick={e => { e.preventDefault(); scrollTo(id); }}>{l}</a></li>
          ))}
        </ul>
        <div className="nav-right">
          <button className="nav-btn" onClick={() => scrollTo("pricing")}>Sign In</button>
          <button className="nav-btn nav-btn-primary" onClick={() => scrollTo("cta")}>Get Early Access →</button>
        </div>
        <div className="hamburger" onClick={() => setMenuOpen(o => !o)}>
          <span style={{ transform: menuOpen ? "rotate(45deg) translate(5px,5px)" : "none" }} />
          <span style={{ opacity: menuOpen ? 0 : 1 }} />
          <span style={{ transform: menuOpen ? "rotate(-45deg) translate(5px,-5px)" : "none" }} />
        </div>
      </nav>

      {/* MOBILE MENU */}
      <div className={`mobile-menu${menuOpen ? " open" : ""}`}>
        {[["How It Works", "hiw"], ["Features", "features"], ["Pricing", "pricing"], ["Get Early Access", "cta"]].map(([l, id]) => (
          <a key={id} href="#" onClick={e => { e.preventDefault(); scrollTo(id); }}>{l}</a>
        ))}
      </div>

      {/* ── HERO ── */}
      <section className="hero" id="hero">
        <div className="hero-bg">
          <div className="hero-grid" />
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>

        <div className="hero-content">
          <div className="hero-eyebrow" ref={heroEyeRef}>
            <span className="hero-eyebrow-line" />
            For Indian College Students · Time Credits · Zero Fees
          </div>

          <h1 className="hero-h1" ref={heroH1Ref}>
            {[["Trade"], ["Skills,"], ["Not ", <em key="e">Money.</em>]].map((parts, i) => (
              <div key={i} className="word">
                <span className="inner">{parts.map((p, j) => <span key={j}>{p}</span>)}</span>
              </div>
            ))}
          </h1>

          <div className="hero-bottom">
            <p className="hero-desc" ref={heroDescRef}>
              <strong>Teach what you know.</strong> Learn what you crave. Vinym is a peer-to-peer skill exchange built for your campus — powered by time credits, not money.
            </p>

            <div className="hero-cta-group" ref={heroCtaRef}>
              <div className="hero-cta-btns">
                <button className="btn-gold" onClick={() => scrollTo("cta")}>
                  Get Early Access <span>→</span>
                </button>
                <button className="btn-outline" onClick={() => scrollTo("hiw")}>
                  How It Works
                </button>
              </div>
              <div className="hero-social-proof" ref={heroTrustRef}>
                <div className="hero-avs">
                  {[["#c8a96e","P"],["#7eb8ff","R"],["#ffb8c8","A"],["#a8f0a8","M"]].map(([bg,l],i) => (
                    <div key={i} className="hero-av" style={{ background: bg }}>{l}</div>
                  ))}
                </div>
                <p className="proof-text">
                  <strong>{count}+ students</strong> on the waitlist<br />
                  IIIT-H, DTU, BITS, IIT & more
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Card */}
        <div className="hero-card-wrap" ref={heroCardRef}>
          <div className="micro-badge badge-1">
            <span className="micro-badge-icon">⚡</span>
            +2 credits just earned!
          </div>
          <div className="hero-card">
            <div className="hcard-top">
              <div className="hcard-user">
                <div className="hcard-av">P</div>
                <div>
                  <div className="hcard-name">Priya Sharma</div>
                  <div className="hcard-college">IIIT Hyderabad · ★ 4.9</div>
                </div>
              </div>
              <div className="hcard-badge">● ACTIVE</div>
            </div>
            <div className="hcard-label">Offers</div>
            <div className="hcard-pills">
              {["React.js", "Figma", "UI/UX"].map(s => <span key={s} className="hpill hpill-offer">{s}</span>)}
            </div>
            <div className="hcard-label">Wants</div>
            <div className="hcard-pills">
              {["DSA", "Python"].map(s => <span key={s} className="hpill hpill-want">{s}</span>)}
            </div>
            <div className="hcard-foot">
              <div>
                <div className="hcard-cred">2.0</div>
                <div className="hcard-cred-label">credits / session</div>
              </div>
              <button className="hcard-swap">Swap →</button>
            </div>
          </div>
          <div className="micro-badge badge-2">
            <span className="micro-badge-icon">🔄</span>
            3 active swaps this week
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker-wrap">
        <div className="ticker-track">{tickContent}</div>
      </div>

      {/* MARQUEE */}
      <div className="marquee-section">
        <div className="marquee-row row1">{marqueeContent(false)}</div>
        <div className="marquee-row row2">{marqueeContent(true)}</div>
      </div>

      {/* STATS */}
      <div className="stats-section" style={{ borderBottom: "1px solid var(--border)" }}>
        {[
          { val: "500+", raw: "500+", label: "Students · Phase 1" },
          { val: "30%",  raw: "30%",  label: "Weekly Active Goal" },
          { val: "₹0",   raw: "₹0",   label: "Cost to Start" },
          { val: "∞",    raw: "∞",    label: "Skills Available" },
        ].map((s, i) => (
          <div key={i} className="stat-cell" ref={el => statRefs.current[i] = el}>
            <div className="stat-num" data-val={s.raw}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* HOW IT WORKS */}
      <section className="section hiw-bg" id="hiw">
        <div className="section-inner">
          <div className="sec-tag"><span className="sec-tag-line" /> How It Works</div>
          <h2 className="sec-h2">Four steps to your<br /><em>first swap.</em></h2>
          <p className="sec-desc">No money exchanged. Just skills, time, and trust — all tracked automatically.</p>
          <div className="hiw-grid">
            {STEPS.map((s, i) => (
              <div key={i} className="hiw-card" ref={el => hiwCards.current[i] = el}>
                <div className="hiw-num">{s.num}</div>
                <span className="hiw-icon">{s.icon}</span>
                <div className="hiw-title">{s.title}</div>
                <div className="hiw-text">{s.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES — BENTO GRID */}
      <section className="section" id="features">
        <div className="section-inner">
          <div className="sec-tag"><span className="sec-tag-line" /> Core Features</div>
          <h2 className="sec-h2">Everything you need<br />to <em>swap well.</em></h2>
          <p className="sec-desc">Built specifically for Indian college students — simple, trusted, and actually useful.</p>
          <div className="bento">
            <OTPCard />
            <SwapCard />
            <WalletMiniCard />
            <RatingsCard />
            <MessagingCard />
            <GameCard />
          </div>
        </div>
      </section>

      {/* WALLET */}
      <section className="section" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="section-inner">
          <div className="wallet-sec">
            <div ref={walletInfoRef}>
              <div className="sec-tag"><span className="sec-tag-line" /> Time Credit Wallet</div>
              <h2 className="sec-h2">Your skills have<br /><em>real value.</em></h2>
              <p className="sec-desc" style={{ marginBottom: "2.5rem" }}>
                Teach 1 hour, earn 1 credit. Spend credits to learn anything. Full history, always transparent, always automatic.
              </p>
              <button className="btn-gold" onClick={() => scrollTo("cta")}>Claim Your Wallet →</button>
            </div>
            <div ref={walletRef}>
              <div className="wallet-ui">
                <div className="wallet-head">
                  <div>
                    <div className="wbal-label">Credit Balance</div>
                    <div className="wbal">12.5</div>
                    <div className="wbal-trend">↑ +4.0 credits this week</div>
                  </div>
                  <div>
                    <div className="wbrand">Vinym</div>
                    <div className="wname">Priya S.</div>
                  </div>
                </div>
                <div className="wtx-list">
                  {TXS.map((tx, i) => (
                    <div key={i}>
                      <div className="wtx">
                        <div className="wtx-left">
                          <div className={`wtx-icon-wrap ${tx.type === "earn" ? "wtx-earn-icon" : "wtx-spend-icon"}`}>{tx.icon}</div>
                          <div>
                            <div className="wtx-title">{tx.title}</div>
                            <div className="wtx-sub">{tx.sub}</div>
                          </div>
                        </div>
                        <div className={`wtx-amount ${tx.type === "earn" ? "wtx-earn-amt" : "wtx-spend-amt"}`}>{tx.amount}</div>
                      </div>
                      {i < TXS.length - 1 && <div className="wtx-sep" />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section" id="pricing">
        <div className="section-inner" ref={pricingRef}>
          <div className="sec-tag"><span className="sec-tag-line" /> Pricing</div>
          <h2 className="sec-h2">Start free.<br /><em>Go unlimited.</em></h2>
          <p className="sec-desc">Built for students — always affordable.</p>
          <div className="pricing-grid">
            <div className="plan">
              <div className="plan-tier">Free</div>
              <div className="plan-price">₹0</div>
              <div className="plan-period">forever free</div>
              <ul className="plan-ul">
                {["Limited swaps / month", "Basic profile & listing", "Time credit wallet", "Ratings & reviews", "In-app messaging"].map(f => (
                  <li key={f}><span className="plan-check">✓</span>{f}</li>
                ))}
              </ul>
              <button className="plan-btn plan-btn-free">Start for Free</button>
            </div>
            <div className="plan plan-premium">
              <div className="plan-ribbon">🔥 Most Popular</div>
              <div className="plan-tier">Premium</div>
              <div className="plan-price">₹99</div>
              <div className="plan-period">per month · or ₹199 for all features</div>
              <ul className="plan-ul">
                {["Unlimited swaps", "Priority matching", "Advanced search filters", "Profile boost", "Everything in Free"].map(f => (
                  <li key={f}><span className="plan-check">✓</span>{f}</li>
                ))}
              </ul>
              <button className="plan-btn plan-btn-gold">Go Premium →</button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="cta" ref={ctaRef}>
        <div className="cta-orb" />
        <h2 className="cta-h2">Your campus.<br />Your skills.<br /><em>Zero cost.</em></h2>
        <p className="cta-sub">Join the waitlist. Be first to swap on your campus when we launch. Early access gets 5 free bonus credits.</p>
        {!joined ? (
          <>
            <div className="cta-form">
              <input
                className="cta-input"
                type="email"
                placeholder="your@college.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleJoin()}
              />
              <button className="cta-submit" onClick={handleJoin}>Join Waitlist →</button>
            </div>
            <p className="cta-note">No spam · We only email you on launch day</p>
          </>
        ) : (
          <div className="cta-success">
            <div className="cta-success-icon">🎉</div>
            <h3>You're in!</h3>
            <p>You're #171 on the list. We'll notify you the moment Vinym launches on your campus.</p>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-brand">Vin<span className="nav-logo-accent">ym</span></div>
        <div className="footer-links">
          {["Privacy", "Terms", "Contact", "Twitter", "Instagram"].map(l => (
            <a key={l} href="#">{l}</a>
          ))}
        </div>
        <div className="footer-copy">© 2026 Vinym · Made by Prithvi Singh</div>
      </footer>
    </>
  );
}