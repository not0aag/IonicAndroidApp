import { HttpInterceptorFn } from '@angular/common/http';
import { retry, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';

export const timeoutInterceptor: HttpInterceptorFn = (req, next) => {
  const stream = next(req).pipe(timeout(environment.httpTimeoutMs));
  if (req.method === 'GET') {
    return stream.pipe(retry({ count: 1, delay: 400 }));
  }
  return stream;
};
