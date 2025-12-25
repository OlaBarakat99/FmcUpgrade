import { Directive, ElementRef, Input, OnInit, Renderer2 } from '@angular/core';

@Directive({
    selector: '[appIsRequired]',
    standalone: false
})
export class IsRequiredDirective implements OnInit {
  @Input() isRequiredField: boolean = true;
  constructor(private domElement: ElementRef, private rendrer: Renderer2) {}

  ngOnInit() {
    if (this.isRequiredField) {
      this.rendrer.addClass(this.domElement.nativeElement, 'p-required-field');
    } else {
      this.rendrer.removeClass(this.domElement.nativeElement, 'p-required-field');
    }
  }
}
