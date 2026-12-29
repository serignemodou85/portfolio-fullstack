import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ContactService } from './contact.service';
import { environment } from '../../../environments/environment';

describe('ContactService', () => {
  let service: ContactService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/contact`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ContactService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('sendMessage should POST', () => {
    service.sendMessage({ name: 'A', email: 'a@b.com', subject: 'Hi', message: 'Hello' } as any).subscribe();
    const req = http.expectOne(`${url}/`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1 });
  });

  it('getMessages should handle paginated response', () => {
    service.getMessages().subscribe(msgs => expect(msgs.length).toBe(1));
    http.expectOne(`${url}/`).flush({ results: [{ id: 1 }] });
  });

  it('markRead should POST', () => {
    service.markRead(1).subscribe();
    expect(http.expectOne(`${url}/1/mark_read/`).request.method).toBe('POST');
  });

  it('archive should POST', () => {
    service.archive(1).subscribe();
    expect(http.expectOne(`${url}/1/archive/`).request.method).toBe('POST');
  });

  it('restore should POST', () => {
    service.restore(1).subscribe();
    expect(http.expectOne(`${url}/1/restore/`).request.method).toBe('POST');
  });

  it('reply should POST with message', () => {
    service.reply(1, 'Merci').subscribe();
    const req = http.expectOne(`${url}/1/reply/`);
    expect(req.request.body).toEqual({ reply_message: 'Merci' });
    req.flush({ status: 'ok', detail: 'sent' });
  });

  it('deleteMessage should DELETE', () => {
    service.deleteMessage(1).subscribe();
    expect(http.expectOne(`${url}/1/`).request.method).toBe('DELETE');
  });
});
