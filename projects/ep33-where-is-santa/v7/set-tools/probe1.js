(async () => {
  const sc = await (await fetch('/api/episodes/42/scene')).json(); const A = Object.fromEntries(sc.assets.map((a) => [a.name, a])); const names = Object.keys(A);
  const st = window.__sceneEngine.glow; const bones = []; st.actors.mommy.obj.traverse((o) => { if (o.isBone) bones.push(o.name); });
  const bk = []; st.actors.girl.obj.traverse((o) => { if (o.isBone) bk.push(o.name); });
  return { names, mommyBones: bones.length, mb: bones.slice(0, 70).join(','), girlBones: bk.length, gb: bk.slice(0, 30).join(','), kit: A['Christmas Kitten']?.clips?.map((c) => c.category + ':' + c.url), kitModel: A['Christmas Kitten']?.model_url };
})()
