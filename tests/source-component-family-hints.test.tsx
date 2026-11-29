import { expect, test } from "bun:test"
import { Circuit } from "tscircuit"
import { circuitJsonToFootprinter } from "../lib/index.js"

test("recovers compact SMD pushbutton footprints from simple_push_button source components", async () => {
  const circuit = new Circuit()
  circuit.add(
    <pushbutton
      name="SW1"
      footprint="smdpushbutton4_px4.8mm_py2.2mm_pw1mm_ph0.9mm"
    />,
  )
  await circuit.renderUntilSettled()
  const result = circuitJsonToFootprinter(circuit.getCircuitJson(), {
    maxCandidates: 3,
  })
  expect(result.best?.family).toBe("smdpushbutton")
  expect(result.best?.footprinterString).toBe(
    "smdpushbutton4_px4.8mm_py2.2mm_pw1mm_ph0.9mm",
  )
  expect(result.best?.copperIntersectionOverUnion).toBe(1)
})

test("recovers parameterized potentiometer footprints from simple_potentiometer source components", async () => {
  const circuit = new Circuit()
  circuit.add(
    <potentiometer
      name="RV1"
      maxResistance="10k"
      footprint="potentiometer_p4mm_h6mm_od2.2mm_id1.1mm"
    />,
  )
  await circuit.renderUntilSettled()
  const result = circuitJsonToFootprinter(circuit.getCircuitJson(), {
    maxCandidates: 3,
  })
  expect(result.best?.family).toBe("potentiometer")
  expect(result.best?.footprinterString).toBe(
    "potentiometer_p4mm_h6mm_od2.2mm_id1.1mm",
  )
  expect(result.best?.copperIntersectionOverUnion).toBe(1)
  expect(result.best?.holeIntersectionOverUnion).toBe(1)
})
