import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { NextFunction, Request, Response } from 'express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // `__dirname` is `src/` in development and `dist/` in production.
  // In both cases the project root is one level above it.
  const projectRoot = join(__dirname, '..');

  // Canonical URLs must never expose the physical `index.html` file.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/index.html') return res.redirect(301, '/');
    if (req.path === '/app/index.html') return res.redirect(301, '/app');
    next();
  });

  // Mount only the folders that are meant to be public.
  app.useStaticAssets(join(projectRoot, 'assets'), { prefix: '/assets/' });
  app.useStaticAssets(join(projectRoot, 'app', 'assets'), { prefix: '/app/assets/' });
  app.useStaticAssets(join(projectRoot, 'apk'), { prefix: '/apk/' });

  app.disable('x-powered-by');

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
