import { View, Text, Pressable } from 'react-native';
import { useState } from 'react';

export default function HomeScreen() {
  const [isStreaming, setIsStreaming] = useState(false);

  return (
    <View className="flex-1 items-center justify-center p-4">
      <Text className="text-3xl font-bold text-white mb-2">RemoteMic</Text>
      <Text className="text-gray-400 text-center mb-8">
        Stream your phone's microphone to your computer
      </Text>

      <View className="w-40 h-40 rounded-full border-4 border-blue-500 items-center justify-center mb-8">
        <View
          className={`w-32 h-32 rounded-full ${
            isStreaming ? 'bg-red-500' : 'bg-blue-500'
          } items-center justify-center`}
        >
          <Text className="text-white text-lg font-bold">
            {isStreaming ? 'LIVE' : 'OFF'}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => setIsStreaming(!isStreaming)}
        className={`px-8 py-4 rounded-xl ${
          isStreaming ? 'bg-red-600' : 'bg-blue-600'
        }`}
      >
        <Text className="text-white font-bold text-lg">
          {isStreaming ? 'Stop Streaming' : 'Start Streaming'}
        </Text>
      </Pressable>

      <View className="mt-8 p-4 bg-gray-800/50 rounded-lg">
        <Text className="text-gray-400 text-center">
          Looking for devices...
        </Text>
      </View>
    </View>
  );
}
