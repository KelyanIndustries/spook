import type { OtpStation, OtpStop } from "../stops/group.ts";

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

const STOP_INDEX_QUERY = `{
  stations { gtfsId name lat lon vehicleMode }
  stops { gtfsId name lat lon vehicleMode parentStation { gtfsId } }
}`;

/** Fetches every station and stop of the graph, for the stop index. */
export async function fetchStopIndexData(
  otpUrl: string,
  signal?: AbortSignal,
): Promise<{ stations: OtpStation[]; stops: OtpStop[] }> {
  const response = await fetch(new URL("/otp/gtfs/v1", otpUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: STOP_INDEX_QUERY }),
    signal,
  });
  if (!response.ok) {
    await response.text();
    throw new Error(`OTP answered with status ${response.status}`);
  }
  const body = (await response.json()) as {
    data?: { stations: OtpStation[]; stops: OtpStop[] };
    errors?: { message: string }[];
  };
  if (body.errors?.length || !body.data) {
    const messages = body.errors?.map((error) => error.message).join("; ");
    throw new Error(`OTP query failed: ${messages ?? "no data"}`);
  }
  return body.data;
}
