import * as THREE from "three";

export function createDeviceStudio({
  renderer,
  scene,
  dimensions,
}: {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  dimensions: { width: number; height: number; depth: number };
}) {
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const context = shadowCanvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the case shadow");

  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x2b2b2b);
  const softboxes = [
    { position: [1, 6, 4], size: [5, 4], intensity: 5.5 },
    { position: [-4, 3, 0], size: [3, 7], intensity: 4.5 },
    { position: [5, 1, -3], size: [4, 6], intensity: 2.6 },
  ];
  for (const { position, size, intensity } of softboxes) {
    const softbox = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(intensity) }),
    );
    softbox.position.set(position[0], position[1], position[2]);
    softbox.lookAt(0, 0, 0);
    studio.add(softbox);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, 0.06, 0.1, 30, { size: 128 });
  scene.environment = environment.texture;
  scene.environmentIntensity = 1.1;
  studio.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
  generator.dispose();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x545456, 1.25));
  const key = new THREE.DirectionalLight(0xfff9f1, 1.6);
  key.position.set(-2, 10, 2);
  key.castShadow = true;
  key.shadow.camera.left = key.shadow.camera.bottom = -4;
  key.shadow.camera.right = key.shadow.camera.top = 4;
  key.shadow.camera.far = 20;
  key.shadow.mapSize.set(512, 512);
  key.shadow.normalBias = 0.018;
  key.shadow.radius = 7;
  scene.add(key);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const floorMaterial = new THREE.ShadowMaterial({ opacity: 0.14, depthWrite: false });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -dimensions.height / 2 - 0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  const shadowGradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  shadowGradient.addColorStop(0, "rgba(0, 0, 0, 0.44)");
  shadowGradient.addColorStop(0.45, "rgba(0, 0, 0, 0.23)");
  shadowGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = shadowGradient;
  context.fillRect(0, 0, 128, 128);
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    opacity: 0.65,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(dimensions.width + 1.7, dimensions.depth + 1.4),
    shadowMaterial,
  );
  contactShadow.rotation.set(-Math.PI / 2, 0, 0, "YXZ");
  contactShadow.position.y = -dimensions.height / 2 - 0.035;
  scene.add(contactShadow);

  return {
    contactShadow,
    dispose() {
      environment.dispose();
      shadowTexture.dispose();
      shadowMaterial.dispose();
      floorMaterial.dispose();
      key.shadow.dispose();
    },
  };
}
