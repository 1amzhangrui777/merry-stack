// Cut-paper puppet. The caller owns the clock and the entrance/exit motion.
// All the paths are static dies. Only their pivots and the paper layers move.
const penguinCuts = new Map();
function drawPenguin(ctx, action, x, y, size, phase, reduced) {
  if (!(size > 0)) return;
  const poses = {clap:.5, dance:.25, peek:.82, catch:1, sleigh:1, wave:1};
  const t = reduced ? poses[action] : Math.min(1, Math.max(0, phase));
  const {sin, PI} = Math;
  const ease = (from, to) => {
    const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return u*u*(3 - 2*u);
  };
  const black = '#171b29', cream = '#fff7e8', rose = '#ff9981', lemon = '#ffdb6b';

  function path(d) {
    if (!penguinCuts.has(d)) penguinCuts.set(d, new Path2D(d));
    return penguinCuts.get(d);
  }
  function cut(d, paper, depth = 0) {
    const p = path(d);
    if (depth) {
      ctx.save();
      ctx.translate(depth*.46, depth);
      ctx.fillStyle = 'rgba(37,17,38,.21)';
      ctx.fill(p);
      ctx.restore();
    }
    ctx.fillStyle = paper;
    ctx.fill(p);
  }
  function seam(d, color, weight) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke(path(d));
  }
  function oval(cx, cy, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, 2*PI);
    ctx.fill();
  }
  function shade(a, b, light, dark) {
    const g = ctx.createLinearGradient(0, a, 0, b);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    return g;
  }
  function pivot(cx, cy, angle = 0, sx = 1, sy = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(sx, sy);
  }
  function foot(cx, cy, side, tilt) {
    pivot(cx, cy, tilt, side);
    cut('M-6 -5 Q0 -10 10 -4 C20 3 17 5 9 5 H-4 Q-10 3 -6 -5Z',
        shade(-6, 5, '#ffc45d', '#ee8519'), .7);
    ctx.restore();
  }
  function wing(cx, cy, side, angle, length, width = 1) {
    pivot(cx, cy, 0, side, 1);
    ctx.rotate(angle);
    ctx.scale(length/40, width);
    cut('M-5 -6 C1 -11 27 -10 38 -3 C46 2 24 11 8 10 Q-9 9 -5 -6Z',
        shade(-10, 9, '#383849', '#151722'), 1.8);
    seam('M1 -8 Q21 -11 36 -4', '#ffffff1f', 1.2);
    ctx.restore();
  }
  function tails(flap, long = 1) {
    pivot(-12, 47, flap, long);
    cut('M3 1 C-13 5 -22 16 -41 12 L-38 24 Q-14 27 8 6Z', '#a41129', 1.7);
    cut('M4 -3 C-11 -2 -24 6 -43 3 L-41 14 Q-18 20 6 4Z',
        shade(-2, 15, '#ff5141', '#ca1027'), 1.4);
    seam('M-39 5 Q-24 8 -10 2', '#ff75604d', 1.2);
    seam('M-42 5 L-46 4 M-42 9 L-46 9 M-41 13 L-45 13', '#db1e2f', 1.8);
    ctx.restore();
  }
  function coat(side) {
    cut('M-20 37 C-22 44 -33 59 -31 74 Q-30 95 -1 95 C35 95 39 69 23 43 L16 34Z',
        shade(36, 94, '#353443', '#101222'), 1.3);
    pivot(side ? 7 : 1, 0, 0, side ? .91 : 1);
    cut('M-11 44 C-31 68 -25 93 0 93 C29 93 26 60 12 43Z',
        shade(47, 92, '#f5d4bd', cream));
    ctx.restore();
  }
  function collar() {
    cut('M-23 42 Q-9 47 22 36 Q28 40 26 48 Q-2 60 -25 54 Q-31 47 -23 42Z',
        shade(39, 54, '#ff4334', '#ba1126'), 2.1);
    seam('M-23 45 Q-7 50 21 39', '#ff827361', 1.5);
  }
  function hat(angle) {
    pivot(0, 12, angle);
    cut('M-22 0 Q-29 -19 -38 -12 Q-26 -35 -4 -26 C8 -21 18 -13 21 -3Z',
        shade(-25, 0, '#ff5943', '#bd1225'), 1);
    cut('M-22 0 Q-24 -13 -14 -20 Q-17 -10 -8 1Z', '#aa112682');
    cut('M-24 -5 Q0 -13 23 -8 Q30 -6 24 2 Q1 -2 -22 5 Q-29 1 -24 -5Z',
        shade(-8, 4, '#ffffff', '#ffe7cc'), 1.6);
    oval(-36, -11, 7.3, 7.3, '#ffe6d4');
    oval(-37, -12, 6.5, 6.5, cream);
    ctx.restore();
  }
  function head(side, tilt, emotion, nod = 0, cap = null) {
    pivot(side ? -4 : 0, 28 + nod, tilt);
    ctx.translate(0, -28);
    oval(0, 28, 26.4, 24.8, shade(4, 48, '#373845', '#171623'));
    if (side) {
      cut('M-11 38 C-20 18 2 5 13 14 C20 11 26 20 26 29 Q24 46 3 47 Q-7 46 -11 38Z', cream);
      oval(-1, 33, 5.8, 4.2, '#ffad93');
      seam('M-2 26 Q3 17 10 24', black, 3);
      cut('M15 27 Q21 17 32 22 Q27 39 16 32Z', '#d66013', 1);
      cut('M16 27 L31 22 Q27 34 20 32Z', '#8a2921');
      cut('M15 27 Q21 16 32 22 L20 28Z', '#ffae20');
      cut('M17 32 Q22 34 29 30 Q24 38 17 34Z', '#ff9c1d');
    } else {
      cut('M0 16 C-14 2 -26 22 -20 34 Q-16 48 0 48 Q16 48 20 34 C26 22 14 2 0 16Z', cream);
      for (const dir of [-1,1]) {
        pivot(0, 0, 0, dir);
        oval(14, 33, 4.7, 3.1, rose);
        if (emotion === 'happy') seam('M5 26 Q9 19 14 26', black, 2.9);
        else if (emotion === 'closed' || (emotion === 'peek' && dir < 0))
          seam('M5 25 Q9 30 14 26', black, 2.6);
        else {
          oval(10, 26, 3.3, 4.6, black);
          oval(9, 24, 1.1, 1.3, '#ffffff');
        }
        ctx.restore();
      }
      cut('M-7 31 L0 28 L7 31 Q0 42 -7 31Z', '#c95418');
      cut('M-7 31 Q0 23 7 31 Q0 35 -7 31Z', '#ffac20');
    }
    if (cap !== null) hat(cap);
    ctx.restore();
  }
  function present() {
    // The tag travels with the gift, including the little bounce on contact.
    const drop = 1 - ease(0,.35), settle = sin(ease(.35,.72)*PI);
    pivot(drop*12, 69 - 30*drop + 5*settle, .3*drop - .055);
    cut('M-21 -13 H21 V15 H-21Z', shade(-13, 15, '#117568', '#06493f'), 1.9);
    cut('M-23 -16 H23 V-8 H-23Z', '#169483', 1.5);
    seam('M-20 -8 L-14 -16 M-11 -8 L-5 -16 M6 -8 L12 -16 M15 -8 L21 -16', '#a6debd', 2.4);
    cut('M-4 -16 H4 V15 H-4Z', '#f63634');
    seam('M0 -16 C-23 -17 -13 -30 0 -16 C18 -30 19 -16 0 -16', '#e32029', 3.5);
    cut('M0 -9 L3 -3 L10 -2 L5 3 L6 10 L0 7 L-6 10 L-5 3 L-10 -2 L-3 -3Z',
        shade(-9, 10, '#fff294', '#ffb317'), 1.5);
    cut('M0 -9 L0 1 L-10 -2 L-3 -3Z', '#fff2b1');
    ctx.restore();
  }
  function sleigh() {
    const wave = action === 'wave', reaching = wave ? ease(0,.32) : 0;
    const waving = wave ? ease(.32,1) : 0;
    const glide = wave ? 0 : sin(PI*t);
    const bob = wave ? sin(waving*2*PI) : sin(2*PI*t);
    const runner = 'M-43 85 L-51 97 M-15 86 L-22 97 M22 86 L29 97 M46 84 L53 97 M-59 80 C-62 65 -75 81 -65 91 Q-60 97 -46 97 H57 Q69 97 69 89';
    seam(runner, '#b95c13', 5.6);
    seam(runner, '#ffbf41', 3.4);
    cut('M-57 60 Q-36 65 5 61 Q32 34 61 45 L48 76 H-48Z', '#8c1630');
    pivot(1, 16 + 2*bob, -.045*glide, -.78, .76);
    tails(.35 + .24*glide + .09*bob, 1.56);
    coat(true);
    head(true, -.15 - .18*(wave ? 1 : ease(.03,.94)) + .14*waving, 'happy', 0, .35 - .29*reaching);
    collar();
    // Lift the outside flipper to the hat, then wave from the shoulder.
    const rest = .13 + .2*glide;
    const angle = rest - 1.47*reaching + .36*waving + .37*sin(waving*3*PI);
    wing(-19, 52, -1, angle, 45 + 6*reaching, 1.04);
    wing(20, 57, 1, -.68 - .16*glide, 34);
    foot(27, 79, 1, -.75);
    ctx.restore();
    const side = 'M-61 60 Q-61 48 -51 50 C-34 51 -55 73 -17 73 C16 73 13 43 45 42 Q63 41 65 51 Q53 52 52 65 Q52 85 35 85 H-34 Q-52 85 -52 64 Q-52 56 -61 60Z';
    cut(side, shade(44, 86, '#ed3936', '#a60b21'), 2);
    seam(side, '#ffc35c', 3.2);
    for (let i=0;i<3;i++) {
      pivot(34, 64, i*PI/3);
      seam('M0 -12 V12 M-3 -9 L0 -6 L3 -9 M-3 9 L0 6 L3 9', '#fff1c3', 1.7);
      ctx.restore();
    }
    for (let i=0;i<4;i++) oval(-31 + i*13, 79 - (i===3?3:0), 1.5, 1.5, lemon);
  }

  ctx.save();
  ctx.translate(x, y - size);
  ctx.scale(size/100, size/100);
  ctx.lineCap = ctx.lineJoin = 'round';
  const riding = action === 'sleigh' || action === 'wave';
  oval(0, 97, riding ? 67 : 32, 3, '#24335632');
  if (riding) {
    sleigh();
  } else {
    const clap = action === 'clap', peek = action === 'peek', dance = action === 'dance';
    const beat = dance ? sin(2*PI*t) : 0;
    const contact = clap ? sin(PI*t)**2 : 0;
    const nod = action === 'catch' ? sin(PI*ease(.19,.87)) : 0;
    const peekOpen = peek ? ease(.53,.82) : 0;
    for (const dir of [-1,1]) {
      const lift = Math.max(0, -dir*beat);
      foot(dir*(12 + 11*lift), 94 - 10*lift, clap ? 1 : dir, -.48*dir*lift);
    }
    pivot(0, 91 - 3*beat*beat - 2*contact, .13*beat);
    ctx.translate(0,-91);
    tails((clap ? -.04 : .15) + .21*beat + .1*contact);
    if (clap) wing(19, 58, 1, -.87 - .20*contact, 37);
    coat(clap);
    const expression = dance || (action === 'catch' && t > .71) ? 'happy'
      : peek ? (peekOpen > .32 ? 'peek' : 'closed') : nod > .35 ? 'closed' : 'watch';
    head(clap, clap ? -.25 - .09*contact : .1*beat + .12*peekOpen, expression, 5*nod);
    collar();
    if (clap) {
      wing(-13, 61, 1, -.09 - .60*contact, 54);
      pivot(37, 16, -.1, .74 + .26*contact, .74 + .26*contact);
      cut('M-3 -3 L-4 -13 L1 -13 L0 -3Z M4 -3 L9 -13 L14 -10 L7 -1Z M10 2 L21 -2 L22 3 L11 5Z', '#ffba21', .65);
      ctx.restore();
    } else if (dance) {
      for (const dir of [-1, 1]) {
        wing(dir*21, 55, dir, -.48 - dir*beat*.72, 32);
        const radius = .64 + .3*beat*dir;
        pivot(dir*39, 20 - 5*beat*dir, 0, radius, radius);
        cut('M0 -8 Q1 -1 7 0 Q1 1 0 8 Q-1 1 -7 0 Q-1 -1 0 -8Z', '#ffbf28');
        ctx.restore();
      }
    } else if (peek) {
      const close = ease(0,.11);
      wing(-21, 56, 1, -.68 - .50*close, 42, 1.12);
      wing(21, 56, -1, -.68 - .50*close + .53*peekOpen, 42 - 8*peekOpen, 1.12);
    } else {
      present();
      const hug = ease(.08,.46);
      for (const dir of [-1,1]) wing(dir*25, 58, -dir, -.80 + 1.43*hug, 21, .82);
    }
    ctx.restore();
  }
  ctx.restore();
}
