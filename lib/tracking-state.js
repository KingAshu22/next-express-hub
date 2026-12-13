// lib/tracking-state.js
// Colour state of a booking's tracking number on the Show Bookings page:
//   red   - "unassigned": no C Note number and no forwarding number + link yet
//   blue  - "assigned":   a C Note number or forwarding number + link is set
//   green - "delivered":  staff manually marked it "Delivered" in Update Tracking
//                         (parcelStatus). Vendor tracking is fetched live and
//                         never saved to parcelStatus, so it can't turn a row green.
// Shared by the /api/awb listing (filter + per-row state) and the table columns.

export const TRACKING_STATES = {
  UNASSIGNED: "unassigned",
  ASSIGNED: "assigned",
  DELIVERED: "delivered",
}

export const TRACKING_STATE_COLORS = {
  unassigned: "text-red-500",
  assigned: "text-blue-600",
  delivered: "text-green-600 font-semibold",
}

const DELIVERED_RE = /^\s*delivered\s*$/i
const NON_EMPTY_RE = /\S/

const hasText = (value) => NON_EMPTY_RE.test(String(value ?? ""))

export function isManuallyDelivered(awb) {
  return (awb?.parcelStatus || []).some((s) => DELIVERED_RE.test(String(s?.status ?? "")))
}

export function hasForwardingInfo(awb) {
  return (
    hasText(awb?.cNoteNumber) ||
    (hasText(awb?.forwardingNumber) && hasText(awb?.forwardingLink))
  )
}

export function getTrackingState(awb) {
  if (isManuallyDelivered(awb)) return TRACKING_STATES.DELIVERED
  if (hasForwardingInfo(awb)) return TRACKING_STATES.ASSIGNED
  return TRACKING_STATES.UNASSIGNED
}

// Mongo filter for one state, or null for an unknown value. Combine with $and,
// since the listing query may already use $or for search.
export function trackingStateFilter(state) {
  const delivered = { "parcelStatus.status": DELIVERED_RE }
  const notDelivered = { "parcelStatus.status": { $not: DELIVERED_RE } }
  const assigned = [
    { cNoteNumber: NON_EMPTY_RE },
    { forwardingNumber: NON_EMPTY_RE, forwardingLink: NON_EMPTY_RE },
  ]

  if (state === TRACKING_STATES.DELIVERED) return delivered
  if (state === TRACKING_STATES.ASSIGNED) return { $and: [notDelivered, { $or: assigned }] }
  if (state === TRACKING_STATES.UNASSIGNED) return { $and: [notDelivered, { $nor: assigned }] }
  return null
}
