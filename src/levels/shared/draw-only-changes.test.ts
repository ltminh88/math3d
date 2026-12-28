// A still scene is drawn once and then left alone: the same scene and camera ask for
// no second draw, and anything the draw would show differently — a thing moved, hidden,
// recoloured or recounted, a light changed, the camera moved, the background changed —
// asks for one again, once.
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from 'three';
import { describe, expect, it } from 'vitest';
import { drawOnlyChanges } from './draw-only-changes';

function stillScene() {
  const scene = new Scene();
  scene.background = new Color(0x87ceeb);
  scene.fog = new Fog(0x87ceeb, 10, 60);
  const camera = new PerspectiveCamera(50, 1.5, 0.1, 100);
  camera.position.set(0, 4, 12);
  camera.lookAt(0, 0, 0);
  const material = new MeshStandardMaterial({ color: 0xcc5533 });
  const box = new Mesh(new BoxGeometry(1, 1, 1), material);
  const group = new Group();
  group.add(box);
  const instances = new InstancedMesh(new BoxGeometry(0.5, 0.5, 0.5), material, 4);
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(5, 10, 5);
  scene.add(group, instances, sun);
  return { scene, camera, box, group, material, instances, sun };
}

describe('drawOnlyChanges', () => {
  it('draws the first frame and then stands still', () => {
    const { scene, camera } = stillScene();
    const wantsRender = drawOnlyChanges(scene, camera);
    expect(wantsRender()).toBe(true);
    expect(wantsRender()).toBe(false);
    expect(wantsRender()).toBe(false);
  });

  it('draws again when a thing moves, turns, grows, hides or changes its paint', () => {
    const { scene, camera, box, group, material } = stillScene();
    const wantsRender = drawOnlyChanges(scene, camera);
    wantsRender();
    box.position.x = 1;
    expect(wantsRender()).toBe(true);
    expect(wantsRender()).toBe(false);
    box.rotation.y = 0.5;
    expect(wantsRender()).toBe(true);
    box.scale.setScalar(2);
    expect(wantsRender()).toBe(true);
    group.visible = false;
    expect(wantsRender()).toBe(true);
    expect(wantsRender()).toBe(false);
    // What is hidden may move unseen; showing it again is the change that draws.
    box.position.x = 5;
    expect(wantsRender()).toBe(false);
    group.visible = true;
    expect(wantsRender()).toBe(true);
    material.color.set(0x3355cc);
    expect(wantsRender()).toBe(true);
    material.opacity = 0.5;
    expect(wantsRender()).toBe(true);
    box.renderOrder = 3;
    expect(wantsRender()).toBe(true);
    expect(wantsRender()).toBe(false);
  });

  it('draws again when geometry, instances, light, background or camera change', () => {
    const { scene, camera, box, instances, sun } = stillScene();
    const wantsRender = drawOnlyChanges(scene, camera);
    wantsRender();
    const position = box.geometry.getAttribute('position');
    position.needsUpdate = true;
    expect(wantsRender()).toBe(true);
    instances.count = 3;
    expect(wantsRender()).toBe(true);
    instances.instanceMatrix.needsUpdate = true;
    expect(wantsRender()).toBe(true);
    sun.intensity = 3;
    expect(wantsRender()).toBe(true);
    scene.background = new Color(0x223344);
    expect(wantsRender()).toBe(true);
    camera.position.z = 10;
    expect(wantsRender()).toBe(true);
    camera.fov = 60;
    camera.updateProjectionMatrix();
    expect(wantsRender()).toBe(true);
    expect(wantsRender()).toBe(false);
  });

  it('draws again when a thing joins or leaves the scene', () => {
    const { scene, camera, group } = stillScene();
    const wantsRender = drawOnlyChanges(scene, camera);
    wantsRender();
    scene.remove(group);
    expect(wantsRender()).toBe(true);
    scene.add(group);
    expect(wantsRender()).toBe(true);
    expect(wantsRender()).toBe(false);
  });
});
