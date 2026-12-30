import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { batchDeviceMeshes } from "./batch-device-meshes";

export function createChatPLCDevice() {
  const width = 1.5;
  const height = 4.6;
  const depth = 2.7;
  const frontFace = depth / 2;
  const rearFace = -frontFace;
  const sideFace = width / 2;
  const caseGroup = new THREE.Group();

  const grain = new Uint8Array(128 * 128);
  for (let index = 0; index < grain.length; index++) {
    grain[index] = (Math.imul(index + 1, 0x9e3779b1) ^ (index << 18)) >>> 24;
  }
  const finish = new THREE.DataTexture(grain, 128, 128, THREE.RedFormat);
  finish.wrapS = finish.wrapT = THREE.RepeatWrapping;
  finish.repeat.set(3, 3);
  finish.magFilter = THREE.LinearFilter;
  finish.minFilter = THREE.LinearMipmapLinearFilter;
  finish.generateMipmaps = true;
  finish.needsUpdate = true;

  const shell = new THREE.MeshStandardMaterial({
    color: 0xb4b3b0,
    metalness: 0.54,
    roughness: 0.43,
  });
  const panel = shell.clone();
  panel.color.set(0xa7a6a3);
  panel.bumpMap = finish;
  panel.bumpScale = 0.006;
  const trim = shell.clone();
  trim.color.set(0xbdbbb6);
  trim.metalness = 0.7;
  trim.roughness = 0.32;
  const gasket = new THREE.MeshStandardMaterial({ color: 0x4b4946, roughness: 0.64 });
  const recess = new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.53 });
  const grille = new THREE.MeshStandardMaterial({ color: 0x5b5854, metalness: 0.5, roughness: 0.53 });
  const contacts = new THREE.MeshStandardMaterial({ color: 0xa29a7c, metalness: 0.62, roughness: 0.32 });

  function addMesh(geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    caseGroup.add(mesh);
    return mesh;
  }

  function roundedRectangle(path: THREE.Path, width: number, height: number, radius: number, centreX = 0, centreY = 0) {
    const left = centreX - width / 2;
    const right = centreX + width / 2;
    const bottom = centreY - height / 2;
    const top = centreY + height / 2;
    path.moveTo(left + radius, bottom);
    path.lineTo(right - radius, bottom);
    path.quadraticCurveTo(right, bottom, right, bottom + radius);
    path.lineTo(right, top - radius);
    path.quadraticCurveTo(right, top, right - radius, top);
    path.lineTo(left + radius, top);
    path.quadraticCurveTo(left, top, left, top - radius);
    path.lineTo(left, bottom + radius);
    path.quadraticCurveTo(left, bottom, left + radius, bottom);
    path.closePath();
  }

  function extrude(shape: THREE.Shape, depth: number, bevel: number) {
    return new THREE.ExtrudeGeometry(shape, {
      depth,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
      curveSegments: 8,
    });
  }

  addMesh(new RoundedBoxGeometry(width - 0.14, height - 0.17, depth - 0.51, 3, 0.07), shell, 0, 0, 0.02);
  for (const y of [-2.25, 2.25]) {
    addMesh(new RoundedBoxGeometry(width, 0.10, depth, 3, 0.04), trim, 0, y, 0);
  }
  addMesh(new RoundedBoxGeometry(width - 0.12, 0.045, depth - 0.12, 2, 0.02), gasket, 0, -2.31, 0);
  addMesh(new RoundedBoxGeometry(0.08, height - 0.17, depth - 0.06, 3, 0.035), shell, -sideFace + 0.04, 0, 0);

  const rear = new THREE.Shape();
  roundedRectangle(rear, width - 0.09, height - 0.24, 0.035);
  const socketBack = rearFace + 0.225;
  const powerInlet = new THREE.Path();
  powerInlet.moveTo(-0.27, -1.76);
  powerInlet.lineTo(0.27, -1.76);
  powerInlet.lineTo(0.27, -1.49);
  powerInlet.lineTo(0.19, -1.41);
  powerInlet.lineTo(-0.19, -1.41);
  powerInlet.lineTo(-0.27, -1.49);
  powerInlet.closePath();
  rear.holes.push(powerInlet);
  const powerHousing = new THREE.Shape();
  roundedRectangle(powerHousing, 0.61, 0.42, 0.033, 0, -1.585);
  powerHousing.holes.push(powerInlet);
  addMesh(extrude(powerHousing, 0.19, 0.008), recess, 0, 0, socketBack).rotation.y = Math.PI;
  addMesh(new RoundedBoxGeometry(0.60, 0.41, 0.032, 2, 0.012), recess, 0, -1.585, socketBack);
  for (const [x, y] of [[-0.135, -1.65], [0, -1.51], [0.135, -1.65]]) {
    addMesh(new RoundedBoxGeometry(0.024, 0.066, 0.11, 2, 0.004), contacts, x, y, socketBack - 0.065);
  }

  const ethernetSocket = new THREE.Vector3(0.28, -0.785, socketBack - 0.04);
  for (const x of [-ethernetSocket.x, ethernetSocket.x]) {
    const ethernetCutout = new THREE.Path();
    roundedRectangle(ethernetCutout, 0.37, 0.30, 0.014, x, -0.81);
    rear.holes.push(ethernetCutout);
    const ethernetOpening = new THREE.Path();
    ethernetOpening.moveTo(x - 0.155, -0.68);
    ethernetOpening.lineTo(x + 0.155, -0.68);
    ethernetOpening.lineTo(x + 0.155, -0.89);
    ethernetOpening.lineTo(x + 0.083, -0.89);
    ethernetOpening.lineTo(x + 0.083, -0.94);
    ethernetOpening.lineTo(x - 0.083, -0.94);
    ethernetOpening.lineTo(x - 0.083, -0.89);
    ethernetOpening.lineTo(x - 0.155, -0.89);
    ethernetOpening.closePath();
    const ethernetShield = new THREE.Shape();
    roundedRectangle(ethernetShield, 0.40, 0.32, 0.02, x, -0.81);
    ethernetShield.holes.push(ethernetOpening);
    addMesh(extrude(ethernetShield, 0.025, 0.005), trim, 0, 0, rearFace + 0.052).rotation.y = Math.PI;
    addMesh(extrude(ethernetShield, 0.17, 0.002), gasket, 0, 0, socketBack).rotation.y = Math.PI;
    addMesh(new RoundedBoxGeometry(0.39, 0.31, 0.034, 2, 0.012), recess, x, -0.81, socketBack);
    for (let contact = 0; contact < 8; contact++) {
      addMesh(new THREE.BoxGeometry(0.012, 0.012, 0.096), contacts, x + (contact - 3.5) * 0.031, -0.706, socketBack - 0.06).rotation.x = 0.30;
    }
  }

  const hdmiPort = new THREE.Path();
  hdmiPort.moveTo(-0.19, -0.19);
  hdmiPort.lineTo(0.19, -0.19);
  hdmiPort.lineTo(0.19, -0.26);
  hdmiPort.lineTo(0.14, -0.31);
  hdmiPort.lineTo(-0.14, -0.31);
  hdmiPort.lineTo(-0.19, -0.26);
  hdmiPort.closePath();
  rear.holes.push(hdmiPort);
  addMesh(new RoundedBoxGeometry(0.42, 0.16, 0.035, 2, 0.01), recess, 0, -0.25, rearFace + 0.089);
  addMesh(new THREE.BoxGeometry(0.27, 0.024, 0.06), gasket, 0, -0.24, rearFace + 0.049);

  const grilleCentre = 0.99;
  const grilleCutout = new THREE.Path();
  roundedRectangle(grilleCutout, 1.14, 1.96, 0.055, 0, grilleCentre);
  rear.holes.push(grilleCutout);
  const rearGrille = new THREE.Shape();
  roundedRectangle(rearGrille, 1.18, 2.0, 0.055, 0, grilleCentre);
  for (let row = 0; row < 24; row++) {
    for (let column = 0; column < 14; column++) {
      const x = (column - 6.5 + (row % 2) * 0.5) * 0.075;
      const y = grilleCentre + (row - 11.5) * 0.076;
      const perforation = new THREE.Path();
      perforation.absarc(x, y, 0.023, 0, Math.PI * 2, true);
      rearGrille.holes.push(perforation);
    }
  }
  addMesh(new THREE.ExtrudeGeometry(rearGrille, {
    depth: 0.018,
    bevelEnabled: false,
    curveSegments: 3,
  }), grille, 0, 0, rearFace + 0.035).rotation.y = Math.PI;
  addMesh(new RoundedBoxGeometry(1.18, 2.0, 0.04, 2, 0.02), recess, 0, grilleCentre, rearFace + 0.13);
  addMesh(extrude(rear, 0.035, 0.007), panel, 0, 0, rearFace + 0.042).rotation.y = Math.PI;

  const face = new THREE.Shape();
  roundedRectangle(face, width - 0.065, height - 0.23, 0.045);
  const ventCentres = [-1.84, 1.84];
  for (const y of ventCentres) {
    const opening = new THREE.Path();
    roundedRectangle(opening, 1.18, 0.34, 0.16, 0, y);
    face.holes.push(opening);
    addMesh(new RoundedBoxGeometry(1.27, 0.44, 0.14, 3, 0.066), recess, 0, y, frontFace - 0.25);
    const rim = new THREE.Shape();
    roundedRectangle(rim, 1.22, 0.38, 0.18, 0, y);
    const rimOpening = new THREE.Path();
    roundedRectangle(rimOpening, 1.17, 0.33, 0.16, 0, y);
    rim.holes.push(rimOpening);
    addMesh(extrude(rim, 0.01, 0.005), trim, 0, 0, frontFace - 0.006);
    for (let column = 0; column < 18; column++) {
      addMesh(new THREE.BoxGeometry(0.023, 0.025, 0.009), grille, (column - 8.5) * 0.055, y - 0.11, frontFace - 0.16);
    }
  }
  addMesh(extrude(face, 0.12, 0.015), panel, 0, 0, frontFace - 0.135);

  const side = new THREE.Shape();
  roundedRectangle(side, depth - 0.045, height - 0.18, 0.04);
  const sideVent = new THREE.Path();
  const sideVentCentre = -frontFace + 0.17;
  roundedRectangle(sideVent, 0.065, 4.06, 0.032, sideVentCentre);
  side.holes.push(sideVent);
  addMesh(extrude(side, 0.065, 0.012), shell, sideFace - 0.077, 0, 0).rotation.y = Math.PI / 2;
  addMesh(new RoundedBoxGeometry(0.065, 4.12, 0.095, 2, 0.025), recess, sideFace - 0.11, 0, -sideVentCentre);
  for (let row = 0; row < 57; row++) {
    addMesh(new THREE.BoxGeometry(0.01, 0.012, 0.057), grille, sideFace - 0.065, (row - 28) * 0.07, -sideVentCentre);
  }

  const panelOutline = new THREE.Shape();
  roundedRectangle(panelOutline, 2.13, 3.88, 0.29);
  addMesh(extrude(panelOutline, 0.015, 0.018), gasket, sideFace - 0.008, -0.04, -0.15).rotation.y = Math.PI / 2;
  const sidePanel = new THREE.Shape();
  roundedRectangle(sidePanel, 2.10, 3.85, 0.28);
  addMesh(extrude(sidePanel, 0.025, 0.012), panel, sideFace - 0.003, -0.04, -0.15).rotation.y = Math.PI / 2;

  batchDeviceMeshes(caseGroup);

  return {
    caseGroup,
    dimensions: { width, height, depth },
    ethernetSocket,
    frontMark: new THREE.Vector3(0, -1.43, frontFace + 0.005),
    sideWordmark: new THREE.Vector3(sideFace + 0.037, -0.04, -0.15),
    materials: [shell, panel, trim, gasket, recess, grille, contacts],
    textures: [finish],
  };
}
