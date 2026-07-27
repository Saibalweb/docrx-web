import { AuthState, User } from "@/types/auth";
import type { DBAddressItem } from "@/services/profileService";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialAuthState: AuthState = {
  initialized: false,
  isAuthenticated: false,
  user: null,
  userInfo: null,
  addresses: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuthState,
  reducers: {
    login: (state: AuthState, action: PayloadAction<User>) => {
      state.initialized = true;
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
    },
    setInitialized: (state: AuthState) => {
      state.initialized = true;
    },
    addUserInfo: (state: AuthState, action:  PayloadAction<Partial<AuthState["userInfo"]>>) => {
      state.userInfo = { ...state.userInfo, ...action.payload };
    },
    setAddresses: (state: AuthState, action: PayloadAction<DBAddressItem[]>) => {
      state.addresses = action.payload;
    },
    logout: (state: AuthState) => {
      return { ...initialAuthState, initialized: true };
    },
  },
});

export const { login, logout, addUserInfo, setAddresses, setInitialized } = authSlice.actions;
export default authSlice.reducer;
