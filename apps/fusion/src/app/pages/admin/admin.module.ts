import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { AdminRoutingRoutingModule } from './admin-routing-routing.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, SharedFusionModule, AdminRoutingRoutingModule],
  exports: [AdminRoutingRoutingModule],
})
export class AdminModule {}
