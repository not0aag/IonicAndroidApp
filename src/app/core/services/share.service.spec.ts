import { TestBed } from '@angular/core/testing';
import { makeStation } from '../testing/station.fixture';
import { ShareService } from './share.service';
import { ToastService } from './toast.service';

describe('ShareService', () => {
  it('falls back to the clipboard when native share is unavailable', async () => {
    const toast = jasmine.createSpyObj<ToastService>('ToastService', ['show']);
    toast.show.and.resolveTo();
    spyOn(navigator.clipboard, 'writeText').and.resolveTo();

    TestBed.configureTestingModule({
      providers: [ShareService, { provide: ToastService, useValue: toast }],
    });

    const service = TestBed.inject(ShareService);
    await service.shareStation(makeStation());
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    expect(toast.show).toHaveBeenCalled();
  });
});
