import { Statistic } from "@kobalte/core/statistic";

export default function StatisticDemo() {
  return (
    <Statistic class="stack">
      <Statistic.Label>Revenue</Statistic.Label>
      <Statistic.Value
        value={48200}
        formatOptions={{ style: "currency", currency: "EUR" }}
      />
      <Statistic.Trend value={0.025} />
      <Statistic.Description class="hint">
        Compared with last month.
      </Statistic.Description>
    </Statistic>
  );
}
