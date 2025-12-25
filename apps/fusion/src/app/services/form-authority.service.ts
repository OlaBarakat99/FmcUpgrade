import { Injectable } from '@angular/core';
import { FormGroup, FormArray, AbstractControl } from '@angular/forms';

export interface TabRole {
  tabId: string;
}

@Injectable({
  providedIn: 'root',
})
export class FormAuthorityService {
  private readonly FORM_CONTROL_MAPPINGS = {
    RT_CUST: ['fundInfo'],
    RT_GUARANTORS: ['guarantors'],
    RT_GUARANTEES: ['inkindGuarantees'],
    RT_CUST_VISIT: ['fieldVisits'],
    RT_REJECTS: ['refuseReasons'],
    RT_FOLLOW_UP: ['followup'],
    RT_FINAL: ['finalApprove'],
    RT_GUARANTOR_VISIT: ['guarantorsVisit'],
    RT_SEGMENTS: ['segmentation'],
    RT_FOLLOW_UP_BOOKS: ['followup.bookSerialNo'],
    RT_FOLLOW_UP_ARCHIVE: ['followup.archiveCode', 'followup.archiveNote'],
  };

  applyFormAuthority(form: FormGroup | null | undefined, enabledTabs: TabRole[]): void {
    if (!form) return;

    const enabledTabIds = enabledTabs?.map((tab) => tab.tabId) || [];

    Object.entries(this.FORM_CONTROL_MAPPINGS).forEach(([roleId, controlPaths]) => {
      const isEnabled = this.hasTabRole(enabledTabIds, roleId);

      if (!isEnabled) {
        controlPaths.forEach((path) => {
          const control = form.get(path);
          if (!control) return;
          this.disableAllControls(control);
        });
      }
    });
  }

  private disableAllControls(control: AbstractControl): void {
    if (control instanceof FormGroup) {
      Object.values(control.controls).forEach((ctrl) => this.disableAllControls(ctrl));
    } else if (control instanceof FormArray) {
      control.controls.forEach((arrayControl) => {
        if (arrayControl instanceof FormGroup) {
          Object.values(arrayControl.controls).forEach((ctrl) =>
            this.disableAllControls(ctrl)
          );
        } else {
          arrayControl.disable({ emitEvent: false });
        }
      });
    }
    control.disable({ emitEvent: false });
  }

  hasTabRole(enabledTabIds: string[], roleId: string): boolean {
    return enabledTabIds.includes(roleId);
  }
}
