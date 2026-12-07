(()=>{const G=window.__sceneEngine.glow;const c=G.story.cast;const o={};for(const n of ['girl','boy','mommy'])o[n]=c[n].moves.filter(x=>x.t1>30&&x.t0<42).map(x=>JSON.stringify(x));return o})()
