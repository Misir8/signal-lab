import { SetMetadata } from '@nestjs/common';

export const TRACK_METRIC_KEY = 'track_metric';

export interface TrackMetricOptions {
  name: string;
  type: 'counter' | 'histogram';
  labels?: Record<string, string>;
}

export const TrackMetric = (options: TrackMetricOptions) =>
  SetMetadata(TRACK_METRIC_KEY, options);
