import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Experience } from './experience';

describe('Experience (public)', () => {
  let component: Experience;
  let fixture: ComponentFixture<Experience>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Experience],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(Experience);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start loading', () => {
    expect(component.loading()).toBe(true);
  });

  it('setType should change filter', () => {
    component.setType('work');
    expect(component.type()).toBe('work');
  });

  it('filtered should return all when type is all', () => {
    component.experiences.set([
      { id: 1, type: 'work', start_date: '2024-01-01' },
      { id: 2, type: 'education', start_date: '2023-01-01' },
    ] as any);
    component.type.set('all');
    expect(component.filtered().length).toBe(2);
  });

  it('filtered should filter by type', () => {
    component.experiences.set([
      { id: 1, type: 'work', start_date: '2024-01-01' },
      { id: 2, type: 'education', start_date: '2023-01-01' },
    ] as any);
    component.type.set('work');
    expect(component.filtered().length).toBe(1);
  });

  it('showMore should increase visible count', () => {
    const before = component.visible();
    component.showMore();
    expect(component.visible()).toBe(before + 8);
  });

  it('duration should compute years and months', () => {
    const result = component.duration({ type: 'work', start_date: '2023-01-01', end_date: '2024-06-01' } as any);
    expect(result).toContain('1');
  });

  it('duration should return empty for certifications', () => {
    expect(component.duration({ type: 'certification' } as any)).toBe('');
  });
});
