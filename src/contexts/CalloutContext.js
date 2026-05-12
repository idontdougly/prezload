import { createContext, useContext } from 'react'

export const CalloutContext = createContext(null)
export const useCallout = () => useContext(CalloutContext)
