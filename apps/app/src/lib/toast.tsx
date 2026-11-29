import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

type ToastKind = "success" | "error" | "info";

type Toast = {
  id: number;
  kind: ToastKind;
  message: string;
};

type ToastContextValue = {
  toast: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

const KIND_STYLES: Record<
  ToastKind,
  { bg: string; icon: keyof typeof Ionicons.glyphMap; iconColor: string }
> = {
  success: { bg: "#0B5D4F", icon: "checkmark-circle", iconColor: "#7EF0C8" },
  error: { bg: "#7A1F1F", icon: "alert-circle", iconColor: "#FFB4A8" },
  info: { bg: "#0B4248", icon: "information-circle", iconColor: "#80E9D9" },
};

const AUTO_DISMISS_MS = 4500;

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);
  const style = KIND_STYLES[toast.kind];

  React.useEffect(() => {
    progress.value = withTiming(1, { duration: 280 });
    const timer = setTimeout(() => {
      progress.value = withTiming(0, { duration: 200 }, (finished) => {
        if (finished) runOnJS(onDismiss)(toast.id);
      });
    }, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (progress.value - 1) * -24 }],
  }));

  return (
    <Animated.View
      style={[
        animStyle,
        {
          position: "absolute",
          top: insets.top + 8,
          left: 16,
          right: 16,
          zIndex: 9999,
          elevation: 9999,
        },
      ]}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={() => onDismiss(toast.id)}
        className="flex-row items-center gap-3 rounded-2xl px-4 py-3"
        style={{ backgroundColor: style.bg, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" } as object}
        accessibilityRole="alert"
      >
        <Ionicons name={style.icon} size={20} color={style.iconColor} />
        <Text className="flex-1 text-sm font-sans text-white" numberOfLines={3}>
          {toast.message}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, kind: ToastKind = "info") => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-2), { id, kind, message }]);
    },
    [],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} onDismiss={dismiss} />
      ))}
    </ToastContext.Provider>
  );
}
