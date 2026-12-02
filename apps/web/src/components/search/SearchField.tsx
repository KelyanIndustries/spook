import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputKeyPressEvent,
  View,
} from "react-native";
import { color, radius, space, text } from "@/theme/tokens";

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  onKey: (key: "up" | "down" | "escape") => void;
};

/** The search box: a thick black frame that turns violet with focus. */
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
          style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
        >
          <Text style={styles.clearLabel}>×</Text>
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

const styles = StyleSheet.create({
  frame: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    paddingLeft: space.md + 2,
    paddingRight: space.sm,
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: radius.md,
    backgroundColor: color.paper,
  },
  focused: { borderColor: color.accent },
  input: {
    ...text.input,
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingHorizontal: space.md,
    paddingTop: 3,
    color: color.ink,
    // The frame already shows focus: no second ring from the browser.
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  glyph: { width: 18, height: 18 },
  lens: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: color.ink,
  },
  handle: {
    position: "absolute",
    width: 7,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: color.ink,
    right: -1,
    bottom: 1,
    transform: [{ rotate: "45deg" }],
  },
  clear: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.paperAlt,
  },
  pressed: { backgroundColor: color.line },
  clearLabel: {
    fontSize: 20,
    lineHeight: 22,
    color: color.inkMuted,
  },
});
