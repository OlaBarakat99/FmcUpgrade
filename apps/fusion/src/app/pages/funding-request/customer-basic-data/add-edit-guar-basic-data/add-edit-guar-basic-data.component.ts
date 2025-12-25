import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'micro-finance-add-edit-guar-basic-data',
    templateUrl: './add-edit-guar-basic-data.component.html',
    styleUrls: ['./add-edit-guar-basic-data.component.scss'],
    standalone: false
})
export class AddEditGuarBasicDataComponent implements OnInit {
  isBasicData: boolean = true;

  constructor() {}

  ngOnInit(): void {}
}
