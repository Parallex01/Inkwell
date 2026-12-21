import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'inkwell-cart'

// Read the saved cart from the browser. try/catch protects us if the
// saved data is broken or storage is blocked.
function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export const useCartStore = defineStore('cart', () => {
  // ----- state -----
  const items = ref(loadCart())
  const isOpen = ref(false) // for a cart drawer later

  // ----- getters (computed values update automatically) -----
  const count = computed(() => items.value.reduce((sum, item) => sum + item.qty, 0))
  const total = computed(() => items.value.reduce((sum, item) => sum + item.price * item.qty, 0))

  // ----- actions -----
  // product: { id, type: 'book' | 'stationery', name, price, variant? }
  function add(product, qty = 1) {
    const key = `${product.type}-${product.id}-${product.variant ?? ''}`
    const existing = items.value.find((item) => item.key === key)

    if (existing) {
      existing.qty += qty
    } else {
      items.value.push({ ...product, key, qty })
    }
  }

  function remove(key) {
    items.value = items.value.filter((item) => item.key !== key)
  }

  function setQty(key, qty) {
    const item = items.value.find((i) => i.key === key)
    if (!item) return
    if (qty <= 0) remove(key)
    else item.qty = qty
  }

  function clear() {
    items.value = []
  }

  // Save to the browser every time the cart changes
  watch(
    items,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage unavailable, ignore */
      }
    },
    { deep: true },
  )

  return { items, isOpen, count, total, add, remove, setQty, clear }
})