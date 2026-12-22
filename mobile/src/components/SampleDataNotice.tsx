import type { WeatherSource } from "@nimbus/shared";
import { Panel } from "./Panel";
import { SectionHeader } from "./SectionHeader";

type SampleDataNoticeProps = {
  source: WeatherSource | undefined;
};

/**
 * The API answers with generated numbers when it has no provider key or the
 * provider fails, and only `source` tells them from real ones. Shows nothing
 * for live data.
 */
export function SampleDataNotice({ source }: SampleDataNoticeProps) {
  if (source !== "sample") {
    return null;
  }

  return (
    <Panel>
      <SectionHeader title="Sample data" detail="Not real weather. The live weather provider is unavailable." />
    </Panel>
  );
}
