import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthRoutingModule } from './auth-routing.module';
import { LoginOtpVerifyComponent } from './login-otp-verify/login-otp-verify.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [LoginOtpVerifyComponent],
  imports: [CommonModule, AuthRoutingModule, SharedFusionModule],
})
export class AuthModule {}
