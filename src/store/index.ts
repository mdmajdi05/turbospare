import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { QuoteContext } from "@/lib/mail";

const quote = createSlice({
  name: "quote",
  initialState: { open: false, context: {} as QuoteContext },
  reducers: {
    openQuote(s, a: PayloadAction<QuoteContext | undefined>) { s.open = true; s.context = a.payload ?? {}; },
    closeQuote(s) { s.open = false; },
  },
});

const ui = createSlice({
  name: "ui",
  initialState: { mobileNav: false },
  reducers: {
    setMobileNav(s, a: PayloadAction<boolean>) { s.mobileNav = a.payload; },
  },
});

export const { openQuote, closeQuote } = quote.actions;
export const { setMobileNav } = ui.actions;

export const makeStore = () => configureStore({ reducer: { quote: quote.reducer, ui: ui.reducer } });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
