import * as THREE from 'three';
import type { StoryShot } from '../story/StoryCatalog';

/**
 * Dedicated Cinematic Camera Controller for auto-playing Web Series cutscenes:
 * supports smooth ease-in-out sweeps, FOV zoom, impact camera shake, and clean return to gameplay.
 */
export class CinematicCameraController {
  private fromVec = new THREE.Vector3();
  private toVec = new THREE.Vector3();
  private lookVec = new THREE.Vector3();
  private targetPos = new THREE.Vector3();

  public updateShot(
    camera: THREE.PerspectiveCamera,
    shot: StoryShot,
    progress01: number,
    elapsed: number
  ) {
    const t = Math.max(0, Math.min(1, progress01));
    // Smooth cinematic S-curve easing
    const ease = t * t * (3 - 2 * t);

    this.fromVec.set(shot.camFrom[0], shot.camFrom[1], shot.camFrom[2]);
    this.toVec.set(shot.camTo[0], shot.camTo[1], shot.camTo[2]);
    this.lookVec.set(shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]);

    this.targetPos.lerpVectors(this.fromVec, this.toVec, ease);

    if (shot.shake && shot.shake > 0) {
      const mag = shot.shake * (1 - t * 0.45);
      this.targetPos.x += Math.sin(elapsed * 42) * mag;
      this.targetPos.y += Math.cos(elapsed * 37) * mag * 0.65;
    }

    camera.position.copy(this.targetPos);
    camera.lookAt(this.lookVec);

    const desiredFov = shot.fov ?? 52;
    if (Math.abs(camera.fov - desiredFov) > 0.2) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, 0.14);
      camera.updateProjectionMatrix();
    }
  }
}
