import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TeamsService } from './teams.service';

@ApiTags('Teams Management')
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all custom teams' })
  async getAllTeams() {
    const data = await this.teamsService.getAllTeams();
    return { message: 'Teams fetched', data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get team details by ID' })
  async getTeamById(@Param('id') id: string) {
    const data = await this.teamsService.getTeamById(id);
    return { message: 'Team details fetched', data };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new team' })
  async createTeam(@Body() body: { name: string; description?: string; color?: string; memberIds?: string[] }) {
    const data = await this.teamsService.createTeam(body);
    return { message: 'Team created successfully', data };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update team details' })
  async updateTeam(@Param('id') id: string, @Body() body: any) {
    const data = await this.teamsService.updateTeam(id, body);
    return { message: 'Team updated successfully', data };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete team' })
  async deleteTeam(@Param('id') id: string) {
    const data = await this.teamsService.deleteTeam(id);
    return { message: 'Team deleted successfully', data };
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Add member to team' })
  async addMember(@Param('id') id: string, @Body('employeeId') employeeId: string) {
    const data = await this.teamsService.addMember(id, employeeId);
    return { message: 'Member added to team', data };
  }

  @Delete(':id/members/:employeeId')
  @ApiOperation({ summary: 'Remove member from team' })
  async removeMember(@Param('id') id: string, @Param('employeeId') employeeId: string) {
    const data = await this.teamsService.removeMember(id, employeeId);
    return { message: 'Member removed from team', data };
  }
}
