/** Sends a minimal query to OTP's GTFS GraphQL API. */
export async function pingOtp(
  otpUrl: string,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(new URL("/otp/gtfs/v1", otpUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: "{ __typename }" }),
    signal,
  });
  await response.text();
  if (!response.ok) {
    throw new Error(`OTP answered with status ${response.status}`);
  }
}
