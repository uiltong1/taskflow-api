import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { TasksService } from './tasks.service.js';
import {
  createTaskSchema,
  taskIdSchema,
  updateTaskSchema,
} from './dto/tasks.dto.js';
import type { CreateTaskDto, UpdateTaskDto } from './dto/tasks.dto.js';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body({ schema: createTaskSchema }) body: CreateTaskDto) {
    return this.tasksService.create(body);
  }

  @Get()
  findAll() {
    return this.tasksService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: taskIdSchema }) id: string) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: taskIdSchema }) id: string,
    @Body({ schema: updateTaskSchema }) body: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: taskIdSchema }) id: string) {
    return this.tasksService.remove(id);
  }
}
