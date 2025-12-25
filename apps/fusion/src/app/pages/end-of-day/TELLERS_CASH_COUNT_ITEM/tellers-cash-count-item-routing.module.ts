import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TellersCashCountItemComponent } from './tellers-cash-count-item.component';

const routes: Routes = [{ path: '', component: TellersCashCountItemComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TellersCashCountRoutingModule {}
