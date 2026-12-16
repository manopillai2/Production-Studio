const out = {};
for (const [n, A] of Object.entries(S.actors)) { const r = (x) => +x.toFixed(3);
  out[n] = { h: A.height, headHalf: r(A.headHalf), belly: r(A.belly), shX: r(A.shoulderX), shY: r(A.shoulderY), arm: r(A.arm), hipX: r(A.hipX), jointY: r(A.jointY), thigh: r(A.thigh), shin: r(A.shin), ankle: r(A.ankle), maxX: r(Math.max(...A.body.band.map(b=>b.x))), maxF: r(Math.max(...A.body.band.map(b=>b.f))), maxB: r(Math.max(...A.body.band.map(b=>b.b))) }; }
return out;
