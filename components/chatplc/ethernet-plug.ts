import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { batchDeviceMeshes } from "./batch-device-meshes";

export function createEthernetPlug() {
  const plug = new THREE.Group();
  const jacket = new THREE.MeshStandardMaterial({ color: 0x255baf, roughness: 0.52 });
  const moulding = new THREE.MeshStandardMaterial({ color: 0x3476cf, roughness: 0.42 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xeeb653, metalness: 0.84, roughness: 0.27 });
  const plastic = new THREE.MeshPhysicalMaterial({
    color: 0xd6e6f2, roughness: 0.16, clearcoat: 0.7,
    transparent: true, opacity: 0.45, depthWrite: false,
  });

  const housing = new THREE.Mesh(new RoundedBoxGeometry(0.29, 0.19, 0.5, 3, 0.012), plastic);
  housing.position.z = -0.25;
  plug.add(housing);
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.026, 0.36, 2, 0.009), plastic);
  latch.position.set(0, -0.135, -0.265);
  latch.rotation.x = -0.25;
  plug.add(latch);

  const wireColours = [0xffdfbd, 0xe9701b, 0xd6e5c2, 0x2160b8, 0xc6defc, 0x219057, 0xe4d4bf, 0x763f23];
  const wires = wireColours.map((color, index) => {
    const x = (index - 3.5) * 0.031;
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.055, 0.14), gold);
    pin.position.set(x, 0.069, -0.083);
    const insulation = new THREE.MeshStandardMaterial({ color });
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.41, 8), insulation);
    wire.rotation.x = Math.PI / 2;
    wire.position.set(x, 0.025, -0.3);
    plug.add(pin, wire);
    return insulation;
  });

  const boot = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.275, 0.37, 4, 0.05), moulding);
  boot.position.z = -0.61;
  plug.add(boot);
  for (let index = 0; index < 6; index++) {
    const radius = 0.135 - index * 0.009;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.026, 10, 32), moulding);
    rib.position.z = -0.79 - index * 0.066;
    plug.add(rib);
  }
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.7),
    new THREE.Vector3(0, 0, -1.2),
    new THREE.Vector3(0.12, -0.09, -1.95),
    new THREE.Vector3(1.2, -0.6, -3.2),
    new THREE.Vector3(6, -1.35, -4.5),
    new THREE.Vector3(14, -1.35, -10.5),
  ]);
  plug.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.079, 20), jacket));
  batchDeviceMeshes(plug);
  return { plug, materials: [jacket, moulding, gold, plastic, ...wires] };
}
