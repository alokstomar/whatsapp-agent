import { Injectable, NotFoundException } from '@nestjs/common';

export interface TeamEntity {
  id: string;
  name: string;
  description: string;
  color: string;
  icon?: string;
  memberIds: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class TeamsService {
  private teams: TeamEntity[] = [];


  async getAllTeams(): Promise<TeamEntity[]> {
    return this.teams;
  }

  async getTeamById(id: string): Promise<TeamEntity> {
    const team = this.teams.find((t) => t.id === id);
    if (!team) throw new NotFoundException(`Team ${id} not found`);
    return team;
  }

  async createTeam(dto: { name: string; description?: string; color?: string; memberIds?: string[] }): Promise<TeamEntity> {
    const newTeam: TeamEntity = {
      id: `team_${Date.now()}`,
      name: dto.name,
      description: dto.description || '',
      color: dto.color || '#25D366',
      memberIds: dto.memberIds || [],
      createdBy: 'Boss Executive',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.teams.unshift(newTeam);
    return newTeam;
  }

  async updateTeam(id: string, dto: Partial<TeamEntity>): Promise<TeamEntity> {
    const team = await this.getTeamById(id);
    Object.assign(team, dto, { updatedAt: new Date().toISOString() });
    return team;
  }

  async deleteTeam(id: string): Promise<{ success: boolean }> {
    this.teams = this.teams.filter((t) => t.id !== id);
    return { success: true };
  }

  async addMember(teamId: string, employeeId: string): Promise<TeamEntity> {
    const team = await this.getTeamById(teamId);
    if (!team.memberIds.includes(employeeId)) {
      team.memberIds.push(employeeId);
      team.updatedAt = new Date().toISOString();
    }
    return team;
  }

  async removeMember(teamId: string, employeeId: string): Promise<TeamEntity> {
    const team = await this.getTeamById(teamId);
    team.memberIds = team.memberIds.filter((m) => m !== employeeId);
    team.updatedAt = new Date().toISOString();
    return team;
  }
}
