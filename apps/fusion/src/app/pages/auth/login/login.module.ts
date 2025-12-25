import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginRoutingModule } from './login-routing.module';
import { LoginComponent } from './login.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  imports: [
    CommonModule,
    LoginRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  declarations: [LoginComponent],
})
export class LoginModule {}
