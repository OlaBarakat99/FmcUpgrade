import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'micro-finance-auth-main-layout',
    templateUrl: './auth-main-layout.component.html',
    styleUrls: ['./auth-main-layout.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [RouterModule]
})
export class AuthMainLayoutComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
