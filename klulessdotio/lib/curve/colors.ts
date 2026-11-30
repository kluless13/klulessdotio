// The three segment colours, the one source for the page's CSS tokens (app/curve/curve.css) and the share PNG.
// Day tints are deep enough that lines, swatches and markers hold 3:1 on the frosted day cards; night tints are
// lighter so they hold 3:1 on the dark cards. A unit test keeps curve.css in step with these values.

export type SegmentColours = { front: string; belly: string; long: string }

export const DAY_SEGMENT: SegmentColours = { front: "#b84d1c", belly: "#2a7a57", long: "#3b4fc4" }
export const NIGHT_SEGMENT: SegmentColours = { front: "#f08a55", belly: "#4fbf8c", long: "#8c9bf5" }
