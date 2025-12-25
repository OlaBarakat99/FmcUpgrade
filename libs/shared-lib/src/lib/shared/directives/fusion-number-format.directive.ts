import { Directive, Input, NgModule, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Directive({
  selector: '[microFinanceFusionNumberFormat]',
  standalone: true,
})
export class FusionNumberFormatDirective implements OnInit {
  /** @property number field formats */
  @Input('fieldFormat') fieldFormat: 'RATE' | 'INTEGER' | 'DECIMAL' = 'INTEGER';
  constructor() {}

  ngOnInit(): void {}
}
