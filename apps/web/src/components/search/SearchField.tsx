import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputKeyPressEvent,
  View,
} from "react-native";
import { color, space, text } from "@/theme/tokens";

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  onKey: (key: "up" | "down" | "escape") => void;
};

/**
 * The search box, written on a thick black rule like the name of a
 * station on its sign. The rule turns violet with focus.
 */
export function SearchField({ value, onChangeText, onSubmit, onKey }: Props) {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);

  function onKeyPress(event: TextInputKeyPressEvent) {
    const key = event.nativeEvent.key;
    const action =
      key === "ArrowDown"
        ? "down"
        : key === "ArrowUp"
          ? "up"
          : key === "Escape"
            ? "escape"
            : null;
    if (action) {
      // Keeps the caret in place on the web.
      event.preventDefault();
      onKey(action);
    }
  }

  return (
    <View style={[styles.frame, focused && styles.focused]}>
      <MagnifierGlyph />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onKeyPress={onKeyPress}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={t("search.placeholder")}
        placeholderTextColor={color.inkFaint}
        accessibilityLabel={t("search.label")}
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="search"
        returnKeyType="search"
        style={styles.input}
      />
      {value !== "" && (
        <Pressable
          onPress={() => onChangeText("")}
          accessibilityRole="button"
          accessibilityLabel={t("search.clear")}
          hitSlop={8}
          style={({ pressed, hovered }) => [
            styles.clear,
            (pressed || hovered) && styles.clearOn,
          ]}
        >
          {/* Two bars rather than a "×": a glyph sits off centre in the font. */}
          <View style={[styles.cross, styles.crossA]} />
          <View style={[styles.cross, styles.crossB]} />
        </Pressable>
      )}
    </View>
  );
}

/** A magnifier drawn with two views: a ring and a handle. */
function MagnifierGlyph() {
  return (
    <View style={styles.glyph} aria-hidden>
      <View style={styles.lens} />
      <View style={styles.handle} />
    </View>
  );
}

const CLEAR = 28;
const CROSS = 12;

const styles = StyleSheet.create({
  frame: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderBottomWidth: 3,
    borderColor: color.ink,
  },
  focused: { borderColor: color.accent },
  input: {
    ...text.input,
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingHorizontal: space.md,
    paddingTop: 4,
    color: color.ink,
    // The rule already shows focus: no second ring from the browser.
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  glyph: { width: 20, height: 20 },
  lens: {
    width: 15,
    height: 15,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: color.ink,
  },
  handle: {
    position: "absolute",
    width: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: color.ink,
    right: -1,
    bottom: 1,
    transform: [{ rotate: "45deg" }],
  },
  clear: {
    width: CLEAR,
    height: CLEAR,
    borderRadius: CLEAR / 2,
    backgroundColor: color.paperAlt,
  },
  clearOn: { backgroundColor: color.line },
  cross: {
    position: "absolute",
    top: (CLEAR - 2) / 2,
    left: (CLEAR - CROSS) / 2,
    width: CROSS,
    height: 2,
    borderRadius: 1,
    backgroundColor: color.ink,
  },
  crossA: { transform: [{ rotate: "45deg" }] },
  crossB: { transform: [{ rotate: "-45deg" }] },
});
