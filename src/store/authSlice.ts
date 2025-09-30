import { AuthState, User } from "@/types/auth";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialAuthState: AuthState = {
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
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
    },
    addUserInfo: (state: AuthState, action:  PayloadAction<Partial<AuthState["userInfo"]>>) => {
      state.userInfo = { ...state.userInfo, ...action.payload };
    },
    setAddresses: (state: AuthState, action: PayloadAction<Partial<AuthState["addresses"]>>) => {
      state.addresses = { ...state.addresses, ...action.payload };
    },
    logout: (state: AuthState) => {
      state = initialAuthState;
    },
  },
});

export const { login, logout, addUserInfo, setAddresses } = authSlice.actions;
export default authSlice.reducer;
