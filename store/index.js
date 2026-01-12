// src/store/index.js
import { createPinia } from 'pinia'
import { cartStore } from './cart.js'

export const theStore = () => {
  const pinia = createPinia()
  pinia.use(cartStore)
  return pinia
}