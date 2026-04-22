export const LOGGER_LEVEL: string;

export const NODE_ENV: string;

export const SWAGGER: {
  readonly ENABLED: boolean;
};

export const POSTGRES: {
  readonly HOST: string;
  readonly USERNAME: string;
  readonly PASSWORD: string;
  readonly SCHEMA: string;
  readonly PORT: number;
  readonly DB: string;
  readonly LOGGING: boolean;
  readonly RUN_MIGRATION: boolean;
  readonly RUN_SEEDS: boolean;
};

export const SENTRY: {
  readonly DSN: string;
  readonly ENABLED: boolean;
};

export const CORE_API: {
  readonly PORT: number;
  readonly URL: string;
};

export const OBSERVABILITY: {
  readonly PROMETHEUS: {
    readonly ENABLED: boolean;
    readonly PORT: number;
    readonly PATH: string;
  };
  readonly LOKI: {
    readonly ENABLED: boolean;
    readonly HOST: string;
  };
};
