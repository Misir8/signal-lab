'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

interface ObservabilityLink {
  name: string;
  description: string;
  url: string;
  color: string;
}

const links: ObservabilityLink[] = [
  {
    name: 'Grafana',
    description: 'Dashboards with metrics and logs visualization',
    url: 'http://localhost:3100',
    color: 'bg-orange-500 hover:bg-orange-600',
  },
  {
    name: 'Prometheus',
    description: 'Metrics collection and querying',
    url: 'http://localhost:9090',
    color: 'bg-red-500 hover:bg-red-600',
  },
  {
    name: 'Logs (Grafana)',
    description: 'View application logs via Grafana + Loki',
    url: 'http://localhost:3100/explore',
    color: 'bg-yellow-500 hover:bg-yellow-600',
  },
  {
    name: 'API Metrics',
    description: 'Raw Prometheus metrics endpoint',
    url: 'http://localhost:3001/api/v1/core/metrics',
    color: 'bg-blue-500 hover:bg-blue-600',
  },
  {
    name: 'API Docs',
    description: 'Swagger API documentation',
    url: 'http://localhost:3001/api/v1/core/docs',
    color: 'bg-green-500 hover:bg-green-600',
  },
];

export function ObservabilityLinks() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Observability Tools</CardTitle>
        <CardDescription>
          Access monitoring and debugging tools
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button
                variant="outline"
                className="w-full justify-between h-auto py-3"
              >
                <div className="text-left">
                  <div className="font-semibold">{link.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {link.description}
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 ml-2 flex-shrink-0" />
              </Button>
            </a>
          ))}
        </div>

        <div className="mt-4 p-3 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">
            <strong>Grafana credentials:</strong> admin / admin
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
