import type { RenderPassReport } from '@shopify/react-native-performance';

export function logRenderPassReport(report: RenderPassReport) {
  if (!__DEV__) return;

  if (report.timeToRenderMillis != null) {
    console.log(
      `[perf] ${report.destinationScreen} interactive in ${report.timeToRenderMillis.toFixed(0)}ms` +
        (report.timeToBootJsMillis != null
          ? ` (JS boot: ${report.timeToBootJsMillis.toFixed(0)}ms)`
          : ''),
    );
  }
}
