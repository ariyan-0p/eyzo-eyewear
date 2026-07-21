import { createContext, useContext, useReducer, useCallback } from 'react'
import { useSiteSale } from './SiteSaleContext'
import { effectivePrice as priceFor } from '../utils/pricing'

const CartContext = createContext(null)

const getId = (item) => item._id || item.id

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const payloadId = getId(action.payload)
      const existing = state.items.find(i => getId(i) === payloadId)
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            getId(i) === payloadId
              // bump quantity; adopt the latest tint selection if one was passed
              ? { ...i, quantity: i.quantity + 1, tint: action.payload.tint !== undefined ? action.payload.tint : i.tint }
              : i
          ),
        }
      }
      return { ...state, items: [...state.items, { ...action.payload, quantity: 1 }] }
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => getId(i) !== action.payload) }
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(i =>
          getId(i) === action.payload.id
            ? { ...i, quantity: Math.max(0, action.payload.quantity) }
            : i
        ).filter(i => i.quantity > 0),
      }
    case 'CLEAR_CART':
      return { ...state, items: [] }
    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen }
    case 'SET_CART_OPEN':
      return { ...state, isOpen: action.payload }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], isOpen: false })
  const { siteSale } = useSiteSale()

  const addItem = useCallback((product) => {
    dispatch({ type: 'ADD_ITEM', payload: product })
    dispatch({ type: 'SET_CART_OPEN', payload: true })
  }, [])

  const removeItem = useCallback((id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id })
  }, [])

  const updateQuantity = useCallback((id, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' })
  }, [])

  const toggleCart = useCallback(() => {
    dispatch({ type: 'TOGGLE_CART' })
  }, [])

  const setCartOpen = useCallback((open) => {
    dispatch({ type: 'SET_CART_OPEN', payload: open })
  }, [])

  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0)
  const total = state.items.reduce((sum, i) => sum + priceFor(i, siteSale) * i.quantity, 0)
  const totalOriginal = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const savings = totalOriginal - total

  return (
    <CartContext.Provider value={{
      items: state.items,
      isOpen: state.isOpen,
      itemCount,
      total,
      totalOriginal,
      savings,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      toggleCart,
      setCartOpen,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
