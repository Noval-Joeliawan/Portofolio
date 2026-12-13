import { createContext, useContext } from 'react'

// Context notifikasi toast. Dipakai lewat useToast().
const ToastCtx = createContext({ push: () => {}, success: () => {}, error: () => {}, info: () => {}, warn: () => {} })

export function useToast() {
  return useContext(ToastCtx)
}

export const ToastContext = ToastCtx
