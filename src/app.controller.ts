import { Controller, Get, Header, Redirect, Res } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';

// `src/` during development, `dist/` in production — both one level below root.
const rootDir = join(__dirname, '..');

@Controller()
export class AppController {
  @Get('/')
  home(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'index.html'));
  }

  // Exact URL used on the printed QR codes: /app (no trailing slash, no index.html).
  @Get('/app')
  appPage(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'app', 'index.html'));
  }

  // Also accept the trailing-slash variant used by static hosts.
  @Get('/app/')
  appPageWithSlash(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'app', 'index.html'));
  }

  @Get('/app/index.html')
  @Redirect('/app', 301)
  appIndexRedirect(): void {
    // Handled by the decorator.
  }

  @Get('/index.html')
  @Redirect('/', 301)
  homeIndexRedirect(): void {
    // Handled by the decorator.
  }

  @Get('/soon.css')
  @Header('Content-Type', 'text/css; charset=utf-8')
  soonStyles(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'soon.css'));
  }

  @Get('/app/styles.css')
  @Header('Content-Type', 'text/css; charset=utf-8')
  appStyles(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'app', 'styles.css'));
  }

  @Get('/app/app.js')
  @Header('Content-Type', 'application/javascript; charset=utf-8')
  appScript(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'app', 'app.js'));
  }

  @Get('/robots.txt')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  robots(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'robots.txt'));
  }

  @Get('/sitemap.xml')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  sitemap(@Res() res: Response): void {
    res.sendFile(join(rootDir, 'sitemap.xml'));
  }

  @Get('/health')
  health(): { status: string } {
    return { status: 'ok' };
  }
}
