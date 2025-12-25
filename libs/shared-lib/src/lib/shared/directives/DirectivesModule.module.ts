import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LazyloadingImageDirective } from './lazyloading-image.directive';
import { RtlDirective } from './rtl.directive';
import { StaticNavbarDirective } from './static-navbar.directive';
import { DigitsOnlyDirective } from './digitsOnly.directive';
import { IsRequiredDirective } from './isRequired.directive';
import { VisibilityDirective } from './visibility.directive';
import { InvalidFormIconDirective } from './invalid-form-icon.directive';
import { DurationDirective } from './duration.directive';

@NgModule({
  declarations: [
    LazyloadingImageDirective,
    RtlDirective,
    StaticNavbarDirective,
    DigitsOnlyDirective,
    IsRequiredDirective,
    VisibilityDirective,
    InvalidFormIconDirective,
    DurationDirective,
  ],
  imports: [CommonModule],
  exports: [
    LazyloadingImageDirective,
    RtlDirective,
    StaticNavbarDirective,
    DigitsOnlyDirective,
    IsRequiredDirective,
    VisibilityDirective,
    InvalidFormIconDirective,
    DurationDirective
  ],
  providers: [],
})
export class DirectivesModule {}
