export const st_bubble_variants = [
  'speech',
  'reply',
  'system',
  'quote',
  'tip',
  'mini',
  'status',
  'floating',
] as const

export type StBubbleVariant = typeof st_bubble_variants[number]
export type StBubbleSide = 'incoming' | 'outgoing'
export type StBubbleStatus = 'online' | 'away' | 'offline'
