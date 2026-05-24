import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator, SafeAreaView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth, API_URL } from '../../context/AuthContext';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';

export default function UploadInvoiceScreen({ navigation }) {
  const { token } = useAuth();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
      setError('');
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      setError("You've refused to allow this app to access your camera!");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!image) {
      setError('Please select or capture an image first');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    
    // In React Native, the URI is what we send in FormData
    const localUri = image.uri;
    const filename = localUri.split('/').pop() || 'invoice.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image`;

    // React Native expects the file object to be formatted like this
    // Wait! In React Native Web, image.uri might be a blob or data URL.
    // It's safer to use the file object if available (on web), or uri on native.
    if (Platform.OS === 'web') {
      try {
        const res = await fetch(localUri);
        const blob = await res.blob();
        formData.append('invoice', blob, filename);
      } catch (err) {
        formData.append('invoice', { uri: localUri, name: filename, type });
      }
    } else {
      formData.append('invoice', { uri: localUri, name: filename, type });
    }

    try {
      const res = await axios.post(`${API_URL}/api/invoices/upload`, formData, {
        headers: { 
          token,
          'Content-Type': 'multipart/form-data',
        }
      });
      
      if (res.data.success) {
        setImage(null);
        alert('Invoice processed successfully!');
        // Optionally navigate to transactions
        navigation.navigate('History'); 
      } else {
        setError(res.data.message || 'Error processing invoice');
      }
    } catch (err) {
      console.error('Upload Error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <LinearGradient
        colors={['rgba(139, 92, 246, 0.05)', 'rgba(59, 130, 246, 0.05)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 600 }}
      />
      
      <View className="flex-1 px-6 pt-6">
        <Text className="text-3xl font-extrabold text-slate-900 mb-2">Scan Receipt</Text>
        <Text className="text-slate-500 text-sm mb-8">
          Take a photo or upload an image of your receipt. Our AI will extract the merchant, date, and amount automatically.
        </Text>

        {error ? (
          <View className="bg-red-50 border border-red-100 p-3 rounded-xl mb-4">
            <Text className="text-red-600 text-xs font-bold text-center">{error}</Text>
          </View>
        ) : null}

        <View className="bg-white/80 border border-slate-200/60 rounded-3xl p-6 shadow-sm items-center justify-center mb-6 min-h-[300px]">
          {image ? (
            <Image source={{ uri: image.uri }} className="w-full h-full rounded-xl" resizeMode="contain" />
          ) : (
            <View className="items-center justify-center space-y-4">
              <View className="w-20 h-20 bg-purple-100 rounded-full items-center justify-center mb-4">
                <Text className="text-4xl">📸</Text>
              </View>
              <Text className="text-slate-400 font-bold text-center px-4">
                No image selected. Use the buttons below to scan your receipt.
              </Text>
            </View>
          )}
        </View>

        <View className="flex-row justify-between mb-6">
          <TouchableOpacity 
            onPress={takePhoto}
            disabled={loading}
            className="flex-1 bg-white border border-purple-200 py-4 rounded-xl items-center mr-2 shadow-sm"
          >
            <Text className="text-purple-600 font-bold">Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={pickImage}
            disabled={loading}
            className="flex-1 bg-white border border-purple-200 py-4 rounded-xl items-center ml-2 shadow-sm"
          >
            <Text className="text-purple-600 font-bold">Gallery</Text>
          </TouchableOpacity>
        </View>

        {image && (
          <TouchableOpacity 
            onPress={handleUpload}
            disabled={loading}
            className="w-full py-4 rounded-xl items-center justify-center shadow-lg"
            style={{ backgroundColor: '#8B5CF6', shadowColor: '#8B5CF6', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-base">Analyze Receipt</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
