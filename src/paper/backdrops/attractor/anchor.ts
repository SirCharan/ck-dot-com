/**
 * Shared store between AttractorField (writer) and the cursor thread (reader).
 * Client-pixel coordinates. `track` is switched on by the cursor while the pointer is in
 * the hero; the field then publishes the head of the particle nearest the pointer.
 */
export const attractorAnchor = {
  track: false,
  pointerX: 0,
  pointerY: 0,
  valid: false,
  x: 0,
  y: 0,
};
