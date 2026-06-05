import { createContext, useContext, useState, ReactNode } from 'react';

import { Dish, Drink, DRINKS } from '@/data/dishes';

export type CartItem = {
  dish: Dish;
  quantity: number;
  removedIngredients: string[];
  drink: Drink;
};

type CartContextType = {
  items: CartItem[];
  itemCount: number;
  total: number;
  addItem: (dish: Dish, quantity: number, removedIngredients: string[], drink: Drink) => void;
  removeItem: (dishId: string) => void;
  updateQty: (dishId: string, qty: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType>({
  items: [],
  itemCount: 0,
  total: 0,
  addItem: () => {},
  removeItem: () => {},
  updateQty: () => {},
  clearCart: () => {},
});

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function addItem(dish: Dish, quantity: number, removedIngredients: string[], drink: Drink) {
    setItems((prev) => {
      const existing = prev.find((i) => i.dish.id === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.dish.id === dish.id
            ? { ...i, quantity: i.quantity + quantity, removedIngredients, drink }
            : i
        );
      }
      return [...prev, { dish, quantity, removedIngredients, drink }];
    });
  }

  function removeItem(dishId: string) {
    setItems((prev) => prev.filter((i) => i.dish.id !== dishId));
  }

  function updateQty(dishId: string, qty: number) {
    if (qty <= 0) {
      removeItem(dishId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.dish.id === dishId ? { ...i, quantity: qty } : i)));
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + (i.dish.price + i.drink.price) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, itemCount, total, addItem, removeItem, updateQty, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
