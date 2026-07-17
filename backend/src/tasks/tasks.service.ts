import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: number) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        isCompleted: dto.isCompleted ?? false,
        userId,
      },
    });
  }

  async update(userId: number, taskId: number, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.prisma.task.update({
      where: { id: taskId },
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : task.dueDate,
        isCompleted: dto.isCompleted,
      },
    });
  }

  async remove(userId: number, taskId: number) {
    const task = await this.prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.prisma.task.delete({ where: { id: taskId } });
    return { success: true };
  }

  async getStats(userId: number) {
    const tasks = await this.prisma.task.findMany({ where: { userId } });
    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((task) => task.isCompleted).length;
    const inProgress = total - completed;
    const overdue = tasks.filter(
      (task) => !task.isCompleted && task.dueDate && task.dueDate < now,
    ).length;

    return { total, completed, inProgress, overdue };
  }
}
