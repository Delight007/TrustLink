import { useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  tradeguardApi,
  voiceApi,
  type ResearchInput,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

const artwork = require("../../public/Luminous teal T shield over circuitry.png");

export type TradeGuardSource = {
  title: string;
  url: string;
};

export type TradeGuardReply = {
  text: string;
  sources?: TradeGuardSource[] | undefined;
};

export type TradeGuardMessage = {
  role: "user" | "assistant";
  text: string;
  sources?: TradeGuardSource[] | undefined;
};

type TradeGuardScreenProps = {
  userName?: string | undefined;
  onChat?:
    | ((conversation: readonly TradeGuardMessage[]) => Promise<TradeGuardReply>)
    | undefined;
};

function MessageBubble({ message }: { message: TradeGuardMessage }) {
  const [sourceError, setSourceError] = useState<string | null>(null);

  if (message.role === "user") {
    return (
      <View className="max-w-[90%] self-end rounded-2xl rounded-br-md bg-[#14545B] px-4 py-3 sm:max-w-[78%]">
        <Text selectable className="text-sm font-sans leading-6 text-white">
          {message.text}
        </Text>
      </View>
    );
  }

  const sources = (message.sources ?? []).filter((source) =>
    /^https?:\/\//i.test(source.url),
  );

  async function openSource(url: string) {
    setSourceError(null);

    try {
      await Linking.openURL(url);
    } catch {
      setSourceError("Could not open this source.");
    }
  }

  return (
    <View className="max-w-full flex-row items-start gap-2.5 sm:gap-3">
      <View className="h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0B4248]">
        <Ionicons name="shield-checkmark" size={17} color="#80E9D9" />
      </View>

      <View className="min-w-0 flex-1 gap-2 rounded-2xl rounded-tl-md border border-[#23535B] bg-[#092932]/95 p-3.5 sm:p-4">
        <Text className="text-xs font-sansSemibold text-[#91E7DB]">
          TradeGuard AI
        </Text>

        <Text selectable className="text-sm font-sans leading-6 text-[#ECF7F7]">
          {message.text}
        </Text>

        {sources.length > 0 && (
          <View className="mt-1 gap-1 border-t border-[#28515A] pt-2">
            <Text className="text-xs font-sansSemibold text-[#B7D5D8]">
              Sources
            </Text>

            {sources.map((source) => (
              <Pressable
                key={source.url}
                onPress={() => void openSource(source.url)}
                accessibilityRole="link"
                className="min-h-[44px] flex-row items-center gap-2 self-start"
              >
                <Ionicons name="open-outline" size={14} color="#80E9D9" />
                <Text className="shrink text-xs font-sansSemibold text-[#80E9D9]">
                  {source.title || source.url}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {sourceError && (
          <Text
            accessibilityRole="alert"
            className="text-xs font-sans text-[#FFB8AD]"
          >
            {sourceError}
          </Text>
        )}
      </View>
    </View>
  );
}

const SECTION_LABELS: Record<string, string> = {
  executive_summary: "Executive summary",
  scope_and_limitations: "Scope & limitations",
  public_presence: "Public presence",
  contact_details_observed: "Contact details observed",
  consistency_observations: "Consistency observations",
  missing_information: "Missing information",
  transaction_questions: "Questions to ask the counterparty",
  suggested_precautions: "Suggested precautions",
  sources_reviewed: "Sources reviewed",
};

function stringifyValue(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(stringifyValue).filter(Boolean).join("\n");
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => `${k}: ${stringifyValue(v)}`)
      .filter((l) => !l.endsWith(": "))
      .join("\n");
  }
  return "";
}

function formatReport(
  report: Record<string, unknown>,
  status: string,
): string {
  const parts: string[] = [];
  for (const [key, label] of Object.entries(SECTION_LABELS)) {
    const body = stringifyValue(report[key]);
    if (body.trim()) {
      parts.push(`**${label}**\n${body}`);
    }
  }
  const meta = report._meta as { scrape_error?: string | null } | undefined;
  if (meta?.scrape_error || status === "partial" || status === "failed") {
    parts.push(
      `Note: ${status === "failed" ? "research could not complete" : "some sources could not be retrieved"} — treat this report as incomplete.`,
    );
  }
  return parts.length
    ? parts.join("\n\n")
    : "Research completed but the report came back empty. Try rephrasing or adding the counterparty's website URL.";
}

/** Extract a research subject (URL or name) from a chat message. */
function parseResearchInput(text: string): ResearchInput {
  const urlMatch = text.match(/https?:\/\/[^\s)"']+/i);
  if (urlMatch) {
    return { url: urlMatch[0], context: text.slice(0, 300) };
  }
  const cleaned = text
    .replace(/^(please\s+)?(research|check|look up|lookup|investigate|analyze|analyse)\s+/i, "")
    .replace(/[?.!]+$/, "")
    .trim();
  const input: ResearchInput = {
    name: (cleaned || text).slice(0, 200),
  };
  if (text.length > 60) input.context = text.slice(0, 300);
  return input;
}

async function runResearch(
  token: string,
  conversation: readonly TradeGuardMessage[],
): Promise<TradeGuardReply> {
  const lastUser = [...conversation]
    .reverse()
    .find((m) => m.role === "user");
  const res = await tradeguardApi.research(
    token,
    parseResearchInput(lastUser?.text ?? ""),
  );
  return {
    text: formatReport(res.report, res.status),
    sources: res.sources.map((s) => ({
      title: s.source_url,
      url: s.source_url,
    })),
  };
}

function ChatComposer({
  value,
  onChange,
  onSend,
  busy,
  connected,
  onVoice,
  voiceBusy,
  recording,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  busy: boolean;
  connected: boolean;
  onVoice?: (() => void) | undefined;
  voiceBusy?: boolean | undefined;
  recording?: boolean | undefined;
}) {
  const disabled = busy || !connected || !value.trim();

  return (
    <View className="w-full max-w-[620px] self-center gap-2">
      <View className="flex-row items-center gap-2 rounded-full border border-[#2B626B] bg-[#10343E] py-1 pl-4 pr-1">
        <TextInput
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSend}
          editable={!busy && connected}
          autoFocus={false}
          returnKeyType="send"
          blurOnSubmit={false}
          underlineColorAndroid="transparent"
          accessibilityLabel="Message TradeGuard AI"
          placeholder="Ask TradeGuard AI..."
          placeholderTextColor="#AEC9CF"
          className="h-[42px] min-w-0 flex-1 bg-transparent px-1 text-sm font-sans leading-5 text-white web:focus:outline-none"
        />

        {onVoice ? (
          <Pressable
            onPress={onVoice}
            disabled={voiceBusy || busy}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={recording ? "Stop recording" : "Voice input"}
            className={`h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              recording ? "bg-[#B42318]" : "bg-[#0B4248]"
            } active:opacity-80 disabled:opacity-40`}
          >
            {voiceBusy ? (
              <ActivityIndicator size="small" color="#ECF7F7" />
            ) : (
              <Ionicons
                name={recording ? "stop" : "mic"}
                size={18}
                color="#ECF7F7"
              />
            )}
          </Pressable>
        ) : null}

        <Pressable
          onPress={onSend}
          disabled={disabled}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled, busy }}
          className="h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#71E4D1] active:bg-[#53CDBA] disabled:opacity-40"
        >
          {busy ? (
            <ActivityIndicator size="small" color="#062B32" />
          ) : (
            <Ionicons name="arrow-up" size={19} color="#062B32" />
          )}
        </Pressable>
      </View>

      {!connected && (
        <Text className="text-center text-xs font-sans text-[#C2DDE0]">
          Live research is unavailable.
        </Text>
      )}
    </View>
  );
}
export function TradeGuardScreen({
  userName,
  onChat,
}: TradeGuardScreenProps) {
  const [messages, setMessages] = useState<TradeGuardMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const { token } = useAuth();
  const recorderRef = useRef<{ stop: () => void } | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const scrollRef = useRef<ScrollView>(null);
  const inFlight = useRef(false);
  const { width } = useWindowDimensions();
  const showMobileBar = width < 768;
  const firstName = userName?.trim().split(/\s+/)[0];
  const hasConversation = messages.length > 0;

  async function sendMessage() {
    const text = input.trim();

    if (!text || !onChat || inFlight.current) return;

    const nextMessages: TradeGuardMessage[] = [
      ...messages,
      { role: "user", text },
    ];

    inFlight.current = true;
    setBusy(true);
    setError(null);
    setInput("");
    setMessages(nextMessages);

    try {
      const reply = await onChat(nextMessages);

      if (!reply.text.trim()) {
        throw new Error("TradeGuard returned an empty reply. Try again.");
      }

      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text: reply.text,
          sources: reply.sources,
        },
      ]);
    } catch (cause) {
      setMessages(messages);
      setInput(text);
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not get a response. Try again.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function toggleVoice() {
    if (!token || voiceBusy) return;
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    try {
      const nav = (globalThis as { navigator?: unknown }).navigator as {
        mediaDevices?: { getUserMedia: (c: { audio: boolean }) => Promise<MediaStream> };
      };
      const w = globalThis as unknown as {
        MediaRecorder?: new (stream: MediaStream) => {
          start: () => void;
          stop: () => void;
          mimeType: string;
          ondataavailable: ((e: { data: Blob }) => void) | null;
          onstop: (() => void) | null;
        };
      };
      if (!nav?.mediaDevices || !w.MediaRecorder) {
        setError("Voice input is only available in the browser.");
        return;
      }
      const stream = await nav.mediaDevices.getUserMedia({ audio: true });
      const rec = new w.MediaRecorder(stream);
      audioChunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, {
          type: rec.mimeType || "audio/webm",
        });
        recorderRef.current = null;
        setRecording(false);
        void (async () => {
          setVoiceBusy(true);
          try {
            const res = await voiceApi.transcribe(token, blob);
            if (res.text.trim()) setInput(res.text);
          } catch {
            setError("Voice transcription failed — is ElevenLabs configured?");
          } finally {
            setVoiceBusy(false);
          }
        })();
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
      setError(null);
    } catch {
      setError("Microphone access was denied.");
    }
  }

  const composer = (
    <ChatComposer
      value={input}
      onChange={(value) => {
        setInput(value);
        setError(null);
      }}
      onSend={() => void sendMessage()}
      busy={busy}
      connected={Boolean(onChat)}
      onVoice={Platform.OS === "web" && token ? toggleVoice : undefined}
      voiceBusy={voiceBusy}
      recording={recording}
    />
  );

  return (
    <View className="relative flex-1 overflow-hidden bg-[#041C25]">
    <View
  pointerEvents="none"
  className="absolute inset-0"
>
  <Image
    source={artwork}
    resizeMode="cover"
    accessible={false}
    style={{ width: "100%", height: "100%" }}
  />
</View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="mx-auto w-full min-w-0 max-w-[960px] flex-1 px-4 sm:px-6">
          {hasConversation ? (
            <>
              <View className="self-center pb-2 pt-4">
                <Text className="text-sm font-sansSemibold text-[#E6F8F6]">
                  TradeGuard AI
                </Text>
              </View>

              <ScrollView
                ref={scrollRef}
                className="research-scroll flex-1"
                contentContainerClassName="gap-4 pb-4 pt-3"
                keyboardShouldPersistTaps="handled"
                onContentSizeChange={() =>
                  scrollRef.current?.scrollToEnd({ animated: true })
                }
              >
                {messages.map((message, index) => (
                  <MessageBubble
                    key={`${message.role}-${index}`}
                    message={message}
                  />
                ))}

                {busy && (
                  <View
                    accessibilityLiveRegion="polite"
                    className="flex-row items-center gap-2 self-start rounded-xl bg-[#092932] px-3 py-2"
                  >
                    <ActivityIndicator size="small" color="#80E9D9" />
                    <Text className="text-xs font-sans text-[#B7D5D8]">
                      Researching…
                    </Text>
                  </View>
                )}
              </ScrollView>

              <View
                className="gap-2 pt-2"
                style={{ paddingBottom: showMobileBar ? 96 : 16 }}
              >
                {error && (
                  <Text
                    accessibilityRole="alert"
                    className="text-sm font-sans text-[#FFB8AD]"
                  >
                    {error}
                  </Text>
                )}
                {composer}
              </View>
            </>
          ) : (
            <ScrollView
              className="research-scroll flex-1"
              contentContainerClassName="grow justify-center py-8"
              keyboardShouldPersistTaps="handled"
            >
              <View className="gap-5">
                <View className="items-center gap-2 px-1">
                  <Text
                    accessibilityRole="header"
                    className="text-center text-[32px] font-sansSemibold leading-[38px] tracking-tight text-white sm:text-[42px] sm:leading-[48px]"
                  >
                    {firstName ? `Welcome, ${firstName}.` : "Welcome to TradeGuard AI."}
                  </Text>

                  <Text className="text-center text-base font-sansSemibold text-[#E6F8F6]">
                    Research. Verify. Transact safely.
                  </Text>

                  <Text className="max-w-[460px] text-center text-sm font-sans leading-5 text-[#C2DDE0]">
                    Ask TradeGuard about a counterparty. Review public findings,
                    check the sources, and ask follow up questions before you proceed.
                  </Text>
                </View>

                {error && (
                  <Text
                    accessibilityRole="alert"
                    className="text-center text-sm font-sans text-[#FFB8AD]"
                  >
                    {error}
                  </Text>
                )}

                {composer}
              </View>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

export default function TradeGuardRoute() {
  const { token, user } = useAuth();

  const onChat = token
    ? (conversation: readonly TradeGuardMessage[]) =>
        runResearch(token, conversation)
    : undefined;

  return (
    <TradeGuardScreen
      userName={user?.display_name ?? undefined}
      onChat={onChat}
    />
  );
}