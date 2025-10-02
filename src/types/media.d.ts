// Ambient type augmentations for camera capabilities/constraints not yet in lib.dom.d.ts
// This allows accessing optional 'zoom' and 'torch' safely with feature detection.

export {};

declare global {
  interface MediaTrackCapabilities {
    zoom?: { min: number; max: number; step: number };
    torch?: boolean;
  }

  interface MediaTrackConstraintSet {
    zoom?: number;
    torch?: boolean;
  }
}
