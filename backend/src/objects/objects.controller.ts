import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ObjectsService } from './objects.service';
import { ObjectItem } from './objects.schema';
import { ObjectsGateway } from './objects.gateway';

@Controller('objects')
export class ObjectsController {
  constructor(
    private readonly objectsService: ObjectsService,
    private readonly objectsGateway: ObjectsGateway,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body('title') title: string,
    @Body('description') description: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ObjectItem> {
    const newObject = await this.objectsService.create(
      title,
      description,
      file,
    );
    this.objectsGateway.notifyObjectCreated(newObject);
    return newObject;
  }

  @Get()
  async findAll(): Promise<ObjectItem[]> {
    return this.objectsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ObjectItem> {
    return this.objectsService.findOne(id);
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    await this.objectsService.delete(id);
    this.objectsGateway.notifyObjectDeleted(id);
    return { message: 'Object deleted successfully' };
  }
}
