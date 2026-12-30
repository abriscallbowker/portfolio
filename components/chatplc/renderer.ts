import * as THREE from "three";
import {createChatPLCDevice} from "./chatplc-device";
import {createDeviceStudio} from "./device-studio";
import icon from "./icon.svg";
import wordmark from "./wordmark.webp";

// Share the model, decals and studio lighting across both camera views.
export async function createDeviceScene(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {alpha: true, antialias: true});
  if (!context) return null;

  const loader = new THREE.TextureLoader();
  const [mark, label] = await Promise.all([
    loader.loadAsync(icon.src),
    loader.loadAsync(wordmark.src),
  ]);
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha: true, antialias: true});
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const {caseGroup, dimensions, materials, textures, frontMark, sideWordmark, ethernetSocket} = createChatPLCDevice();
  for (const [map, position, width, height, rotation] of [
    [mark, frontMark, 0.4, 0.4, 0],
    [label, sideWordmark, 1.09, 0.27, Math.PI / 2],
  ] as const) {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const material = new THREE.MeshStandardMaterial({
      map, color: 0x555350, metalness: 0.52, roughness: 0.48,
      transparent: true, depthWrite: false,
    });
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    decal.position.copy(position);
    decal.rotation.y = rotation;
    caseGroup.add(decal);
    materials.push(material);
  }
  scene.add(caseGroup);
  const studio = createDeviceStudio({renderer, scene, dimensions});

  return {
    renderer, scene, caseGroup, materials, ethernetSocket, studio,
    dispose() {
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
      [...textures, mark, label].forEach((t) => t.dispose());
      studio.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

// Share one canvas between the carousel and gallery cover.
export async function createDeviceRenderer() {
  const canvas = document.createElement("canvas");
  const device = await createDeviceScene(canvas);
  if (!device) return null;
  const {renderer, scene, caseGroup, studio} = device;
  const camera = new THREE.PerspectiveCamera(10, 0.75, 0.1, 500);
  camera.position.set(0, 3, 32);
  camera.lookAt(0, 0, 0);

  function draw(host: HTMLElement, angle = 0) {
    if (canvas.parentElement === host && caseGroup.rotation.y === angle) return;
    if (canvas.parentElement !== host) host.append(canvas);
    // Match the gallery at rest and use a smaller buffer while turning.
    const width = angle === 0 ? 768 : 384;
    if (canvas.width !== width) renderer.setSize(width, width * 4 / 3, false);

    caseGroup.rotation.y = angle;
    studio.contactShadow.rotation.y = angle;
    renderer.render(scene, camera);
  }

  function lost() {
    canvas.hidden = true;
  }
  function restored() {
    canvas.hidden = false;
    renderer.render(scene, camera);
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  return {
    draw,
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      canvas.remove();
      device.dispose();
    },
  };
}

export type DeviceRenderer = Awaited<ReturnType<typeof createDeviceRenderer>>;
