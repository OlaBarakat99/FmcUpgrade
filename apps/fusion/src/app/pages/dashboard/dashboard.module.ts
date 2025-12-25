import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { DashboardsRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './dashboard.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
    imports: [
        CommonModule,
        ChartModule,
        DashboardsRoutingModule,
        SharedFusionModule
    ],
    declarations: [DashboardComponent]
})
export class DashboardModule { }
