import { Pipe, PipeTransform } from '@angular/core';
import { FundTabsButtonModel } from '../models/FundTabsButtons.interface';

@Pipe({
  name: 'checkTabRole',
  standalone: true,
})
export class CheckTabRolePipe implements PipeTransform {
  transform(
    roles: FundTabsButtonModel,
    roleName: string,
    filterKey: 'visibleTabs' | 'enabledTabs' = 'visibleTabs'
  ): boolean {
    if (roles) {
      let tabId =
        roles &&
        roles[filterKey] &&
        roles[filterKey].find((ele) => ele.tabId === roleName);
      let tabRole = tabId ? false : true;
      return tabRole;
    } else {
      return true;
    }
  }
}
