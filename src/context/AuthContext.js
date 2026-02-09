import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
    initializeAdmin();
  }, []);

  const initializeAdmin = async () => {
    try {
      const users = await AsyncStorage.getItem('users');
      if (!users) {
        const defaultAdmin = {
          id: uuidv4(),
          email: 'admin@hotelcrm.com',
          password: 'admin123',
          role: 'admin',
          name: 'System Admin',
          hotelId: null,
        };
        await AsyncStorage.setItem('users', JSON.stringify([defaultAdmin]));
      }
    } catch (error) {
      console.error('Error initializing admin:', error);
    }
  };

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      const users = await AsyncStorage.getItem('users');
      const parsedUsers = users ? JSON.parse(users) : [];
      
      const foundUser = parsedUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (foundUser) {
        await AsyncStorage.setItem('currentUser', JSON.stringify(foundUser));
        setUser(foundUser);
        return { success: true, role: foundUser.role };
      }
      return { success: false, message: 'Invalid email or password' };
    } catch (error) {
      return { success: false, message: 'Login failed' };
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('currentUser');
    setUser(null);
  };

  const addUser = async (userData) => {
    try {
      const users = await AsyncStorage.getItem('users');
      const parsedUsers = users ? JSON.parse(users) : [];
      
      const existingUser = parsedUsers.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
      if (existingUser) {
        return { success: false, message: 'Email already exists' };
      }

      const newUser = {
        id: uuidv4(),
        ...userData,
      };
      
      parsedUsers.push(newUser);
      await AsyncStorage.setItem('users', JSON.stringify(parsedUsers));
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to add user' };
    }
  };

  const updateUser = async (userId, userData) => {
    try {
      const users = await AsyncStorage.getItem('users');
      let parsedUsers = users ? JSON.parse(users) : [];
      
      const index = parsedUsers.findIndex(u => u.id === userId);
      if (index !== -1) {
        parsedUsers[index] = { ...parsedUsers[index], ...userData };
        await AsyncStorage.setItem('users', JSON.stringify(parsedUsers));
        return { success: true };
      }
      return { success: false, message: 'User not found' };
    } catch (error) {
      return { success: false, message: 'Failed to update user' };
    }
  };

  const deleteUser = async (userId) => {
    try {
      const users = await AsyncStorage.getItem('users');
      let parsedUsers = users ? JSON.parse(users) : [];
      parsedUsers = parsedUsers.filter(u => u.id !== userId);
      await AsyncStorage.setItem('users', JSON.stringify(parsedUsers));
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Failed to delete user' };
    }
  };

  const getUsersByHotel = async (hotelId) => {
    try {
      const users = await AsyncStorage.getItem('users');
      const parsedUsers = users ? JSON.parse(users) : [];
      return parsedUsers.filter(u => u.hotelId === hotelId);
    } catch (error) {
      return [];
    }
  };

  const getAllUsers = async () => {
    try {
      const users = await AsyncStorage.getItem('users');
      return users ? JSON.parse(users) : [];
    } catch (error) {
      return [];
    }
  };

  const canDeleteBookings = () => {
    return user && user.role === 'owner';
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      logout,
      addUser,
      updateUser,
      deleteUser,
      getUsersByHotel,
      getAllUsers,
      canDeleteBookings,
      isAdmin: () => user?.role === 'admin',
      isOwner: () => user?.role === 'owner',
      isManager: () => user?.role === 'manager',
    }}>
      {children}
    </AuthContext.Provider>
  );
};
