import { useState } from "react";
import { Text, View } from "react-native";

import { NavigationDropdown } from "@/components/public/NavigationDropdown";
import { PublicLink } from "@/components/public/PublicLink";
import { PUBLIC_NAV_ITEMS } from "@/lib/public-navigation";

/** Desktop center navigation — direct links plus dropdown triggers. */
export function DesktopNavigation() {
  const [openLabel, setOpenLabel] = useState<string | null>(null);

  return (
    <View className="flex-row items-center gap-1">
      {PUBLIC_NAV_ITEMS.map((item) =>
        item.children ? (
          <NavigationDropdown
            key={item.label}
            item={item}
            open={openLabel === item.label}
            onOpenChange={(open) => setOpenLabel(open ? item.label : null)}
          />
        ) : (
          <PublicLink
            key={item.label}
            href={item.href!}
            className="px-3 py-2 rounded-input"
          >
            <Text className="text-body text-textPrimary">{item.label}</Text>
          </PublicLink>
        ),
      )}
    </View>
  );
}
