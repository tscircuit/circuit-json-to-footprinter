import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import {
  circuitJsonToFootprint,
  circuitJsonToFootprinter,
} from "../lib/index.js"
import { getReleasedConnectorSeeds } from "../lib/released-connector-seeds.js"

test("recovers inline shieldy0 USB-A and coplanar rowy0 Micro-USB footprints without false-seeding uniform pinrows", () => {
  const inlineUsbA = fp
    .string(
      "usba4_p2.5_centerp2_id0.9_ring0.3_shieldspan13.14_shieldy0_shieldid2.3_shieldring0.45",
    )
    .circuitJson()
  const usbAResult = circuitJsonToFootprinter(inlineUsbA)
  expect(usbAResult.best?.family).toBe("usba")
  expect(usbAResult.best?.copperIntersectionOverUnion).toBeCloseTo(1, 10)
  expect(usbAResult.best?.holeIntersectionOverUnion).toBeCloseTo(1, 10)
  expect(usbAResult.best?.pinsMatch).toBe(true)
  expect(usbAResult.best?.footprinterString).toContain("shieldy0mm")

  const inlineUsbMicro = fp
    .string(
      "usbmicro5_p0.65_pw0.4_ph1.35_rowy0_rearspan5.6_reary2.6_rearhw0.85_rearhh0.65_rearring0.25_frontspan7.4_fronthw0.55_fronthh1.15_frontpw1.05_frontph1.65_tabspan4.8_tabpw1.1_tabph1.35",
    )
    .circuitJson()
  const usbMicroResult = circuitJsonToFootprinter(inlineUsbMicro)
  expect(usbMicroResult.best?.family).toBe("usbmicro")
  expect(usbMicroResult.best?.copperIntersectionOverUnion).toBeCloseTo(1, 10)
  expect(usbMicroResult.best?.holeIntersectionOverUnion).toBeCloseTo(1, 10)
  expect(usbMicroResult.best?.pinsMatch).toBe(true)
  expect(usbMicroResult.best?.footprinterString).toContain("rowy0mm")

  const uniformPinrow = fp
    .string("pinrow6_nosquareplating_p2.54_id1_od1.6")
    .circuitJson()
  expect(
    getReleasedConnectorSeeds(circuitJsonToFootprint(uniformPinrow)),
  ).toEqual([])
})
