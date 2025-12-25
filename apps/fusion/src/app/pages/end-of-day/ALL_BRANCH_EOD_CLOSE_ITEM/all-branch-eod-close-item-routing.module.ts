import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AllBranchEodCloseComponent } from './all-branch-eod-close-item.component';

const routes: Routes = [{ path: '', component: AllBranchEodCloseComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EndOfDayProcessRoutingModule {}
