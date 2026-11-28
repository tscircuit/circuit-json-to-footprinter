import { getBoundsCenter, getBoundsFromPoints } from "@tscircuit/math-utils"
import type { PcbHoleWithPolygonPad } from "circuit-json"
import type { ShapeGeometry } from "./footprint-geometry.js"

const HOLE_SHAPE_MAP = {
  circle: "circle",
  oval: "ellipse",
  pill: "pill",
  rect: "rect",
  rotated_pill: "pill",
  square: "rect",
} as const

export const getHoleWithPolygonPadGeometry = (
  pad: PcbHoleWithPolygonPad,
): { copper: ShapeGeometry; drill: ShapeGeometry } => {
  const ccwRotation = pad.ccw_rotation ?? 0
  const radians = (ccwRotation * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)

  const copperPoints = pad.pad_outline.map((point) => ({
    x: pad.x + point.x * cos - point.y * sin,
    y: pad.y + point.x * sin + point.y * cos,
  }))
  const bounds = getBoundsFromPoints(copperPoints)
  if (!bounds || copperPoints.length < 3) {
    throw new Error(
      "Polygon plated-hole pads must contain at least three points",
    )
  }
  const center = getBoundsCenter(bounds)
  const holeOffsetX = pad.hole_offset_x * cos - pad.hole_offset_y * sin
  const holeOffsetY = pad.hole_offset_x * sin + pad.hole_offset_y * cos
  const diameter = pad.hole_diameter ?? 0

  return {
    copper: {
      height: bounds.maxY - bounds.minY,
      points: copperPoints.map((point) => ({
        x: point.x - center.x,
        y: point.y - center.y,
      })),
      rotation: 0,
      shape: "polygon",
      width: bounds.maxX - bounds.minX,
      x: center.x,
      y: center.y,
    },
    drill: {
      height: pad.hole_height ?? diameter,
      rotation: pad.hole_shape === "circle" ? 0 : ccwRotation,
      shape: HOLE_SHAPE_MAP[pad.hole_shape],
      width: pad.hole_width ?? diameter,
      x: pad.x + holeOffsetX,
      y: pad.y + holeOffsetY,
    },
  }
}
