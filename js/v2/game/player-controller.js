// Mathscape 2.0 — Kontroler Karakter (WASD/Arrow, Shift Lari, Space Lompat, Joystick Sentuh, Tap-to-Move)
import * as THREE from 'three';

const _dir = new THREE.Vector3();

export class PlayerController {
  constructor({ onInteract } = {}) {
    this.keys = new Set();
    this.joy = { x: 0, z: 0 };
    this.tapTarget = null;
    this.onInteract = onInteract || (() => {});
    this.enabled = false;
    this.locked = false;

    this.velocityY = 0;
    this.yOffset = 0;
    this.facingYaw = Math.PI * 0.5;
    this.speedRatio = 0;
    this.walkSpeed = 6.2;
    this.runSpeed = 9.4;

    this._onKeyDown = (e) => {
      if (!this.enabled) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.code;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) {
        e.preventDefault();
      }
      this.keys.add(k);
      if (k === 'Space' && !this.locked && this.yOffset <= 0.02) {
        this.velocityY = 7.4;
      }
      if ((k === 'KeyE' || k === 'Enter') && !this.locked) {
        this.onInteract();
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  setJoystick(nx, nz) {
    this.joy.x = Math.max(-1, Math.min(1, nx));
    this.joy.z = Math.max(-1, Math.min(1, nz));
    if (Math.hypot(this.joy.x, this.joy.z) > 0.1) {
      this.tapTarget = null;
    }
  }

  setTapTarget(vec3) {
    if (this.locked) return;
    this.tapTarget = vec3.clone();
  }

  clearInputs() {
    this.keys.clear();
    this.joy.x = 0;
    this.joy.z = 0;
    this.tapTarget = null;
  }

  update(position, dt, { bounds = { minX: -18, maxX: 18, minZ: -13, maxZ: 13 }, colliders = [], bridgeUnlocked = false, riverRange = { minX: 6.2, maxX: 11.4, bridgeMinZ: -1.5, bridgeMaxZ: 1.5 }, cameraYaw = null } = {}) {
    if (!this.enabled || this.locked) {
      this.speedRatio = THREE.MathUtils.damp(this.speedRatio, 0, 10, dt);
      // Gravity settle even while talking
      if (this.yOffset > 0) {
        this.velocityY -= 20 * dt;
        this.yOffset = Math.max(0, this.yOffset + this.velocityY * dt);
      }
      return { speedRatio: this.speedRatio, facingYaw: this.facingYaw, yOffset: this.yOffset };
    }

    let ix = this.joy.x;
    let iz = this.joy.z;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;

    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    if (Math.hypot(ix, iz) > 0.08) {
      this.tapTarget = null;
      if (cameraYaw !== null && Number.isFinite(cameraYaw)) {
        const fwdX = Math.sin(cameraYaw);
        const fwdZ = Math.cos(cameraYaw);
        const rightX = -fwdZ;
        const rightZ = fwdX;
        const moveForward = -iz;
        _dir.set(fwdX * moveForward + rightX * ix, 0, fwdZ * moveForward + rightZ * ix).normalize();
      } else {
        _dir.set(ix, 0, iz).normalize();
      }
    } else if (this.tapTarget) {
      _dir.set(this.tapTarget.x - position.x, 0, this.tapTarget.z - position.z);
      const dist = _dir.length();
      if (dist < 0.35) {
        this.tapTarget = null;
        _dir.set(0, 0, 0);
      } else {
        _dir.normalize();
      }
    } else {
      _dir.set(0, 0, 0);
    }

    const moveSpeed = running ? this.runSpeed : this.walkSpeed;
    const moving = _dir.lengthSq() > 0.01;

    if (moving) {
      const targetX = position.x + _dir.x * moveSpeed * dt;
      const targetZ = position.z + _dir.z * moveSpeed * dt;

      // River collision (only block crossing outside bridge or when bridge locked)
      let nextX = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
      let nextZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, targetZ));

      const onBridgeZ = nextZ >= riverRange.bridgeMinZ && nextZ <= riverRange.bridgeMaxZ;
      const inRiverX = nextX > riverRange.minX && nextX < riverRange.maxX;
      if (inRiverX && !(bridgeUnlocked && onBridgeZ)) {
        if (position.x <= riverRange.minX) nextX = Math.min(nextX, riverRange.minX);
        else if (position.x >= riverRange.maxX) nextX = Math.max(nextX, riverRange.maxX);
      }

      // Soft circle obstacle push-out
      for (const c of colliders) {
        const dx = nextX - c.x;
        const dz = nextZ - c.z;
        const d = Math.hypot(dx, dz);
        const minD = c.r + 0.52;
        if (d < minD && d > 0.0001) {
          nextX = c.x + (dx / d) * minD;
          nextZ = c.z + (dz / d) * minD;
        }
      }

      position.x = nextX;
      position.z = nextZ;

      const targetYaw = Math.atan2(_dir.x, _dir.z);
      let diff = targetYaw - this.facingYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingYaw += diff * Math.min(1, dt * 12);

      this.speedRatio = THREE.MathUtils.damp(this.speedRatio, running ? 1.45 : 1.0, 10, dt);
    } else {
      this.speedRatio = THREE.MathUtils.damp(this.speedRatio, 0, 12, dt);
    }

    // Jump arc physics
    if (this.yOffset > 0 || this.velocityY > 0) {
      this.velocityY -= 20 * dt;
      this.yOffset += this.velocityY * dt;
      if (this.yOffset <= 0) {
        this.yOffset = 0;
        this.velocityY = 0;
      }
    }

    return { speedRatio: this.speedRatio, facingYaw: this.facingYaw, yOffset: this.yOffset };
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
