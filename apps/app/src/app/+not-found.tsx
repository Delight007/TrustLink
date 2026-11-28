import { Link, Stack } from "expo-router";
import { Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Not found" }} />
      <View className="flex-1 items-center justify-center p-6 bg-canvas">
        <Text className="text-pageTitle text-textPrimary mb-4">
          Page not found
        </Text>
        <Link href="/" asChild>
          <Text className="text-button text-brand-600">Go home</Text>
        </Link>
      </View>
    </>
  );
}
