import { Pipe, PipeTransform } from '@angular/core';
import { FundTabsButtonModel } from '../models/FundTabsButtons.interface';

@Pipe({
  name: 'checkButtonRole',
  standalone: true,
})
export class CheckButtonRolePipe implements PipeTransform {
  transform(roles: FundTabsButtonModel, roleName: string): boolean {
    if (roles) {
      let tabId =
        roles && roles.buttons && roles.buttons.find((ele) => ele.btnId === roleName);
      let tabRole = tabId.visibleProperty === 'N' ? false : true;
      return tabRole;
    } else {
      return true;
    }
  }
}
