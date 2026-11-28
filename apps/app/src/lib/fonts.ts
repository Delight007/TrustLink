import { useFonts } from "expo-font";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

/** Loads the TrustLink type system: Inter (UI) + Instrument Serif (display). */
export function useAppFonts() {
  return useFonts({
    InterRegular: Inter_400Regular,
    InterMedium: Inter_500Medium,
    InterSemiBold: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    InstrumentSerif: require("../../assets/fonts/InstrumentSerif-Regular.ttf"),
    "InstrumentSerif-Italic": require("../../assets/fonts/InstrumentSerif-Italic.ttf"),
  });
}
