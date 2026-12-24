import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { timeoutInterceptor } from './timeout.interceptor';

describe('timeoutInterceptor', () => {
  it('retries a failed GET once', fakeAsync(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([timeoutInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    const http = TestBed.inject(HttpClient);
    const controller = TestBed.inject(HttpTestingController);
    let body: unknown;
    http.get('/demo').subscribe((value) => (body = value));

    controller.expectOne('/demo').flush('fail', { status: 500, statusText: 'Server Error' });
    tick(400);
    controller.expectOne('/demo').flush({ ok: true });
    expect(body).toEqual({ ok: true });
    controller.verify();
  }));
});
