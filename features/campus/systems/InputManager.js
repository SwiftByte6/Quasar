'use client';

/**
 * Centralized input manager for keyboard, mouse look, pointer lock, and mobile touch controls.
 * Prevents movement inputs while typing in form controls and resets held keys on window blur.
 */
class InputManagerImpl {
  constructor() {
    this.keys = new Set();
    this.lookDelta = { x: 0, y: 0 };
    this.touchMove = { x: 0, y: 0, sprint: false };
    this.actionHandlers = new Map();
    this.attached = false;
    this.domElement = null;
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.onPointerLockCallback = null;
  }

  isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  attach(domElement, onPointerLockChange) {
    this.domElement = domElement;
    this.onPointerLockCallback = onPointerLockChange;
    if (this.attached || typeof window === 'undefined') return;
    this.attached = true;

    this._onKeyDown = (e) => {
      if (this.isTypingTarget(e.target)) {
        if (e.code === 'Escape') {
          e.target.blur?.();
        }
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }

      const isRepeat = e.repeat;
      this.keys.add(e.code);

      if (!isRepeat) {
        this._emitAction(e.code, e);
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onBlur = () => {
      this.keys.clear();
      this.isDragging = false;
      this.touchMove = { x: 0, y: 0, sprint: false };
    };

    this._onVisibility = () => {
      if (document.hidden) {
        this.keys.clear();
        this.isDragging = false;
      }
    };

    this._onMouseMove = (e) => {
      if (this.domElement && document.pointerLockElement === this.domElement) {
        this.lookDelta.x += e.movementX || 0;
        this.lookDelta.y += e.movementY || 0;
      } else if (this.isDragging) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.lookDelta.x += dx * 1.5;
        this.lookDelta.y += dy * 1.5;
      }
    };

    this._onMouseDown = (e) => {
      if (this.domElement && e.target === this.domElement) {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    };

    this._onMouseUp = () => {
      this.isDragging = false;
    };

    this._onLockChange = () => {
      const locked = Boolean(this.domElement && document.pointerLockElement === this.domElement);
      this.onPointerLockCallback?.(locked);
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    document.addEventListener('visibilitychange', this._onVisibility);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    document.addEventListener('pointerlockchange', this._onLockChange);
  }

  setDomElement(domElement, onPointerLockChange) {
    this.domElement = domElement;
    this.onPointerLockCallback = onPointerLockChange;
  }

  detach() {
    if (!this.attached || typeof window === 'undefined') return;
    this.attached = false;
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    document.removeEventListener('visibilitychange', this._onVisibility);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    document.removeEventListener('pointerlockchange', this._onLockChange);
    this.keys.clear();
  }

  onAction(code, handler) {
    if (!this.actionHandlers.has(code)) {
      this.actionHandlers.set(code, new Set());
    }
    this.actionHandlers.get(code).add(handler);
    return () => this.actionHandlers.get(code)?.delete(handler);
  }

  _emitAction(code, event) {
    const handlers = this.actionHandlers.get(code);
    if (!handlers) return;
    handlers.forEach((h) => h(event));
  }

  triggerAction(code) {
    this._emitAction(code, null);
  }

  isPressed(code) {
    return this.keys.has(code);
  }

  getMovementAxes() {
    const forward =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
      this.touchMove.y;
    const right =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      this.touchMove.x;
    const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchMove.sprint;
    const jump = this.keys.has('Space');
    return {
      forward: Math.max(-1, Math.min(1, forward)),
      right: Math.max(-1, Math.min(1, right)),
      sprint,
      jump,
    };
  }

  consumeLookDelta() {
    const dx = this.lookDelta.x;
    const dy = this.lookDelta.y;
    this.lookDelta.x = 0;
    this.lookDelta.y = 0;
    return { dx, dy };
  }

  addTouchLookDelta(dx, dy) {
    this.lookDelta.x += dx;
    this.lookDelta.y += dy;
  }

  setTouchMove(x, y, sprint = null) {
    this.touchMove.x = x;
    this.touchMove.y = y;
    if (sprint !== null) this.touchMove.sprint = sprint;
  }

  requestPointerLock() {
    if (this.domElement && document.pointerLockElement !== this.domElement && this.domElement.requestPointerLock) {
      try {
        this.domElement.requestPointerLock();
      } catch {
        // Ignore browser pointer lock rejection
      }
    }
  }

  exitPointerLock() {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }
}

export const InputManager = new InputManagerImpl();
