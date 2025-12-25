import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingServiceQueryComponent } from './funding-service-query.component';
import { FundTrackQueryDataComponent } from '@fusionPages/funding-request/fund-track/components/fund-track-query-data/fund-track-query-data/fund-track-query-data.component';

const routes: Routes = [
  { path: '', component: FundingServiceQueryComponent },
  { path: 'fund-track-query-data/:serviceId', component: FundTrackQueryDataComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingServiceQueryRoutingModule {}
