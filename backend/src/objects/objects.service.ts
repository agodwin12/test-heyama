import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ObjectItem } from './objects.schema';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ObjectsService {
  private s3Client: S3Client;
  private bucketName: string;
  private publicUrl: string;

  constructor(
    @InjectModel(ObjectItem.name) private objectModel: Model<ObjectItem>,
    private configService: ConfigService,
  ) {
    const accountId = this.configService.get<string>('R2_ACCOUNT_ID');
    const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'R2_SECRET_ACCESS_KEY',
    );
    const bucketName = this.configService.get<string>('R2_BUCKET_NAME');
    const publicUrl = this.configService.get<string>('R2_PUBLIC_URL');

    if (
      !accountId ||
      !accessKeyId ||
      !secretAccessKey ||
      !bucketName ||
      !publicUrl
    ) {
      throw new Error('Missing R2 configuration');
    }

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
    this.bucketName = bucketName;
    this.publicUrl = publicUrl;
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    const fileName = `${Date.now()}-${file.originalname}`;
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);
    return `${this.publicUrl}/${fileName}`;
  }

  async create(
    title: string,
    description: string,
    file: Express.Multer.File,
  ): Promise<ObjectItem> {
    const imageUrl = await this.uploadImage(file);
    const newObject = new this.objectModel({
      title,
      description,
      imageUrl,
    });
    return newObject.save();
  }

  async findAll(): Promise<ObjectItem[]> {
    return this.objectModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<ObjectItem> {
    const object = await this.objectModel.findById(id).exec();
    if (!object) {
      throw new NotFoundException(`Object with ID ${id} not found`);
    }
    return object;
  }

  async delete(id: string): Promise<void> {
    const object = await this.objectModel.findById(id);
    if (!object) {
      throw new NotFoundException(`Object with ID ${id} not found`);
    }

    const fileName = object.imageUrl.split('/').pop();
    if (fileName) {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: fileName,
      });
      await this.s3Client.send(command);
    }
    await this.objectModel.findByIdAndDelete(id);
  }
}
