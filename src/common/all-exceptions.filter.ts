import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { flow } from './flow-log';

// STAGE 7 - Exception filter: runs only when something threw (guard, pipe, controller or service).
// It gives every error the same JSON shape.
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();

    const isHttp = exception instanceof HttpException;
    const statusCode = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    if (isHttp) {
      const body: any = exception.getResponse();
      message = typeof body === 'string' ? body : body.message;
    }
    flow('[7 Exception filter]', `${statusCode} ${Array.isArray(message) ? message.join('; ') : message}`);
    res.status(statusCode).json({ statusCode, message, path: req.originalUrl, timestamp: new Date().toISOString() });
  }
}
