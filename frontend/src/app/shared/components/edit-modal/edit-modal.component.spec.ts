import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditModalComponent } from './edit-modal.component';

describe('EditModalComponent', () => {
  let fixture: ComponentFixture<EditModalComponent>;
  let component: EditModalComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditModalComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should not render when open is false', () => {
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.modal-backdrop')).toBeNull();
  });

  it('should render when open is true', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.modal-backdrop')).not.toBeNull();
  });

  it('should display the custom title', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', 'Modifier expérience');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.modal-title').textContent).toContain('Modifier expérience');
  });

  it('should emit closed on backdrop click', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    let emitted = false;
    component.closed.subscribe(() => emitted = true);
    fixture.nativeElement.querySelector('.modal-backdrop').click();
    expect(emitted).toBe(true);
  });

  it('should emit closed on close button click', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    let emitted = false;
    component.closed.subscribe(() => emitted = true);
    fixture.nativeElement.querySelector('.modal-close').click();
    expect(emitted).toBe(true);
  });

  it('should emit closed on Escape key', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    let emitted = false;
    component.closed.subscribe(() => emitted = true);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(emitted).toBe(true);
  });

  it('should NOT emit closed on Escape when closed', () => {
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    let emitted = false;
    component.closed.subscribe(() => emitted = true);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(emitted).toBe(false);
  });
});
