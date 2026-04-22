'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { scenarioApi, ScenarioType, RunScenarioRequest } from '@/lib/api';

interface FormData {
  type: ScenarioType;
  name: string;
}

const scenarioDescriptions: Record<ScenarioType, string> = {
  [ScenarioType.SUCCESS]: 'Successful operation that completes normally (200 OK)',
  [ScenarioType.VALIDATION_ERROR]: 'Triggers a validation error (400 Bad Request)',
  [ScenarioType.SYSTEM_ERROR]: 'Generates a system error for testing error tracking (500)',
  [ScenarioType.SLOW_REQUEST]: 'Simulates a slow request with 2-5 second delay',
  [ScenarioType.TEAPOT]: '🫖 Easter egg: Returns HTTP 418 "I\'m a teapot"',
};

export function ScenarioRunner() {
  const [selectedType, setSelectedType] = useState<ScenarioType>(ScenarioType.SUCCESS);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { register, handleSubmit } = useForm<FormData>({
    defaultValues: {
      type: ScenarioType.SUCCESS,
      name: '',
    },
  });

  const mutation = useMutation({
    mutationFn: ({ type, name }: FormData) => {
      const data: RunScenarioRequest = name ? { name } : {};
      return scenarioApi.runScenario(type, data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['scenarios'] });
      toast({
        title: "Scenario started successfully!",
        description: `Scenario ID: ${data.id}`,
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error running scenario",
        description: error instanceof Error ? error.message : 'Failed to run scenario',
      });
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate({ ...data, type: selectedType });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Run Scenario</CardTitle>
        <CardDescription>
          Select a scenario type and run it to generate metrics, logs, and errors
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Scenario Type</Label>
            <Select
              value={selectedType}
              onValueChange={(value) => setSelectedType(value as ScenarioType)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select scenario type" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ScenarioType).map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {scenarioDescriptions[selectedType]}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Scenario Name (optional)</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="e.g., Test System Error"
            />
          </div>

          <Button
            type="submit"
            disabled={mutation.isPending}
            className="w-full"
          >
            {mutation.isPending ? 'Running...' : 'Run Scenario'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
