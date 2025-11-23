import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ObjectsController } from './objects.controller';
import { ObjectsService } from './objects.service';
import { ObjectItem, ObjectSchema } from './objects.schema';
import { ObjectsGateway } from './objects.gateway';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ObjectItem.name, schema: ObjectSchema },
    ]),
  ],
  controllers: [ObjectsController],
  providers: [ObjectsService, ObjectsGateway],
  exports: [ObjectsService],
})
export class ObjectsModule {}
