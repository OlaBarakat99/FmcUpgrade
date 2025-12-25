import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OtpCounterComponent } from './otp-counter/otp-counter.component';
import { SharedFusionModule } from '../shared/SharedFusion.module';

@NgModule({
  declarations: [OtpCounterComponent],
  imports: [CommonModule, SharedFusionModule],
  exports: [OtpCounterComponent],
})
export class AtomsModule {}
