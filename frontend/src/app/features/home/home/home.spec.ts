import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Home } from './home';
import { environment } from '../../../../environments/environment';
import { HomePayload } from '../../../core/models/home.model';

const MOCK_PAYLOAD: HomePayload = {
  projects: [
    { id: 1, title: 'P1', slug: 'p1', description: 'desc', thumbnail: '', technologies: 'Angular,Django', status: 'completed', is_featured: true, start_date: '2024-01-01', created_at: '', updated_at: '', views: 0, problem: 'prob', solution: 'sol', impact: 'imp' } as any,
    { id: 2, title: 'P2', slug: 'p2', description: 'desc', thumbnail: '', technologies: 'Python', status: 'in_progress', is_featured: false, start_date: '2024-06-01', created_at: '', updated_at: '', views: 0 } as any,
  ],
  articles: [
    { id: 1, title: 'Article 1', slug: 'a1', excerpt: 'ex', featured_image: '', reading_time: 5 } as any,
  ],
  experiences: [
    { id: 1, type: 'certification', title: 'Cert', company: 'AWS', start_date: '2024-01-01', is_current: false } as any,
    { id: 2, type: 'work', title: 'Dev', company: 'Acme', start_date: '2024-06-01', is_current: true } as any,
  ],
  testimonials: [],
  skills_count: 15,
  profile: { id: 1, username: 'modou', first_name: 'Modou', last_name: 'Fall' } as any,
  github: { username: 'serignemodou85', repos: [] },
};

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load all data from single /api/home/ endpoint', () => {
    fixture.detectChanges();

    const req = httpMock.expectOne(`${environment.apiUrl}/home/`);
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_PAYLOAD);

    expect(component.projects().length).toBe(2);
    expect(component.loading()).toBeFalsy();
  });

  it('should separate featured from other projects', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/home/`).flush(MOCK_PAYLOAD);

    expect(component.featured()?.title).toBe('P1');
    expect(component.otherProjects().length).toBe(1);
    expect(component.otherProjects()[0].title).toBe('P2');
  });

  it('should detect case study from featured project', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/home/`).flush(MOCK_PAYLOAD);

    expect(component.hasCaseStudy()).toBeTruthy();
  });

  it('should extract certifications and current experience', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/home/`).flush(MOCK_PAYLOAD);

    expect(component.certifications().length).toBe(1);
    expect(component.certifications()[0].company).toBe('AWS');
    expect(component.current()?.title).toBe('Dev');
  });

  it('should compute stats only for non-zero values', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/home/`).flush(MOCK_PAYLOAD);

    const stats = component.stats();
    expect(stats.length).toBeGreaterThan(0);
    stats.forEach(s => expect(s.value).toBeGreaterThan(0));
  });

  it('should compute profileName from profile data', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/home/`).flush(MOCK_PAYLOAD);

    expect(component.profileName()).toBe('Modou Fall');
  });

  it('should handle API error gracefully', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiUrl}/home/`).flush({}, { status: 500, statusText: 'Error' });

    expect(component.loading()).toBeFalsy();
    expect(component.projects().length).toBe(0);
  });

  it('techList should split technologies string', () => {
    const techs = component.techList({ technologies: 'Angular, Django, Python, React, Vue, Go' } as any, 3);
    expect(techs).toEqual(['Angular', 'Django', 'Python']);
  });

  it('initials should return first letters of name parts', () => {
    expect(component.initials('Modou Fall')).toBe('MF');
    expect(component.initials('Jean-Pierre Dupont Martin')).toBe('JD');
  });

  it('getImageUrl should return placeholder for falsy input', () => {
    expect(component.getImageUrl(null)).toBe('assets/placeholders/project.svg');
    expect(component.getImageUrl('https://example.com/img.jpg')).toBe('https://example.com/img.jpg');
  });
});
