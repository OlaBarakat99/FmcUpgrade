import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExcuteWriteOffComponent } from './excute-write-off.component';

const routes: Routes = [{ path: '', component: ExcuteWriteOffComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExcuteWriteOffRoutingModule {}
