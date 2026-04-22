import { Injectable } from '@nestjs/common';
import { PrismaService } from '@libs/prisma';
import { ScenarioType, ScenarioStatus, Scenario } from '@prisma/client';

export interface CreateScenarioData {
  name: string;
  type: ScenarioType;
  status: ScenarioStatus;
  metadata?: Record<string, any>;
}

export interface UpdateScenarioData {
  status?: ScenarioStatus;
  completedAt?: Date;
  duration?: number;
  metadata?: Record<string, any>;
}

@Injectable()
export class ScenarioRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateScenarioData): Promise<Scenario> {
    return this.prisma.scenario.create({
      data: {
        name: data.name,
        type: data.type,
        status: data.status,
        metadata: data.metadata || {},
      },
    });
  }

  async findById(id: string): Promise<Scenario | null> {
    return this.prisma.scenario.findUnique({
      where: { id },
    });
  }

  async findMany(limit = 50): Promise<Scenario[]> {
    return this.prisma.scenario.findMany({
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
  }

  async update(id: string, data: UpdateScenarioData): Promise<Scenario> {
    return this.prisma.scenario.update({
      where: { id },
      data,
    });
  }

  async count(): Promise<number> {
    return this.prisma.scenario.count();
  }

  async getAggregateStats(): Promise<{ _count: { id: number } }> {
    return this.prisma.scenario.aggregate({
      _count: { id: true },
    });
  }

  async findRecentByType(type: ScenarioType, limit = 10): Promise<Scenario[]> {
    return this.prisma.scenario.findMany({
      where: { type },
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
  }
}
