import { Injectable, NotFoundException } from '@nestjs/common';
import { EmployeesRepository } from './employees.repository';

@Injectable()
export class EmployeesService {
  constructor(private readonly employeesRepo: EmployeesRepository) {}

  async getAllEmployees(query: { search?: string; department?: string; status?: string; page?: number; limit?: number }) {
    let list = await this.employeesRepo.findAll();

    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.phone.includes(q) ||
          e.department.toLowerCase().includes(q)
      );
    }

    if (query.department && query.department !== 'All') {
      list = list.filter((e) => e.department === query.department);
    }

    if (query.status && query.status !== 'all') {
      list = list.filter((e) => e.status === query.status);
    }

    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const total = list.length;
    const totalPages = Math.ceil(total / limit);
    const paginated = list.slice((page - 1) * limit, page * limit);

    return {
      data: paginated,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async getEmployeeById(id: string) {
    const emp = await this.employeesRepo.findById(id);
    if (!emp) throw new NotFoundException(`Employee with ID ${id} not found`);
    return emp;
  }

  async createEmployee(dto: any) {
    return this.employeesRepo.create(dto);
  }

  async updateEmployee(id: string, dto: any) {
    const updated = await this.employeesRepo.update(id, dto);
    if (!updated) throw new NotFoundException(`Employee with ID ${id} not found`);
    return updated;
  }

  async deleteEmployees(ids: string[]) {
    return this.employeesRepo.deleteMany(ids);
  }
}
