// import type { ComponentProps } from "react";
// import { Ionicons } from "@expo/vector-icons";
// import { Link, usePathname, type Href } from "expo-router";
// import {
//   Image,
//   Pressable,
//   ScrollView,
//   Text,
//   View,
//   type ImageSourcePropType,
// } from "react-native";

// import { SIDEBAR_ITEMS } from "@/lib/nav";

// type IconName = ComponentProps<typeof Ionicons>["name"];

// type SidebarProps = {
//   logoSource?: ImageSourcePropType;
//   supportHref?: Href;
// };

// export function Sidebar({ logoSource, supportHref }: SidebarProps = {}) {
//   const pathname = usePathname();

//   return (
//     <View className="relative w-[248px] shrink-0 self-stretch overflow-hidden border-r border-[#12343C] bg-[#041F28]">
//       <View
//         pointerEvents="none"
//         className="absolute -left-[246px] top-[230px] h-[350px] w-[350px] rounded-full border border-[#0B494D] bg-[#062932]"
//       />
//       <View
//         pointerEvents="none"
//         className="absolute -bottom-[280px] -right-[185px] h-[380px] w-[380px] rounded-full border border-[#0B494D] bg-[#062932]"
//       />

//       <View className="px-6 pb-7 pt-6">
//         {logoSource ? (
//           <Image
//             source={logoSource}
//             resizeMode="contain"
//             style={{ height: 48, width: 144, alignSelf: "flex-start" }}
//             accessible
//             accessibilityLabel="TrustLink"
//           />
//         ) : (
//           <View className="h-8 flex-row items-center gap-2">
//             <Ionicons name="shield-checkmark" size={26} color="#38DDC6" />
//             <Text className="text-lg font-sansBold text-white">TrustLink</Text>
//           </View>
//         )}
//       </View>

//       <ScrollView
//         className="min-h-0 flex-1"
//         contentContainerClassName="gap-1 px-3 pb-4"
//         showsVerticalScrollIndicator={false}
//       >
//         {SIDEBAR_ITEMS.map((item) => {
//           const href = item.href;
//           const active =
//             pathname === href ||
//             (href !== "/" && pathname.startsWith(`${href}/`));

//           return (
//             <Link key={href} href={href as Href} asChild>
//               <Pressable
//                 accessibilityRole="link"
//                 accessibilityState={{ selected: active }}
//                 className={`relative min-h-[44px] flex-row items-center gap-3 overflow-hidden rounded-[10px] border px-3 ${
//                   active
//                     ? "border-[#16847A] bg-[#075A56] active:bg-[#086560]"
//                     : "border-transparent hover:bg-[#0B343B] active:bg-[#10434A]"
//                 }`}
//               >
//                 {active && (
//                   <View
//                     pointerEvents="none"
//                     className="absolute left-0 top-[8px] bottom-[8px] w-[3px] rounded-full bg-[#42E7CE]"
//                   />
//                 )}

//                 <Ionicons
//                   name={item.icon as IconName}
//                   size={19}
//                   color={active ? "#FFFFFF" : "#AEC4CC"}
//                 />

//                 <Text
//                   numberOfLines={1}
//                   className={`min-w-0 flex-1 text-sm ${
//                     active
//                       ? "font-sansSemibold text-white"
//                       : "font-sansMedium text-[#C1D2D8]"
//                   }`}
//                 >
//                   {item.label}
//                 </Text>
//               </Pressable>
//             </Link>
//           );
//         })}
//       </ScrollView>

//       <View className="mx-3 gap-2 border-t border-[#164049] pb-5 pt-3">
//         {supportHref ? (
//           <Link href={supportHref} asChild>
//             <Pressable
//               accessibilityRole="link"
//               className="min-h-[44px] flex-row items-center gap-3 rounded-[10px] px-3 hover:bg-[#0B343B] active:bg-[#10434A]"
//             >
//               <Ionicons name="headset-outline" size={19} color="#AEC4CC" />
//               <Text className="text-sm font-sansMedium text-[#C1D2D8]">
//                 Help & Support
//               </Text>
//             </Pressable>
//           </Link>
//         ) : null}

