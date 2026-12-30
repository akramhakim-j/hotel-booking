import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Request } from 'express';

const isObject = (value: unknown): value is Record<string, any> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

@Injectable()
export class ResponseWrapperInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request & { requestId?: string }>();
    const requestId = req?.requestId;

    return next.handle().pipe(
      map((originalBody) => {
        const timestamp = new Date().toISOString();

        if (
          originalBody &&
          typeof originalBody === 'object' &&
          (originalBody.items !== undefined || originalBody.data !== undefined || originalBody.meta !== undefined)
        ) {
          const sourceData = originalBody.data ?? originalBody.items;
          let data = sourceData !== undefined ? sourceData : originalBody;
          let meta = originalBody.meta;

          if (isObject(sourceData) && sourceData.meta !== undefined) {
            meta = meta ?? sourceData.meta;
            const { meta: _excludedMeta, ...dataWithoutMeta } = sourceData;
            data = dataWithoutMeta;
          }

          if (sourceData === undefined && originalBody.meta !== undefined && isObject(originalBody)) {
            const { meta: _excludedMeta, ...bodyWithoutMeta } = originalBody;
            data = Object.keys(bodyWithoutMeta).length > 0 ? bodyWithoutMeta : undefined;
          }

          return { success: true, data: { data, meta }, timestamp, requestId };
        }

        return { success: true, data: { data: originalBody }, timestamp, requestId };
      }),
    );
  }
}
