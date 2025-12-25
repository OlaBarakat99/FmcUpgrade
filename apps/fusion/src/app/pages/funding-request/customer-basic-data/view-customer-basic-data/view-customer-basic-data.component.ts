import { Component, OnInit, Input } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-view-customer-basic-data',
    templateUrl: './view-customer-basic-data.component.html',
    standalone: false
})
export class ViewCustomerBasicDataComponent implements OnInit {
  idno: string;
  isModal: boolean;
  constructor(private dialogConfig: DynamicDialogConfig) {}

  ngOnInit(): void {
    if (this.dialogConfig.data) {
      this.idno = this.dialogConfig.data.idno;
      this.isModal = this.dialogConfig.data.isModal;
    }
  }
}
