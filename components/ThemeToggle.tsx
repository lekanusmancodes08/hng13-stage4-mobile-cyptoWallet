import React from 'react';
import {  Moon, Sun } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';
import { styles } from '../styles/styles';
import { useTheme } from '../hooks/ThemeContext';

// Reusable Components
export const ThemeToggle = () => {
    const { isDark, toggleTheme, theme }:any = useTheme();
    return (
  
   <TouchableOpacity onPress={toggleTheme} style={[styles.themeToggle, { backgroundColor: theme.surface }]} activeOpacity={0.9}>
    {isDark ? (
    <Sun size={20} color={theme.primary} />
    ) : (
    <Moon size={20} color={theme.primary} />
    )}
   </TouchableOpacity>
    );
  };
  
