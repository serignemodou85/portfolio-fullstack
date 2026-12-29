import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BlogService } from './blog.service';
import { environment } from '../../../environments/environment';

describe('BlogService', () => {
  let service: BlogService;
  let http: HttpTestingController;
  const base = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(BlogService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getCategories should handle array', () => {
    service.getCategories().subscribe(c => expect(c.length).toBe(1));
    http.expectOne(`${base}/blog/categories/`).flush([{ id: 1 }]);
  });

  it('getCategories should handle paginated', () => {
    service.getCategories().subscribe(c => expect(c.length).toBe(1));
    http.expectOne(`${base}/blog/categories/`).flush({ results: [{ id: 1 }] });
  });

  it('createCategory should POST', () => {
    service.createCategory({ name: 'Data' }).subscribe();
    expect(http.expectOne(`${base}/blog/categories/`).request.method).toBe('POST');
  });

  it('deleteCategory should DELETE by slug', () => {
    service.deleteCategory('data').subscribe();
    expect(http.expectOne(`${base}/blog/categories/data/`).request.method).toBe('DELETE');
  });

  it('getTags should handle array', () => {
    service.getTags().subscribe(t => expect(t.length).toBe(2));
    http.expectOne(`${base}/blog/tags/`).flush([{ id: 1 }, { id: 2 }]);
  });

  it('createTag should POST', () => {
    service.createTag({ name: 'python' }).subscribe();
    expect(http.expectOne(`${base}/blog/tags/`).request.method).toBe('POST');
  });

  it('getArticles should handle array', () => {
    service.getArticles().subscribe(a => expect(a.length).toBe(1));
    http.expectOne(`${base}/blog/articles/`).flush([{ id: 1 }]);
  });

  it('getArticle should GET by slug', () => {
    service.getArticle('my-post').subscribe();
    http.expectOne(`${base}/blog/articles/my-post/`).flush({ id: 1, slug: 'my-post' });
  });

  it('createArticle should POST FormData', () => {
    service.createArticle(new FormData()).subscribe();
    expect(http.expectOne(`${base}/blog/articles/`).request.method).toBe('POST');
  });

  it('deleteArticle should DELETE by slug', () => {
    service.deleteArticle('old').subscribe();
    expect(http.expectOne(`${base}/blog/articles/old/`).request.method).toBe('DELETE');
  });
});
