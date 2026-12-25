import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { flow } from './flow-log';

// STAGES 3 and 6 - Interceptor: wraps the controller. Code before next.handle() runs BEFORE
// the pipes and controller, code inside tap() runs AFTER the controller returned.
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const started = Date.now();
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    flow('[3 Interceptor]', `before ${handler}`);
    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - started;
        context.switchToHttp().getResponse().setHeader('X-Response-Time', `${ms}ms`);
        flow('[6 Interceptor]', `after ${handler} (${ms}ms)`);
      }),
    );
  }
}
