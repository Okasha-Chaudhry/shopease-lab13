import { ArgumentMetadata, ValidationPipe } from '@nestjs/common';
import { flow } from './flow-log';

// STAGE 4 - Pipe: validates/transforms the data before the controller gets it.
// It is the normal ValidationPipe; we only add a log line. The DTO classes hold the rules.
export class BodyPipe extends ValidationPipe {
  constructor() {
    super({ whitelist: true, transform: true }); // whitelist = drop fields the DTO does not declare
  }
  async transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'body') flow('[4 Pipe]', `validating body with ${metadata.metatype?.name}`);
    return super.transform(value, metadata);
  }
}
