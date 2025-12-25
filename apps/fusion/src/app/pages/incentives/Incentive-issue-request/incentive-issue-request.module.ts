import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IncentiveIssueRequestRoutingModule } from './incentive-issue-request-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { IncentiveIssueRequestComponent } from './incentive-issue-request.component';
import { TargetIssueComponent } from './components/target-issue/target-issue.component';
import { WorkersIncentiveComponent } from './components/workers-incentive/workers-incentive.component';
import { MangersIncentiveComponent } from './components/mangers-incentive/mangers-incentive.component';
import { GenericMangersDialogComponent } from './components/mangers-incentive/genericDialog/generic-dialog.component';
import { GenericWorkersDialogComponent } from './components/workers-incentive/genericDialog/generic-dialog.component';

@NgModule({
  declarations: [
    IncentiveIssueRequestComponent,
    TargetIssueComponent,
    WorkersIncentiveComponent,
    MangersIncentiveComponent,
    GenericMangersDialogComponent,
    GenericWorkersDialogComponent,
  ],
  imports: [
    CommonModule,
    IncentiveIssueRequestRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class IncentiveIssueRequestModule {}
