import { Controller, Get, Post, Put, Delete, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EmployeesService } from './employees.service';

@ApiTags('Employees')
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated employee directory with filters' })
  async getEmployees(@Query() query: any) {
    const result = await this.employeesService.getAllEmployees(query);
    return {
      message: 'Employees retrieved successfully',
      data: result.data,
      meta: result.meta,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee profile details' })
  async getEmployeeById(@Param('id') id: string) {
    const data = await this.employeesService.getEmployeeById(id);
    return {
      message: 'Employee details retrieved',
      data,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Add a new employee' })
  async createEmployee(@Body() body: any) {
    const data = await this.employeesService.createEmployee(body);
    return {
      message: 'Employee created successfully',
      data,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update employee details' })
  async updateEmployee(@Param('id') id: string, @Body() body: any) {
    const data = await this.employeesService.updateEmployee(id, body);
    return {
      message: 'Employee updated successfully',
      data,
    };
  }

  @Delete('bulk')
  @ApiOperation({ summary: 'Bulk delete employee records' })
  async deleteBulk(@Body() body: { ids: string[] }) {
    const data = await this.employeesService.deleteEmployees(body.ids || []);
    return {
      message: `${body.ids?.length || 0} employees deleted`,
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete single employee record' })
  async deleteOne(@Param('id') id: string) {
    const data = await this.employeesService.deleteEmployees([id]);
    return {
      message: 'Employee deleted successfully',
      data,
    };
  }
}
