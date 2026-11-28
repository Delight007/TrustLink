import { Component, type ReactNode } from "react";
import { ScrollView, Text } from "react-native";

type Props = { children: ReactNode };
type State = { error: Error | null; stack: string };

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null, stack: "" };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  override componentDidCatch(
    error: Error,
    info: { componentStack?: string },
  ) {
    this.setState({ stack: info.componentStack ?? "" });
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  override render() {
    if (this.state.error) {
      return (
        <ScrollView className="flex-1 bg-white p-4">
          <Text className="text-lg font-bold text-red-600">
            {this.state.error.message}
          </Text>
          <Text className="mt-4 text-xs font-mono text-gray-700">
            {this.state.stack}
          </Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}
