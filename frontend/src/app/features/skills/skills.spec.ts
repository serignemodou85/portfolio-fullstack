import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Skills } from './skills';

describe('Skills (public)', () => {
  let component: Skills;
  let fixture: ComponentFixture<Skills>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Skills],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(Skills);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start loading', () => {
    expect(component.loading()).toBe(true);
  });

  it('proficiencyClass should return correct class', () => {
    expect(component.proficiencyClass(4)).toBe('expert');
    expect(component.proficiencyClass(3)).toBe('advanced');
    expect(component.proficiencyClass(2)).toBe('intermediate');
    expect(component.proficiencyClass(1)).toBe('beginner');
  });

  it('yearsLabel should format correctly in fr', () => {
    expect(component.yearsLabel(3)).toBe('3 ans');
    expect(component.yearsLabel(1)).toBe('1 an');
    expect(component.yearsLabel(0)).toBe('');
    expect(component.yearsLabel(null)).toBe('');
  });
});
