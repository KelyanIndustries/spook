import type { Messages } from "@spook/shared";
import "i18next";

// Type-checks translation keys: t("home.tagline") is known, a typo is not.
declare module "i18next" {
  interface CustomTypeOptions {
    resources: { translation: Messages };
  }
}