//         <View className="flex-row items-center gap-2 px-3">
//           <View className="h-1.5 w-1.5 rounded-full bg-[#38DDC6]" />
//           <Text className="text-xs text-[#A1BAC2]">Solana · Devnet</Text>
//         </View>
//       </View>
//     </View>
//   );
// }


import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type RefObject,
} from "react";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Link, usePathname, type Href } from "expo-router";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SIDEBAR_ITEMS } from "@/lib/nav";

type IconName = ComponentProps<typeof Ionicons>["name"];
type NavItem = {
  href: string;
  label: string;
  icon?: string;
};

type SidebarProps = {
  logoSource?: ImageSourcePropType;
  supportHref?: Href;
};

type MobileBarProps = {
  items?: readonly NavItem[];
  blurTarget?: RefObject<View | null>;
};


const filledIcons: Record<string, IconName> = {
  overview: "home",
  dashboard: "home",
  activity: "pulse",
  disputes: "shield",
  profile: "person-circle",
  settings: "settings",
};

const mobileOrder = [
  "overview",
  "agreements",
  "leviAi",
  "activity",
  "profile",
];

function isResearch(item: NavItem) {
  return (
    /(?:^|\/)(research|tradeguard|leviai)(?:\/|$)/i.test(item.href) ||
    /^(research|tradeguard(?: ai)?|leviai)$/i.test(item.label.trim())
  );
}

function navKey(item: NavItem) {
  if (isResearch(item)) return "leviAi";

  const route = item.href.split("/").filter(Boolean).pop();

  if (!route || route === "dashboard") return "overview";
  if (route === "agreement") return "agreements";

  return route;
}

function navLabel(item: NavItem) {
  return isResearch(item) ? "LeviAI" : item.label;
}

function isActive(pathname: string, item: NavItem) {
  if (navKey(item) === "agreements" && /^\/agreement(?:\/|$)/.test(pathname)) {
    return true;
  }

  return (
    pathname === item.href ||
    (item.href !== "/" && pathname.startsWith(`${item.href}/`))
  );
}

function NavIcon({
  item,
  size,
  color,
}: {
  item: NavItem;
  size: number;
  color: string;
}) {
  const key = navKey(item);

  if (key === "agreements" || key === "leviAi") {
    return (
      <FontAwesome5
        name={key === "agreements" ? "handshake" : "robot"}
        solid
        size={size}
        color={color}
      />
    );
  }

  return (
    <Ionicons
      name={filledIcons[key] ?? "grid"}
      size={size}
      color={color}
    />
  );
}

const defaultMobileItems = mobileOrder.flatMap((key) => {
  const item = SIDEBAR_ITEMS.find((entry) => navKey(entry) === key);
  return item ? [item] : [];
});

