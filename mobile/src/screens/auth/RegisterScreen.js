import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    
    const result = await register(name, email, password);
    if (!result.success) {
      setError(result.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <LinearGradient
        colors={['rgba(37, 99, 235, 0.1)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 400 }}
      />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center px-6"
      >
        <View className="mb-10">
          <Text className="text-4xl font-extrabold text-slate-900 mb-2">Create Account</Text>
          <Text className="text-slate-500 text-base">Join Fince to elevate your financial intelligence.</Text>
        </View>

        <View className="bg-white/80 border border-slate-200/60 rounded-3xl p-6 shadow-sm overflow-hidden relative">
          <View className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full" />
          
          {error ? (
            <View className="bg-red-50 border border-red-100 p-3 rounded-xl mb-4">
              <Text className="text-red-600 text-xs font-bold text-center">{error}</Text>
            </View>
          ) : null}

          <View className="space-y-4">
            <View>
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Full Name</Text>
              <TextInput
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800"
                placeholder="John Doe"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View>
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1 mt-3">Email Address</Text>
              <TextInput
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800"
                placeholder="hello@example.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View>
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1 mt-3">Password</Text>
              <TextInput
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800"
                placeholder="••••••••"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity 
              onPress={handleRegister}
              disabled={loading}
              className="w-full mt-6 py-4 rounded-xl items-center justify-center shadow-lg"
              style={{ backgroundColor: '#3B82F6', shadowColor: '#3B82F6', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-base">Sign Up</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-row justify-center mt-8">
          <Text className="text-slate-500">Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text className="text-blue-600 font-bold">Sign In</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
