import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@Controller('api/tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Req() req: Request & { user: { id: number } }) {
    return this.tasksService.findAll(req.user.id);
  }

  @Get('stats')
  getStats(@Req() req: Request & { user: { id: number } }) {
    return this.tasksService.getStats(req.user.id);
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(@Req() req: Request & { user: { id: number } }, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(req.user.id, dto);
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  update(
    @Req() req: Request & { user: { id: number } },
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(req.user.id, Number(id), dto);
  }

  @Delete(':id')
  remove(@Req() req: Request & { user: { id: number } }, @Param('id') id: string) {
    return this.tasksService.remove(req.user.id, Number(id));
  }
}
