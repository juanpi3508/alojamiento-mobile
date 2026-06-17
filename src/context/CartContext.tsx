import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CartContext as CartCtx, CartItem } from '../types';

const STORAGE_KEY = 'cart_v1';

interface PersistedCart {
  context: CartCtx | null;
  items: CartItem[];
}

interface CartState {
  context: CartCtx | null;
  items: CartItem[];
  count: number;
  noches: number;
  subtotal: number;
  isEmpty: boolean;
  setContext: (ctx: CartCtx) => void;
  addItem: (item: Omit<CartItem, 'cantidad'> & { cantidad?: number }) => void;
  updateQuantity: (tipoHabitacionGuid: string, cantidad: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartState | null>(null);

function calcNoches(fechaInicio: string, fechaFin: string): number {
  const a = new Date(fechaInicio).getTime();
  const b = new Date(fechaFin).getTime();
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [context, setContextState] = useState<CartCtx | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as PersistedCart;
        setContextState(parsed.context);
        setItems(parsed.items ?? []);
      } catch {
        // ignore corrupt storage
      }
    });
  }, []);

  const persist = useCallback((ctx: CartCtx | null, its: CartItem[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ context: ctx, items: its }));
  }, []);

  const setContext = useCallback(
    (ctx: CartCtx) => {
      if (
        context &&
        items.length > 0 &&
        (context.sucursalGuid !== ctx.sucursalGuid ||
          context.fechaInicio !== ctx.fechaInicio ||
          context.fechaFin !== ctx.fechaFin)
      ) {
        throw new Error(
          'El carrito ya tiene habitaciones de otra sucursal o fechas. Vacíalo primero.',
        );
      }
      setContextState(ctx);
      persist(ctx, items);
    },
    [context, items, persist],
  );

  const addItem = useCallback(
    (item: Omit<CartItem, 'cantidad'> & { cantidad?: number }) => {
      const qty = item.cantidad ?? 1;
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.tipoHabitacionGuid === item.tipoHabitacionGuid);
        let next: CartItem[];
        if (idx >= 0) {
          next = [...prev];
          next[idx] = {
            ...next[idx],
            cantidad: Math.min(next[idx].cantidad + qty, item.maxDisponibles),
          };
        } else {
          next = [...prev, { ...item, cantidad: Math.min(qty, item.maxDisponibles) }];
        }
        persist(context, next);
        return next;
      });
    },
    [context, persist],
  );

  const updateQuantity = useCallback(
    (tipoHabitacionGuid: string, cantidad: number) => {
      setItems((prev) => {
        const next =
          cantidad <= 0
            ? prev.filter((i) => i.tipoHabitacionGuid !== tipoHabitacionGuid)
            : prev.map((i) =>
                i.tipoHabitacionGuid === tipoHabitacionGuid
                  ? { ...i, cantidad: Math.min(cantidad, i.maxDisponibles) }
                  : i,
              );
        persist(context, next);
        return next;
      });
    },
    [context, persist],
  );

  const clear = useCallback(() => {
    setContextState(null);
    setItems([]);
    AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const noches = context ? calcNoches(context.fechaInicio, context.fechaFin) : 0;
  const subtotal = items.reduce(
    (acc, i) => acc + i.precioBase * i.cantidad * noches,
    0,
  );
  const count = items.reduce((acc, i) => acc + i.cantidad, 0);

  const value = useMemo(
    () => ({
      context,
      items,
      count,
      noches,
      subtotal,
      isEmpty: items.length === 0,
      setContext,
      addItem,
      updateQuantity,
      clear,
    }),
    [context, items, count, noches, subtotal, setContext, addItem, updateQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}

export function formatDateISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}
