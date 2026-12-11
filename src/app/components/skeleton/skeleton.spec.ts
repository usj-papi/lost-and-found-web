import { TestBed } from '@angular/core/testing';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('fills the available width by default', () => {
    const fixture = TestBed.createComponent(Skeleton);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.style.width).toBe('100%');
    expect(host.style.height).toBe('1em');
    expect(host.getAttribute('aria-hidden')).toBe('true');
  });

  it('uses the given width and height', () => {
    const fixture = TestBed.createComponent(Skeleton);
    fixture.componentRef.setInput('width', '5em');
    fixture.componentRef.setInput('height', '2rem');
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.style.width).toBe('5em');
    expect(host.style.height).toBe('2rem');
  });
});
