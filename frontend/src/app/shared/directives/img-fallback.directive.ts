import { Directive, ElementRef, HostListener, input, inject } from '@angular/core';

@Directive({
  selector: 'img[appFallback]',
  standalone: true
})
export class ImgFallbackDirective {
  appFallback = input('');
  private el = inject(ElementRef);

  @HostListener('error')
  onError(): void {
    const img = this.el.nativeElement as HTMLImageElement;
    const fallback = this.appFallback();
    if (fallback && !img.src.endsWith(fallback)) {
      img.src = fallback;
    }
  }
}
