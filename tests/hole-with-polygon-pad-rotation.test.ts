import { expect, test } from "bun:test"
import type { PcbHoleWithPolygonPad } from "circuit-json"
import {
  circuitJsonToFootprint,
  summarizeCopperComparison,
} from "../lib/index.js"

test("applies ccw_rotation to hole_with_polygon_pad copper outline and offset oval drill", () => {
  const rotated90: PcbHoleWithPolygonPad = {
    type: "pcb_plated_hole",
    pcb_plated_hole_id: "ph_poly_rot90",
    shape: "hole_with_polygon_pad",
    hole_shape: "oval",
    hole_width: 1.2,
    hole_height: 0.6,
    hole_offset_x: 0.8,
    hole_offset_y: 0,
    pad_outline: [
      { x: -1.5, y: -0.6 },
      { x: 1.5, y: -0.6 },
      { x: 1.5, y: 0.6 },
      { x: -1.5, y: 0.6 },
    ],
    ccw_rotation: 90,
    layers: ["top", "bottom"],
    x: 2,
    y: -3,
  }
  const unrotatedEquivalent: PcbHoleWithPolygonPad = {
    type: "pcb_plated_hole",
    pcb_plated_hole_id: "ph_poly_rot0",
    shape: "hole_with_polygon_pad",
    hole_shape: "oval",
    hole_width: 0.6,
    hole_height: 1.2,
    hole_offset_x: 0,
    hole_offset_y: 0.8,
    pad_outline: [
      { x: -0.6, y: -1.5 },
      { x: 0.6, y: -1.5 },
      { x: 0.6, y: 1.5 },
      { x: -0.6, y: 1.5 },
    ],
    ccw_rotation: 0,
    layers: ["top", "bottom"],
    x: 2,
    y: -3,
  }

  const comparison = summarizeCopperComparison(
    circuitJsonToFootprint([rotated90]),
    circuitJsonToFootprint([unrotatedEquivalent]),
    240,
  )
  expect(comparison.copperIntersectionOverUnion).toBeCloseTo(1, 3)
  expect(comparison.holeIntersectionOverUnion).toBeCloseTo(1, 2)
})
