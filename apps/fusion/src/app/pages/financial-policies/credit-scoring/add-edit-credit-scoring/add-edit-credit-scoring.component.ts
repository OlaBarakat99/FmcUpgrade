import { Component, Injector, OnInit, ViewEncapsulation, inject } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import {
  Observable,
  Subject,
  Subscription,
  map,
  shareReplay,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { Card } from '../types';

@Component({
    selector: 'micro-finance-add-edit-credit-scoring',
    templateUrl: './add-edit-credit-scoring.component.html',
    styleUrls: ['./add-edit-credit-scoring.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true, arrayName: 'subscriptions' })
export class AddEditCreditScoringComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'UPDATE' | 'VIEW' = 'UPDATE';
  editObject: any = {};
  formGroup!: FormGroup;
  userSession!: LoginResponseModel;
  tabsList: any;
  fieldIdList: any;
  subscriptions: Subscription[] = [];
  data = [];
  response: any;
  pageTitle: string = '';
  constructor(injector: Injector, private financeService: FinancialPoliciesService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CREDIT-SCORING-PAGE.MESSAGES.';
  }

  tabChange$$: Subject<number> = new Subject<number>();
  tabChange$: Observable<number> = this.tabChange$$.asObservable();

  fieldChange$$: Subject<number> = new Subject<number>();
  fieldChange$: Observable<number> = this.fieldChange$$.asObservable();

  operatorChange$$: Subject<number> = new Subject<number>();
  operatorChange$: Observable<number> = this.operatorChange$$.asObservable();

  markTabAsDirty(i: number): void {
    this.tabChange$$.next(i);
  }

  markFieldAsDirty(i: number): void {
    this.fieldChange$$.next(i);
  }

  markOperatorAsDirty(i: number): void {
    this.operatorChange$$.next(i);
  }

  params$: Observable<unknown> = inject(ActivatedRoute).params.pipe(
    map((params) => ({
      riskCat: params['riskCat'],
      loanType: params['loanType'],
    }))
  );

  data$: Observable<any> = this.params$.pipe(
    switchMap(({ riskCat, loanType }) =>
      this.financeService.getCriteriaSetup(riskCat, loanType)
    ),
    tap((response: any) => {
      this.setPageTitle(response.result?.data[0].riskCat);
      this.creditScoringFormArray.patchValue(response.result?.data);
      if (response.result?.data.length === 0) {
        this.response = {
          loanType: response?.result?.loanType,
          prodType: response?.result?.prodType,
          data: [this.createCard()],
        };
      } else {
        const data = response.result?.data as Array<any>;
        data.sort((a, b) => a.riskCat - b.riskCat);
        console.log(data, 'data');
        data.forEach((ele: any, i: number) => {
          this.response = response.result;
          this.data.push(ele.queries);
        });
      }
    })
  );

  createCard(): Card {
    return {
      activeStatus: 'Y',
      riskCat: 1,
      queries: [],
      data: [],
    };
  }
  setPageTitle(riskCat) {
    switch (riskCat) {
      case 1:
        this.pageTitle = 'LOW-RISK-SCORING-ITEM';
        break;
      case 2:
        this.pageTitle = 'MID-RISK-SCORING-ITEM';
        break;
      case 3:
        this.pageTitle = 'HIGH-RISK-SCORING-ITEM';
        break;
      default:
        console.log('Default: Invalid input');
    }
  }
  tabsLookup$: Observable<any[]> = this.data$.pipe(
    switchMap(() => this.financeService.getAllScoringTabs()),
    map((response) =>
      response.result.map((tab: any) => ({
        ...tab,
        codeId: parseInt(tab.codeId),
      }))
    ),
    shareReplay()
  );

  ngOnInit(): void {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );

    this.tabsLookup$.subscribe((tabsLookup) => {
      this.tabsList = tabsLookup;
    });
    this.formGroup = this.createCreditScoringFormArray();
    this.getParamsOnStart();
  }
  async getParamsOnStart() {}
  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  get creditScoringFormArrayControls() {
    return (this.formGroup.get('array') as UntypedFormArray)
      .controls as UntypedFormGroup[];
  }

  get creditScoringFormArray() {
    return this.formGroup.get('array') as UntypedFormArray;
  }

  createCreditScoringForm() {
    return this.getFormBuilder.group({
      prodType: [null],
      loanType: [null],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          fieldId: [null, [Validators.required]],
          operatorId: [null, [Validators.required]],
          score: [0],
          scoringId: [null],
          tabId: [null, [Validators.required]],
          value1: [[null]],
          value2: [null],
          parentScoringId: [null],
          andOrOperator: [null],
          fields: [[]],
          subQueries: this.getFormBuilder.array([
            this.getFormBuilder.group({
              fieldId: [null],
              operatorId: [null],
              score: [0],
              scoringId: [null],
              tabId: [null],
              value1: [null],
              value2: [null],
              parentScoringId: [null],
              andOrOperator: ['AND'],
              fields: [[]],
              operators: [[]],
              twoInput: false,
              list: false,
              isList: false,
            }),
          ]),
          operators: [[]],
          twoInput: false,
          list: false,
          isList: false,
        }),
      ]),
    });
  }

  createCreditScoringFormArray() {
    return this.getFormBuilder.group({
      array: this.getFormBuilder.array([this.createCreditScoringForm()]),
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/credit-scoring']);
  }

  update() {
    let payload = structuredClone(this.response);
    if (this.creditScoringFormArray.invalid) {
      this.creditScoringFormArray.markAllAsTouched();
      this.toasterService.showToastError('خطأ', 'يجب إدخال جميع الحقول');
    } else {
      this.creditScoringFormArray.value.forEach((cardFormData: Card, i: number) => {
        if (payload.data?.[i] && payload.data?.length > 0) {
          payload.data[i].queries = cardFormData.data;
        } else {
          payload?.data?.push({
            activeStatus: 'Y',
            riskCat: i + 1,
            data: cardFormData.queries,
          });
        }
      });

      payload.data.forEach((ele) => {
        ele.queries = ele.queries.map((queries) => {
          if (queries.subQueries && queries.subQueries.length > 0) {
            queries.subQueries = queries.subQueries.map((subQueries) => {
              delete subQueries.fields;
              delete subQueries.operators;
              delete subQueries.twoInput;
              delete subQueries.list;
              delete subQueries.isList;
              console.log('typeof subQueries.value1', typeof subQueries.value1);
              if (!subQueries.value1)
                return {
                  ...subQueries,
                  value1: [],
                };
              if (typeof subQueries.value1 === 'number') {
                return {
                  ...subQueries,
                  value1: [parseInt(subQueries.value1)],
                };
              } else {
                return {
                  ...subQueries,
                  value1: subQueries.value1,
                };
              }
            });
          }
          delete queries.fields;
          delete queries.operators;
          delete queries.twoInput;
          delete queries.list;
          delete queries.isList;
          console.log('typeof queries.value1', typeof queries.value1, queries.value1);

          if (typeof queries.value1 === 'number') {
            return {
              ...queries,
              value1: [queries.value1],
            };
          } else {
            return {
              ...queries,
              value1: queries.value1,
            };
          }
        });
      });
      console.log('after', payload);
      this.financeService
        .updateCreditScrotingData(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Credit Scoring Updated Well');
          this.closeDialog();
        });
    }
  }
}
