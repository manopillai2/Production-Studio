import * as THREE from "three";
const { Manger58Beast } = await import('file:///C:/Users/manop/OneDrive/Desktop/Projects/Bunny%20Meadow/client/src/engine/Manger58Beast.js');
for (const k of ['cow','lamb']) { const b = await Manger58Beast.create(k); b.setState({x:0,z:0,heading:0,ground:()=>0}); b.pose(1); b.group.updateMatrixWorld(true);
 const bx = new THREE.Box3().setFromObject(b.group); console.log(k, bx.min.toArray().map(v=>v.toFixed(3)), bx.max.toArray().map(v=>v.toFixed(3)), 'head', b.headPoint.toArray().map(v=>v.toFixed(3)), 'nose', b.nosePoint.toArray().map(v=>v.toFixed(3)));
 const B=b.beast; console.log(' legs', Object.keys(B.legs), 'skin', B.skinMesh?.geometry.attributes.position.count); }
