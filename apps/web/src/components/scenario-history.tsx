'use client';

import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { scenarioApi, Scenario, ScenarioStatus } from '@/lib/api';

const statusColors: Record<ScenarioStatus, string> = {
  [ScenarioStatus.PENDING]: 'bg-gray-500',
  [ScenarioStatus.RUNNING]: 'bg-blue-500',
  [ScenarioStatus.COMPLETED]: 'bg-green-500',
  [ScenarioStatus.FAILED]: 'bg-red-500',
};

export function ScenarioHistory() {
  const { data: scenarios, isLoading, error, refetch } = useQuery({
    queryKey: ['scenarios'],
    queryFn: scenarioApi.getScenarios,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Run History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Run History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Error loading scenarios</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Run History</CardTitle>
        <CardDescription>
          Recent scenario executions (auto-refreshes every 5 seconds)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!scenarios || scenarios.length === 0 ? (
          <p className="text-muted-foreground">No scenarios run yet</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Started</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.map((scenario: Scenario) => (
                  <TableRow key={scenario.id}>
                    <TableCell className="font-medium">{scenario.name}</TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {scenario.type}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[scenario.status]}>
                        {scenario.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {scenario.duration ? `${scenario.duration}ms` : '-'}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(scenario.startedAt), { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
