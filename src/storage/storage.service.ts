import { Client } from 'minio';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StorageService {
    private client: Client;
    private bucket = 'plotu';

    constructor(private config: ConfigService) {
        this.client = new Client({
            endPoint: this.config.get<string>('MINIO_ENDPOINT') as string,
            accessKey: this.config.get<string>('MINIO_ACCESS_KEY'),
            secretKey: this.config.get<string>('MINIO_SECRET_KEY'),
        });
    }

    async presignedPut(objectKey: string, expires = 60 * 5) {
        return this.client.presignedPutObject(this.bucket, objectKey, expires);
    }

    async presignedGet(objectKey: string, expires = 60 * 5) {
        return this.client.presignedGetObject(this.bucket, objectKey, expires);
    }
}
