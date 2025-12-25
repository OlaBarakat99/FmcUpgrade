import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewEncapsulation,
} from '@angular/core';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'exceed-saloon-global-action-btn',
  templateUrl: './global-action-btn.component.html',
  styleUrls: ['./global-action-btn.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class GlobalActionBtnComponent implements OnInit {
  @Input() items: MenuItem[] = [];
  @Output() btnClicked = new EventEmitter();
  constructor() {}

  ngOnInit(): void {}
  onClick() {
    this.btnClicked.emit();
  }
}
