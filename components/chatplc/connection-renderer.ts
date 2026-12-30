import * as THREE from "three";
import {createDeviceScene} from "./renderer";
import {createEthernetPlug} from "./ethernet-plug";

// The camera move and plug travel match the TownSquare "Connect the Device" tab.
export async function createConnectionRenderer(canvas: HTMLCanvasElement) {
  const device = await createDeviceScene(canvas);
  if (!device) return null;
  const {renderer, scene, caseGroup, studio, ethernetSocket} = device;
  const cable = createEthernetPlug();
  caseGroup.add(cable.plug);
  device.materials.push(...cable.materials);
  caseGroup.traverse((child) => {
    if (child instanceof THREE.Mesh) child.castShadow = true;
  });

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  const start = new THREE.Vector3(6, 3.4, 9.8);
  camera.position.copy(start);
  camera.lookAt(0, 0, 0);
  const rearAngle = Math.PI - 0.1;
  const closeUp = ethernetSocket.clone().applyAxisAngle(camera.up, rearAngle)
    .addScaledVector(start, 0.5)
    .addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), -0.65);

  const {smootherstep} = THREE.MathUtils;
  return {
    resize(width: number, height: number) {
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.zoom = Math.min(1.18, camera.aspect * 1.66);
      camera.updateProjectionMatrix();
      const ratio = Math.min(window.devicePixelRatio, Math.sqrt(3_200_000 / (width * height)));
      renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false);
    },
    draw(seconds: number) {
      const turn = smootherstep(seconds, 1.35, 2.95);
      const focus = smootherstep(seconds, 2.3, 3.35);
      const approach = smootherstep(seconds, 3, 4.1);
      const insert = smootherstep(seconds, 4.1, 4.5);
      caseGroup.rotation.y = rearAngle * turn;
      studio.contactShadow.rotation.y = caseGroup.rotation.y;
      camera.position.lerpVectors(start, closeUp, focus);
      cable.plug.visible = focus > 0.6;
      cable.plug.position.copy(ethernetSocket);
      cable.plug.position.z -= 7 * (1 - approach) + 0.45 * (1 - insert);
      renderer.render(scene, camera);
    },
    dispose: device.dispose,
  };
}
