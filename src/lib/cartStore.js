import { useState, useEffect, useCallback } from 'react';

const CART_KEY = 'outback_cart';
const WISHLIST_KEY = 'outback_wishlist';
const COMPARE_KEY = 'outback_compare';
const RECENTLY_VIEWED_KEY = 'outback_recently_viewed';

function getStored(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function setStored(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new Event('storage-update'));
}

export function useCart() {
  const [items, setItems] = useState(() => getStored(CART_KEY));

  useEffect(() => {
    const handler = () => setItems(getStored(CART_KEY));
    window.addEventListener('storage-update', handler);
    return () => window.removeEventListener('storage-update', handler);
  }, []);

  const addItem = useCallback((product, quantity = 1) => {
    const current = getStored(CART_KEY);
    const existing = current.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      current.push({ ...product, quantity });
    }
    setStored(CART_KEY, current);
    window.dispatchEvent(new CustomEvent('cart-added', { detail: product }));
  }, []);

  const removeItem = useCallback((productId) => {
    const current = getStored(CART_KEY).filter(i => i.id !== productId);
    setStored(CART_KEY, current);
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const current = getStored(CART_KEY);
    const item = current.find(i => i.id === productId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      setStored(CART_KEY, current);
    }
  }, []);

  const clearCart = useCallback(() => setStored(CART_KEY, []), []);

  const total = items.reduce((sum, i) => sum + (i.sale_price || i.price) * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, addItem, removeItem, updateQuantity, clearCart, total, count };
}

export function useWishlist() {
  const [items, setItems] = useState(() => getStored(WISHLIST_KEY));

  useEffect(() => {
    const handler = () => setItems(getStored(WISHLIST_KEY));
    window.addEventListener('storage-update', handler);
    return () => window.removeEventListener('storage-update', handler);
  }, []);

  const toggleItem = useCallback((product) => {
    const current = getStored(WISHLIST_KEY);
    const exists = current.find(i => i.id === product.id);
    if (exists) {
      setStored(WISHLIST_KEY, current.filter(i => i.id !== product.id));
    } else {
      setStored(WISHLIST_KEY, [...current, product]);
    }
  }, []);

  const isInWishlist = useCallback((productId) => {
    return items.some(i => i.id === productId);
  }, [items]);

  return { items, toggleItem, isInWishlist };
}

export function useCompare() {
  const [items, setItems] = useState(() => getStored(COMPARE_KEY));

  useEffect(() => {
    const handler = () => setItems(getStored(COMPARE_KEY));
    window.addEventListener('storage-update', handler);
    return () => window.removeEventListener('storage-update', handler);
  }, []);

  const toggleItem = useCallback((product) => {
    const current = getStored(COMPARE_KEY);
    const exists = current.find(i => i.id === product.id);
    if (exists) {
      setStored(COMPARE_KEY, current.filter(i => i.id !== product.id));
    } else if (current.length < 4) {
      setStored(COMPARE_KEY, [...current, product]);
    }
  }, []);

  const isInCompare = useCallback((productId) => {
    return items.some(i => i.id === productId);
  }, [items]);

  const clearCompare = useCallback(() => setStored(COMPARE_KEY, []), []);

  return { items, toggleItem, isInCompare, clearCompare };
}

export function useRecentlyViewed() {
  const [items, setItems] = useState(() => getStored(RECENTLY_VIEWED_KEY));

  useEffect(() => {
    const handler = () => setItems(getStored(RECENTLY_VIEWED_KEY));
    window.addEventListener('storage-update', handler);
    return () => window.removeEventListener('storage-update', handler);
  }, []);

  const addItem = useCallback((product) => {
    const current = getStored(RECENTLY_VIEWED_KEY).filter(i => i.id !== product.id);
    setStored(RECENTLY_VIEWED_KEY, [product, ...current].slice(0, 10));
  }, []);

  return { items, addItem };
}