import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'micro-finance-add-edit-customer-basic-data',
    templateUrl: './add-edit-customer-basic-data.component.html',
    styleUrls: ['./add-edit-customer-basic-data.component.scss'],
    standalone: false
})
export class AddEditCustomerBasicDataComponent implements OnInit {
  isBasicData: boolean = true;

  constructor() {}

  ngOnInit(): void {}
}
