import { type AppOptions, createApp } from "./app.ts";

/**
 * The app with fake dependencies that always answer, for route tests. Pass
 * only what the test is about: `testApp({ search: { ... } })`.
 * A new route adds its default here, so other tests don't change.
 */
export function testApp(options: Partial<AppOptions> = {}) {
  return createApp({
    health: { checks: { postgres: async () => {}, otp: async () => {} } },
    search: { searchStops: async () => [], searchPlaces: async () => [] },
    ...options,
  });
}
