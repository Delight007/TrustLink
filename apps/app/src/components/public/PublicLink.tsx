import { router, usePathname } from "expo-router";
import { Platform, Pressable, type PressableProps } from "react-native";

interface PublicLinkProps extends Omit<PressableProps, "onPress"> {
  href: string;
  onPress?: () => void;
}

/**
 * Link for public-site navigation. Handles "/#section" anchor hrefs by
 * scrolling to the element (sections carry matching nativeID props)
 * instead of treating the hash as a route. Other hrefs use the router.
 */
export function PublicLink({ href, onPress, ...props }: PublicLinkProps) {
  const pathname = usePathname();

  const handlePress = () => {
    onPress?.();
    const hashIndex = href.indexOf("#");
    if (Platform.OS === "web" && hashIndex !== -1) {
      const hash = href.slice(hashIndex + 1);
      const scroll = () => {
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `/#${hash}`);
      };
      if (pathname === "/") {
        scroll();
      } else {
        router.push("/");
        setTimeout(scroll, 300);
      }
      return;
    }
    // On native there is no scroll target — navigate to the section's
    // parent path without the hash so no bogus route is pushed.
    const path = hashIndex === -1 ? href : href.slice(0, hashIndex) || "/";
    router.push(path as never);
  };

  return (
    <Pressable accessibilityRole="link" onPress={handlePress} {...props} />
  );
}
