import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundTrackComponent } from './fund-track.component';
import { FundTrackQueryDataComponent } from './components/fund-track-query-data/fund-track-query-data/fund-track-query-data.component';

const routes: Routes = [
  { path: '', component: FundTrackComponent },
  { path: 'fund-track-query-data/:serviceId', component: FundTrackQueryDataComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundTrackRoutingModule {}
