import { createContext, useContext, useState, useCallback, useRef, useMemo } from 'react'
import { views } from './views.config'

const STORAGE_KEY = 'prototype-view'

const SlotRegistryContext = createContext(null)

export function useSlotRegistry() {
  return useContext(SlotRegistryContext)
}

export function SlotRegistryProvider({ children }) {
  const [currentView, setCurrentView] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return (saved && views[saved]) ? saved : (Object.keys(views)[0] || null)
  })
  // Ref always mirrors currentView so registerSlot (a stable callback) can read
  // the current view without being recreated on every view change.
  const currentViewRef = useRef(currentView)
  currentViewRef.current = currentView

  const [slots, setSlots] = useState({})
  const variantRegistry = useRef({})

  const registerSlot = useCallback((name, variants, parent) => {
    variantRegistry.current[name] = variants
    const variantNames = variants.map((v, i) => v.displayName || v.name || `Variant ${i}`)
    setSlots(prev => {
      if (prev[name]) return prev
      const viewName = currentViewRef.current
      const preset = viewName ? views[viewName] : null
      const initialIndex = preset && preset[name] != null ? Math.min(preset[name], variants.length - 1) : 0
      return { ...prev, [name]: { activeIndex: initialIndex, variantCount: variants.length, variantNames, parent: parent || null } }
    })
  }, [])

  const unregisterSlot = useCallback((name) => {
    delete variantRegistry.current[name]
    setSlots(prev => {
      const next = { ...prev }
      delete next[name]
      return next
    })
  }, [])

  const swapSlot = useCallback((name, variantIndex) => {
    setSlots(prev => {
      const slot = prev[name]
      if (!slot) return prev
      const clamped = Math.max(0, Math.min(variantIndex, slot.variantCount - 1))
      if (slot.activeIndex === clamped) return prev
      return { ...prev, [name]: { ...slot, activeIndex: clamped } }
    })
  }, [])

  const swapView = useCallback((viewName) => {
    const preset = views[viewName]
    if (!preset) return
    setCurrentView(viewName)
    setSlots(prev => {
      const next = { ...prev }
      for (const [slotName, variantIndex] of Object.entries(preset)) {
        if (next[slotName]) {
          const clamped = Math.max(0, Math.min(variantIndex, next[slotName].variantCount - 1))
          next[slotName] = { ...next[slotName], activeIndex: clamped }
        }
      }
      return next
    })
  }, [])

  const getActiveVariant = useCallback((slotName) => {
    const variants = variantRegistry.current[slotName]
    if (!variants) return null
    const slot = slots[slotName]
    const index = slot ? slot.activeIndex : 0
    return variants[index] || variants[0]
  }, [slots])

  const value = useMemo(() => ({
    currentView,
    slots,
    swapSlot,
    swapView,
    registerSlot,
    unregisterSlot,
    getActiveVariant,
  }), [currentView, slots, swapSlot, swapView, registerSlot, unregisterSlot, getActiveVariant])

  return (
    <SlotRegistryContext.Provider value={value}>
      {children}
    </SlotRegistryContext.Provider>
  )
}
