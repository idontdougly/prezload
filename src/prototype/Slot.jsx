import { useEffect } from 'react'
import { useSlotRegistry } from './SlotRegistry'

export function Slot({ name, variants, parent, ...passthrough }) {
  const registry = useSlotRegistry()

  useEffect(() => {
    if (!registry) return
    registry.registerSlot(name, variants, parent)
    return () => registry.unregisterSlot(name)
  }, [name, variants.length, parent])

  if (!registry) {
    const Component = variants[0]
    return <Component {...passthrough} />
  }

  const slot = registry.slots[name]
  const activeIndex = slot ? slot.activeIndex : 0
  const Component = variants[activeIndex] || variants[0]

  return (
    <div data-slot={name} style={{ display: 'contents' }}>
      <Component {...passthrough} />
    </div>
  )
}
