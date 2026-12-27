// Mathscape 2.0 — Pengendali Kamera Sinematik (Damped Follow, Focus, Welcome Orbit)
import * as THREE from 'three';

const _goalPos = new THREE.Vector3();
const _goalLook = new THREE.Vector3();

export class CameraController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.mode = 'welcome';
    this.transitionActive = false;
    this.followOffset = new THREE.Vector3(0, 7.6, 11.4);
    this.focusPos = null;
    this.focusLook = null;

    // Interactive stage camera controls (1P/3P + orbit + zoom)
    this.viewMode = '3p'; // '3p' | '1p'
    this.zoomScale = 1.0; // 0.42 .. 2.35
    this.yawOffset = 0;   // horizontal orbit around character in 3P
    this.pitchOffset = 0; // vertical tilt offset in 3P
    this.fpYaw = Math.PI * 0.5;
    this.fpPitch = -0.04;
    this.fpFov = 58;
  }

  setViewMode(nextMode, currentFacingYaw = Math.PI * 0.5) {
    const mode = nextMode === '1p' ? '1p' : '3p';
    this.viewMode = mode;
    this.clearFocus();
    if (mode === '1p') {
      this.fpYaw = currentFacingYaw;
      this.fpPitch = -0.04;
      this.fpFov = 58;
      if (this.camera) {
        this.camera.fov = this.fpFov;
        this.camera.updateProjectionMatrix();
      }
    } else {
      if (this.camera) {
        this.camera.fov = 44;
        this.camera.updateProjectionMatrix();
      }
    }
    return this.viewMode;
  }

  resetOrbit(facingYaw = Math.PI * 0.5) {
    this.zoomScale = 1.0;
    this.yawOffset = 0;
    this.pitchOffset = 0;
    this.fpYaw = facingYaw;
    this.fpPitch = -0.04;
    this.fpFov = 58;
    if (this.camera) {
      this.camera.fov = this.viewMode === '1p' ? this.fpFov : 44;
      this.camera.updateProjectionMatrix();
    }
  }

  zoomBy(delta) {
    if (this.viewMode === '1p') {
      this.fpFov = Math.max(30, Math.min(78, this.fpFov + delta * 18));
      if (this.camera) {
        this.camera.fov = this.fpFov;
        this.camera.updateProjectionMatrix();
      }
    } else {
      this.zoomScale = Math.max(0.42, Math.min(2.35, this.zoomScale + delta * 0.25));
    }
  }

  rotateBy(dx, dy) {
    if (this.viewMode === '1p') {
      this.fpYaw -= dx * 0.0065;
      this.fpPitch = Math.max(-0.95, Math.min(0.85, this.fpPitch - dy * 0.0055));
    } else {
      this.yawOffset -= dx * 0.0075;
      this.pitchOffset = Math.max(-0.42, Math.min(0.55, this.pitchOffset + dy * 0.005));
    }
  }

  setTarget(posVec, lookVec, instant = false) {
    _goalPos.copy(posVec);
    _goalLook.copy(lookVec);
    if (instant) {
      this.camera.position.copy(_goalPos);
      this.controls.target.copy(_goalLook);
      this.controls.update();
      this.transitionActive = false;
    } else {
      this.transitionActive = true;
    }
  }

  focusOn(posVec, lookVec) {
    this.focusPos = posVec.clone();
    this.focusLook = lookVec.clone();
    this.transitionActive = true;
  }

  clearFocus() {
    this.focusPos = null;
    this.focusLook = null;
  }

  updateFollow(targetPos, dt, speedRatio = 0, facingYaw = 0, reducedMotion = false, yOffset = 0) {
    if (this.focusPos && this.focusLook) {
      const lam = reducedMotion ? 16 : 4.2;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.focusPos.x, lam, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.focusPos.y, lam, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.focusPos.z, lam, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.focusLook.x, lam, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.focusLook.y, lam, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.focusLook.z, lam, dt);
      return;
    }

    if (this.viewMode === '1p') {
      const eyeY = targetPos.y + yOffset + 1.54;
      const cosP = Math.cos(this.fpPitch);
      const lookDist = 12;
      const lx = targetPos.x + Math.sin(this.fpYaw) * cosP * lookDist;
      const ly = eyeY + Math.sin(this.fpPitch) * lookDist;
      const lz = targetPos.z + Math.cos(this.fpYaw) * cosP * lookDist;

      this.camera.position.set(targetPos.x, eyeY, targetPos.z);
      this.controls.target.set(lx, ly, lz);
      return;
    }

    const baseHoriz = Math.hypot(this.followOffset.x, this.followOffset.z) * this.zoomScale;
    const baseY = Math.max(1.8, this.followOffset.y * this.zoomScale * (1 + this.pitchOffset));
    const camX = targetPos.x + Math.sin(this.yawOffset) * baseHoriz;
    const camZ = targetPos.z + Math.cos(this.yawOffset) * baseHoriz;
    const camY = targetPos.y + baseY;

    const lookAhead = reducedMotion ? 0 : Math.min(1.0, speedRatio * 0.65);
    const lx = targetPos.x + Math.sin(facingYaw) * lookAhead;
    const lz = targetPos.z + Math.cos(facingYaw) * lookAhead;

    const lam = reducedMotion ? 18 : 6.0;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, camX, lam, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, camY, lam, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, camZ, lam, dt);

    this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, lx, lam, dt);
    this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, targetPos.y + 1.05, lam, dt);
    this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, lz, lam, dt);
  }

  updateTransition(dt) {
    if (!this.transitionActive) return;
    const lambda = 4.2;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _goalPos.x, lambda, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _goalPos.y, lambda, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _goalPos.z, lambda, dt);
    this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _goalLook.x, lambda, dt);
    this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _goalLook.y, lambda, dt);
    this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _goalLook.z, lambda, dt);
    if (this.camera.position.distanceTo(_goalPos) < 0.08 && this.controls.target.distanceTo(_goalLook) < 0.08) {
      this.transitionActive = false;
    }
  }
}
