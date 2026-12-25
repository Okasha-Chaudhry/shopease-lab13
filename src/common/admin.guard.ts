import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { flow } from './flow-log';

// STAGE 2 - Guard: decides "is this request allowed?". Returning true lets it continue.
// There is no login in this app, so the role is just a header: x-role: admin
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (req.headers['x-role'] !== 'admin') {
      flow('[2 Guard]', 'DENIED (x-role header is not admin)');
      throw new ForbiddenException('Only admin can change products (send header x-role: admin)');
    }
    flow('[2 Guard]', 'allowed (admin)');
    return true;
  }
}
