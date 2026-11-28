import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { circuitJsonToFootprint, compareFootprints } from "../lib/index.js"

test("compareFootprints pairs globally nearest pads without greedy stealing and preserves translated courtyard", () => {
  const leftElements: AnyCircuitElement[] = [
    ...[
      { x: 7, pin: "pin1" },
      { x: 9, pin: "pin2" },
      { x: 11, pin: "pin3" },
      { x: 13, pin: "pin4" },
    ].map((spec, idx) => ({
      type: "pcb_smtpad" as const,
      pcb_smtpad_id: `left_pad_${idx}`,
      shape: "rect" as const,
      layer: "top" as const,
      x: spec.x,
      y: 0,
      width: 0.8,
      height: 1.2,
      port_hints: [spec.pin],
    })),
    {
      type: "pcb_courtyard_rect",
      pcb_courtyard_rect_id: "cy_left",
      pcb_component_id: "comp_left",
      layer: "top",
      center: { x: 10, y: 0 },
      width: 8,
      height: 3,
    },
  ]

  const rightElements: AnyCircuitElement[] = [
    { x: -3, pin: "pin1" },
    { x: 1, pin: "pin3" },
    { x: 3, pin: "pin4" },
  ].map((spec, idx) => ({
    type: "pcb_smtpad" as const,
    pcb_smtpad_id: `right_pad_${idx}`,
    shape: "rect" as const,
    layer: "top" as const,
    x: spec.x,
    y: 0,
    width: 0.8,
    height: 1.2,
    port_hints: [spec.pin],
  }))

  const comparison = compareFootprints(
    circuitJsonToFootprint(leftElements),
    circuitJsonToFootprint(rightElements),
    160,
  )

  expect(comparison.pinMatchRate).toBeCloseTo(0.75, 6)
  expect(comparison.pinMismatches).toHaveLength(1)
  expect(comparison.pinMismatches[0]?.leftPadIndex).toBe(1)
  expect(comparison.pinMismatches[0]?.rightPadIndex).toBeNull()
  expect(comparison.normalizedLeft.courtyard).toEqual({
    center: { x: 0, y: 0 },
    width: 8,
    height: 3,
  })
})
