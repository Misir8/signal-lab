import { ScenarioRunner } from '@/components/scenario-runner';
import { ScenarioHistory } from '@/components/scenario-history';
import { ObservabilityLinks } from '@/components/observability-links';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Signal Lab</h1>
          <p className="text-muted-foreground mt-1">
            Observability playground for testing metrics, logs, and errors
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column - Runner and Links */}
          <div className="space-y-6">
            <ScenarioRunner />
            <ObservabilityLinks />
          </div>

          {/* Right column - History */}
          <div className="lg:col-span-2">
            <ScenarioHistory />
          </div>
        </div>
      </main>

      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-sm text-muted-foreground text-center">
            Built with Next.js, NestJS, Prisma, Prometheus, Grafana, Loki, and Sentry
          </p>
        </div>
      </footer>
    </div>
  );
}
