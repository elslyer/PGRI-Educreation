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

  updateFollow(targetPos, dt, speedRatio = 0, facingYaw = 0, reducedMotion = false) {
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

    const lookAhead = reducedMotion ? 0 : Math.min(1.4, speedRatio * 0.9);
    const lx = targetPos.x + Math.sin(facingYaw) * lookAhead;
    const lz = targetPos.z + Math.cos(facingYaw) * lookAhead;

    const desiredCamX = targetPos.x + this.followOffset.x;
    const desiredCamY = targetPos.y + this.followOffset.y;
    const desiredCamZ = targetPos.z + this.followOffset.z;

    const lam = reducedMotion ? 18 : 4.4;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desiredCamX, lam, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, desiredCamY, lam, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, desiredCamZ, lam, dt);

    this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, lx, lam, dt);
    this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, targetPos.y + 1.0, lam, dt);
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
