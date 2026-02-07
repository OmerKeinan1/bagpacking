import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from '../src/app.module';
import { writeFileSync } from 'fs';
import { join } from 'path';

async function exportOpenApiSpec() {
  // Create the NestJS app without starting the server
  const app = await NestFactory.create(AppModule, {
    logger: false, // Disable logging for script execution
  });

  // Configure Swagger
  const config = new DocumentBuilder()
    .setTitle('PackPartner API')
    .setDescription('The PackPartner API for generating packing lists')
    .setVersion('1.0')
    .addTag('packing')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Write the OpenAPI spec to a file
  const outputPath = join(__dirname, '..', 'openapi.json');
  writeFileSync(outputPath, JSON.stringify(document, null, 2));

  console.log(`✅ OpenAPI spec exported to: ${outputPath}`);

  // Close the app
  await app.close();
  process.exit(0);
}

exportOpenApiSpec().catch((error) => {
  console.error('Failed to export OpenAPI spec:', error);
  process.exit(1);
});
