import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function batchDeviceMeshes(group: THREE.Group) {
  const batches = new Map<THREE.Material, THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]>();
  for (const child of group.children) {
    if (!(child instanceof THREE.Mesh) || child instanceof THREE.InstancedMesh || Array.isArray(child.material)) continue;
    const batch = batches.get(child.material);
    if (batch) batch.push(child);
    else batches.set(child.material, [child]);
  }

  for (const [material, meshes] of batches) {
    if (meshes.length < 2) continue;
    const geometries = meshes.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      return geometry.applyMatrix4(mesh.matrix);
    });
    const geometry = mergeGeometries(geometries);
    geometries.forEach((source) => source.dispose());
    if (!geometry) throw new Error("Unable to batch device geometry");
    const batch = new THREE.Mesh(geometry, material);
    batch.castShadow = meshes.some((mesh) => mesh.castShadow);
    batch.receiveShadow = meshes.some((mesh) => mesh.receiveShadow);
    meshes.forEach((mesh) => group.remove(mesh));
    new Set(meshes.map((mesh) => mesh.geometry)).forEach((source) => source.dispose());
    group.add(batch);
  }
}