export function Sidebar({
  logoSource,
  supportHref,
}: SidebarProps = {}) {
  const pathname = usePathname();

  return (
    <View className="relative w-[248px] shrink-0 self-stretch overflow-hidden border-r border-[#12343C] bg-[#041F28]">
      <View
        pointerEvents="none"
        className="absolute -bottom-[280px] -right-[185px] h-[380px] w-[380px] rounded-full border border-[#0B494D] bg-[#062932]"
      />

      <View className="px-6 pb-7 pt-6">
        {logoSource ? (
          <Image
            source={logoSource}
            resizeMode="contain"
            style={{ height: 48, width: 144, alignSelf: "flex-start" }}
            accessible
            accessibilityLabel="TrustLink"
          />
        ) : (
          <View className="flex-row items-center gap-2">
            <Ionicons name="shield-checkmark" size={26} color="#38DDC6" />
            <Text className="text-lg font-sansBold text-white">
              TrustLink
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        className="min-h-0 flex-1"
        contentContainerClassName="gap-1.5 px-3 pb-4"
        showsVerticalScrollIndicator={false}
      >
        {SIDEBAR_ITEMS.map((item) => {
          const selected = isActive(pathname, item);

          return (
            <Link key={item.href} href={item.href as Href} asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityState={{ selected }}
                className={`relative min-h-[46px] flex-row items-center gap-3 overflow-hidden rounded-xl px-3 ${
                  selected
                    ? "bg-[#075A56]"
                    : "hover:bg-[#0B343B] active:bg-[#10434A]"
                }`}
              >
                {selected && (
                  <View
                    pointerEvents="none"
                    className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-[#42E7CE]"
                  />
                )}

                <View className="w-6 items-center justify-center">
                  <NavIcon
                    item={item}
                    size={19}
                    color={selected ? "#FFFFFF" : "#B5CBD2"}
                  />
                </View>

                <Text
                  numberOfLines={1}
                  className={`min-w-0 flex-1 text-[14px] leading-5 ${
                    selected
                      ? "font-sansSemibold text-white"
                      : "font-sansMedium text-[#C1D2D8]"
                  }`}
                >
                  {navLabel(item)}
                </Text>
              </Pressable>
            </Link>
          );
        })}
      </ScrollView>

      <View className="mx-3 gap-2 border-t border-[#164049] pb-5 pt-3">
        {supportHref && (
          <Link href={supportHref} asChild>
            <Pressable
              accessibilityRole="link"
              className="min-h-[44px] flex-row items-center gap-3 rounded-xl px-3 hover:bg-[#0B343B] active:bg-[#10434A]"
            >
              <Ionicons name="headset" size={19} color="#B5CBD2" />
              <Text className="text-[14px] font-sansMedium text-[#C1D2D8]">
                Help &amp; Support
              </Text>
            </Pressable>
          </Link>
        )}

        <View className="flex-row items-center gap-2 px-3">
          <View className="h-1.5 w-1.5 rounded-full bg-[#38DDC6]" />
          <Text className="text-xs font-sans text-[#A1BAC2]">
            Solana · Devnet
          </Text>
        </View>
      </View>
    </View>
  );
}

export function MobileBar({
  items = defaultMobileItems,
  blurTarget,
}: MobileBarProps = {}) {
  const pathname = usePathname();
  const { bottom } = useSafeAreaInsets();
  const android = Platform.OS === "android";

  if (items.length === 0) return null;

  return (
    <View
      className="absolute inset-x-0 z-50 px-3"
      style={{ bottom: Math.max(bottom, 10) }}
      pointerEvents="box-none"
    >
      <View className="mx-auto w-full max-w-[480px] rounded-[26px] shadow-lg">
        <View className="relative overflow-hidden rounded-[26px] border border-[#B7E9E3]/35">
          <BlurView
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            tint="dark"
            intensity={65}
            {...(blurTarget ? { blurTarget } : {})}
            blurMethod={
              android && blurTarget ? "dimezisBlurViewSdk31Plus" : "none"
            }
          />

          <View className="flex-row items-stretch gap-0.5 bg-[#062832]/80 px-1.5 py-1.5">
            {items.map((item) => {
              const selected = isActive(pathname, item);
              const label = navLabel(item);

              return (
                <Link key={item.href} href={item.href as Href} asChild>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={label}
                    accessibilityState={{ selected }}
                    className={`min-h-[54px] min-w-0 flex-1 items-center justify-center gap-1 rounded-xl border-b-[3px] active:bg-[#FFFFFF]/10 ${
                      selected ? "border-[#00675F]" : "border-transparent"
                    }`}
                  >
                    <View
                      className={`h-9 w-12 items-center justify-center rounded-full ${
                        selected ? "bg-[#70EBD7]/20" : "bg-transparent"
                      }`}
                    >
                      <NavIcon
                        item={item}
                        size={20}
                        color={selected ? "#83F0DE" : "#C2D6DC"}
                      />
                    </View>
                  </Pressable>
                </Link>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}