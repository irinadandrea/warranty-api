import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

// Los archivos de Swagger UI se sirven desde un CDN: en Vercel la función no
// incluye los estáticos de swagger-ui-dist.
const CDN = 'https://cdn.jsdelivr.net';
const SWAGGER_UI = `${CDN}/npm/swagger-ui-dist@5.36.0`;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: { scriptSrc: ["'self'", CDN] },
      },
    }),
  );
  app.enableCors({ origin: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Documentación interactiva en /docs (y el JSON de OpenAPI en /docs-json)
  const config = new DocumentBuilder()
    .setTitle('Warranty API')
    .setDescription('API REST para gestionar garantías de productos.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    'docs',
    app,
    () => SwaggerModule.createDocument(app, config),
    {
      customCssUrl: `${SWAGGER_UI}/swagger-ui.css`,
      customJs: [
        `${SWAGGER_UI}/swagger-ui-bundle.js`,
        `${SWAGGER_UI}/swagger-ui-standalone-preset.js`,
      ],
    },
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
