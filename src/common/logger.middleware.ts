import { Injectable, NestMiddleware } from '@nestjs/common';
import { flow } from './flow-log';

// STAGE 1 - Middleware: runs first, before routing details are known. Plain Express (req, res, next).
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    flow('[1 Middleware]', `${req.method} ${req.originalUrl}`);
    // STAGE 8 - the response has been sent to the client
    res.on('finish', () => flow('[8 Response sent]', `${req.method} ${req.originalUrl} -> ${res.statusCode}`));
    next();
  }
}
