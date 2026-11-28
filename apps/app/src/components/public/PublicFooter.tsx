
import { Image, Text, View, useWindowDimensions } from "react-native";

import { PublicLink } from "@/components/public/PublicLink";

interface FooterLink {
  label: string;
  href: string | null;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "TradeGuard AI", href: "/#tradeguard" },
      { label: "Agreements", href: "/#agreements" },
      { label: "Protected payments", href: "/#escrow" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Security", href: "/#security" },
      { label: "Help center", href: null },
      { label: "Guides", href: null },
      { label: "FAQs", href: null },
    ],
  },
];

function FooterNavigationColumn({ column }: { column: FooterColumn }) {
  return (
    <View className="min-w-[140px]">
      <Text className="font-sansSemibold text-[11px] tracking-[1.5px] uppercase text-brand-100/45">
        {column.title}
      </Text>

      <View className="mt-5 gap-4">
        {column.links.map((link) =>
          link.href ? (
            <PublicLink key={link.label} href={link.href}>
              <Text className="font-sans text-[14px] text-brand-100/75">
                {link.label}
              </Text>
            </PublicLink>
          ) : (
            <Text
              key={link.label}
              className="font-sans text-[14px] text-brand-100/35"
            >
              {link.label}
            </Text>
          ),
        )}
      </View>
    </View>
  );
}

export function PublicFooter() {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  return (
    <View className="w-full bg-brand-950">
      <View className="w-full max-w-[1280px] self-center px-6">
        {/* Main footer content */}
        <View
          className={`flex-wrap border-b border-brand-800 py-14 ${
            isWide ? "flex-row justify-between gap-12" : "flex-col gap-12"
          }`}
        >
          {/* Brand */}
          <View className="max-w-[340px]">
            <View className="flex-row items-center gap-3">
              <Image
                source={require("../../public/TrustLink Shield Logo.png")}
                style={{ height: 44, aspectRatio: 1536 / 1024 }}
                resizeMode="contain"
              />

              <Text className="font-display text-[25px] text-surface">
                TrustLink
              </Text>
            </View>

            <Text className="mt-5 font-sans text-[14px] leading-[24px] text-brand-100/65">
              Better decisions. Clearer agreements. More confident
              transactions.
            </Text>

            <Text className="mt-4 max-w-[300px] font-sans text-[12px] leading-[20px] text-brand-100/40">
              A better way to bring trust and structure to the work you do
              together.
            </Text>
          </View>

          {/* Navigation */}
          <View className="flex-row flex-wrap gap-x-16 gap-y-10">
            {FOOTER_COLUMNS.map((column) => (
              <FooterNavigationColumn
                key={column.title}
                column={column}
              />
            ))}
          </View>
        </View>

        {/* Bottom bar */}
        <View
          className={`py-6 ${
            isWide
              ? "flex-row items-center justify-between"
              : "flex-col gap-3"
          }`}
        >
          <Text className="font-sans text-[12px] text-brand-100/45">
            © {new Date().getFullYear()} TrustLink. All rights reserved.
          </Text>

          <Text className="font-sans text-[12px] text-brand-100/45">
            Built for clearer, more confident work.
          </Text>
        </View>
      </View>
    </View>
  );
}
