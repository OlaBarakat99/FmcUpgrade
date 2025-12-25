import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EodProcessItemComponent } from './eod-process-item.component';

const routes: Routes = [{ path: '', component: EodProcessItemComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EndOfDayProcessRoutingModule {}
