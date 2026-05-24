import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import { Platform } from 'react-native';

const AuthContext = createContext();

// Make sure this points to your local machine's IP (e.g., 192.168.x.x) for Android emulator/device
// Use 10.0.2.2 for Android Emulator connecting to localhost
export const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const getToken = async () => {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem('token');
      } catch (e) {
        return null;
      }
    }
    return await SecureStore.getItemAsync('token');
  };

  const saveToken = async (value) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem('token', value);
      } catch (e) {}
    } else {
      await SecureStore.setItemAsync('token', value);
    }
  };

  const deleteToken = async () => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem('token');
      } catch (e) {}
    } else {
      await SecureStore.deleteItemAsync('token');
    }
  };

  useEffect(() => {
    checkToken();
  }, []);

  const checkToken = async () => {
    try {
      const storedToken = await getToken();
      if (storedToken) {
        setToken(storedToken);
        axios.defaults.headers.common['token'] = storedToken;
        await fetchUser(storedToken);
      }
    } catch (error) {
      console.error('Error checking token:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async (userToken) => {
    try {
      const res = await axios.get(`${API_URL}/api/user/profile`, {
        headers: { token: userToken }
      });
      if (res.data.success) {
        setUser(res.data.user);
      }
    } catch (err) {
      console.error('Fetch user error:', err);
      logout();
    }
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/api/user/login`, { email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        await saveToken(res.data.token);
        axios.defaults.headers.common['token'] = res.data.token;
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { 
         success: false, 
         message: err.response?.data?.message || 'Login failed. Please check your network connection.' 
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await axios.post(`${API_URL}/api/user/register`, { name, email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        await saveToken(res.data.token);
        axios.defaults.headers.common['token'] = res.data.token;
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || 'Registration failed.' 
      };
    }
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['token'];
    await deleteToken();
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
