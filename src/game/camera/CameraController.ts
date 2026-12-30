import * as THREE from 'three';
import type { CameraMode } from '../GameState';
import type { PhysicsWorld } from '../PhysicsWorld';

const _desiredPos = new THREE.Vector3();
const _targetPos = new THREE.Vector3();

export class CameraController {
  public yaw = 0; // radians around Y
  public pitch = 0.28; // radians vertical elevation
  private orbitTimer = 0;
  private lastMode: CameraMode = 0;
  private initialized = false;

  public resetYaw(yaw: number) {
    this.yaw = yaw;
    this.orbitTimer = 0;
    this.initialized = false;
  }

  public update(
    camera: THREE.PerspectiveCamera,
    mode: CameraMode,
    focusPos: THREE.Vector3,
    focusYaw: number,
    inVehicle: boolean,
    speedRatio: number,
    orbitDeltaX: number,
    orbitDeltaY: number,
    sensitivity: number,
    physics: PhysicsWorld,
    dt: number,
    cockpitOffset?: THREE.Vector3,
    cameraDistance = 1.0,
    rearView = false
  ) {
    if (mode !== this.lastMode) {
      if (this.lastMode === 3) {
        this.orbitTimer = 0;
      }
      if (mode === 2) {
        this.pitch = 0.08;
        if (inVehicle) this.yaw = focusYaw;
      } else if (this.lastMode === 2) {
        this.pitch = 0.28;
      }
      this.lastMode = mode;
    }

    // Apply user touch/mouse orbit input
    if (Math.abs(orbitDeltaX) > 0 || Math.abs(orbitDeltaY) > 0) {
      this.yaw -= orbitDeltaX * 0.0065 * sensitivity;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch + orbitDeltaY * 0.0045 * sensitivity,
        mode === 2 ? -0.35 : 0.08,
        mode === 2 ? 0.45 : 0.92
      );
    } else if (inVehicle && mode !== 3 && (speedRatio > 0.06 || mode === 2)) {
      // Recenter chase/cockpit camera smoothly with vehicle heading
      let diff = focusYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * (mode === 2 ? 6.5 : 3.5));
    }

    // Target FOV
    let targetFov = inVehicle ? 64 + speedRatio * 10 : 58;
    if (mode === 1) targetFov += 8;
    if (mode === 2) targetFov = inVehicle ? 74 + speedRatio * 5 : 68;
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
    camera.updateProjectionMatrix();

    if (mode === 2) {
      // CAMERA 3: Real 3D Cockpit (in vehicle) or First Person (on foot)
      let eyeX = focusPos.x;
      let eyeY = focusPos.y + 1.62;
      let eyeZ = focusPos.z;

      if (inVehicle && cockpitOffset) {
        const sinY = Math.sin(focusYaw);
        const cosY = Math.cos(focusYaw);
        // Rotate local cockpitOffset around Y by vehicle yaw
        // Local +X = left in right-handed? No, local forward is +Z -> (sinY, cosY), local +X -> (cosY, -sinY)
        eyeX = focusPos.x + cockpitOffset.x * cosY + cockpitOffset.z * sinY;
        eyeY = focusPos.y + cockpitOffset.y;
        eyeZ = focusPos.z - cockpitOffset.x * sinY + cockpitOffset.z * cosY;
      }

      camera.position.set(eyeX, eyeY, eyeZ);
      const lookYaw = this.yaw;
      _targetPos.set(
        eyeX + Math.sin(lookYaw) * 14,
        eyeY - Math.sin(this.pitch - 0.08) * 6,
        eyeZ + Math.cos(lookYaw) * 14
      );
      camera.lookAt(_targetPos);
      this.initialized = true;
      return;
    }

    let dist = 5.4;
    let heightOff = 2.4;
    let useYaw = rearView ? this.yaw + Math.PI : this.yaw;

    if (mode === 0) {
      dist = (inVehicle ? 7.4 : 4.8) * cameraDistance;
      heightOff = inVehicle ? 3.2 : 2.1;
    } else if (mode === 1) {
      dist = (inVehicle ? 11.8 : 8.8) * cameraDistance;
      heightOff = inVehicle ? 5.2 : 4.0;
    } else if (mode === 3) {
      this.orbitTimer += dt * 0.42;
      useYaw = this.yaw + this.orbitTimer;
      dist = (inVehicle ? 10.6 : 7.6) * cameraDistance;
      heightOff = inVehicle ? 4.2 : 3.2;
    }

    const horizDist = Math.cos(this.pitch * 0.65) * dist;
    const rawX = focusPos.x - Math.sin(useYaw) * horizDist;
    const rawZ = focusPos.z - Math.cos(useYaw) * horizDist;
    const rawY = Math.max(1.2, focusPos.y + heightOff + Math.sin(this.pitch) * dist * 0.45);

    const clamped = physics.clampCamera(focusPos.x, focusPos.z, rawX, rawZ, 1.0);
    const camGroundY = physics.groundHeightAt(clamped.x, clamped.z);
    const safeY = Math.max(rawY, camGroundY + 1.05);
    _desiredPos.set(clamped.x, safeY, clamped.z);

    if (!this.initialized) {
      camera.position.copy(_desiredPos);
      this.initialized = true;
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 8.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 8.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 8.5, dt);
    }

    _targetPos.set(focusPos.x, focusPos.y + (inVehicle ? 1.2 : 1.45), focusPos.z);
    camera.lookAt(_targetPos);
  }
}
