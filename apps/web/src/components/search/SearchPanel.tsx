import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { type SearchResult, useSearch } from "@/api/use-search";
import { ServiceStatus } from "@/components/ServiceStatus";
import { color, elevation, radius, space, text } from "@/theme/tokens";
import { ResultRow } from "./ResultRow";
import { SearchField } from "./SearchField";

type Props = {
  onSelect: (result: SearchResult) => void;
};

/**
 * The panel over the map: the Spook wordmark, the search box and its
 * results. Arrow keys move through the results, Enter picks one, Escape
 * clears the box.
 */
export function SearchPanel({ onSelect }: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<SearchResult | null>(null);
  const [highlight, setHighlight] = useState(0);
  const search = useSearch(picked ? "" : query);
  const results = "results" in search ? search.results : [];
  // The list can shrink under the highlight while the user types.
  const active = Math.min(highlight, Math.max(results.length - 1, 0));

  function type(value: string) {
    setQuery(value);
    setPicked(null);
    // A new query starts on its first result.
    setHighlight(0);
  }

  function pick(result: SearchResult | undefined) {
    if (!result) return;
    setQuery(result.name);
    setPicked(result);
    onSelect(result);
  }

  function onKey(key: "up" | "down" | "escape") {
    if (key === "escape") return type("");
    const step = key === "down" ? 1 : -1;
    setHighlight(
      results.length === 0
        ? 0
        : (active + step + results.length) % results.length,
    );
  }

  const showList = search.status !== "idle";
  const empty = search.status === "done" && results.length === 0;

  return (
    <View style={styles.panel}>
      <View style={styles.band}>
        <View style={styles.brand}>
          <View style={styles.mark} />
          <Text style={styles.wordmark} accessibilityRole="header">
            spook
          </Text>
        </View>
        <ServiceStatus />
      </View>

      <View style={styles.body}>
        <SearchField
          value={query}
          onChangeText={type}
          onSubmit={() => pick(results[active])}
          onKey={onKey}
        />
        <LoadingBar active={search.status === "loading"} />

        {!showList && !picked && (
          <Text style={styles.tagline}>{t("home.tagline")}</Text>
        )}
      </View>

      {showList && (
        <View style={styles.list}>
          {search.status === "error" && (
            <Message title={t("search.error")} hint={t("search.errorHint")} />
          )}
          {empty && (
            <Message
              title={t("search.empty", { query: query.trim() })}
              hint={t("search.emptyHint")}
            />
          )}
          {results.length > 0 && (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.scroll}
            >
              {results.map((result, index) => (
                <ResultRow
                  key={`${result.type}:${result.id}`}
                  result={result}
                  highlighted={index === active}
                  onPress={() => pick(result)}
                  onHover={() => setHighlight(index)}
                />
              ))}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
}

function Message({ title, hint }: { title: string; hint: string }) {
  return (
    <View style={styles.message} accessibilityLiveRegion="polite">
      <Text style={styles.messageTitle}>{title}</Text>
      <Text style={styles.messageHint}>{hint}</Text>
    </View>
  );
}

/** A thin violet bar that slides under the box while results load. */
function LoadingBar({ active }: { active: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
    );
    progress.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [active, progress]);

  return (
    <View style={styles.track}>
      {active && (
        <Animated.View
          style={[
            styles.runner,
            {
              left: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ["-35%", "100%"],
              }),
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    overflow: "hidden",
    borderRadius: radius.md,
    backgroundColor: color.paper,
    ...elevation.panel,
  },
  /** The black band on top, like the header of a station sign. */
  band: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    height: 48,
    paddingHorizontal: space.lg,
    backgroundColor: color.ink,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: space.sm },
  /** The violet square of the logo, a stop on a line map. */
  mark: {
    width: 14,
    height: 14,
    borderRadius: 2,
    backgroundColor: color.accent,
  },
  wordmark: { ...text.wordmark, color: color.onInk, marginTop: 4 },
  body: { paddingHorizontal: space.lg, paddingBottom: space.xs },
  tagline: {
    ...text.body,
    color: color.inkMuted,
    paddingTop: space.sm,
    paddingBottom: space.md,
  },
  /** Sits on the rule of the box, so the rule itself seems to run. */
  track: { height: 3, marginTop: -3, overflow: "hidden" },
  runner: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "35%",
    backgroundColor: color.accent,
  },
  list: { marginTop: space.xs },
  scroll: { maxHeight: 440 },
  message: {
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    gap: 2,
  },
  messageTitle: { ...text.title, color: color.ink },
  messageHint: { ...text.small, color: color.inkMuted },
});
