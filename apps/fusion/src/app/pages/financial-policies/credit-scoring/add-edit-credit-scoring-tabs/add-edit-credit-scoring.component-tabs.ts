import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChange,
  SimpleChanges,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import {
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
import { Observable, Subject, Subscription, map, switchMap, tap } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-credit-scoring-tabs',
    templateUrl: './add-edit-credit-scoring-tabs.component.html',
    styleUrls: ['./add-edit-credit-scoring-tabs.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true, arrayName: 'subscriptions' })
export class AddEditCreditScoringTabsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'UPDATE' | 'VIEW' = 'UPDATE';
  editObject: any = {};
  userSession!: LoginResponseModel;
  fieldIdList: any;
  subscriptions: Subscription[] = [];
  @Input() formGroup!: FormGroup;
  @Input() tabsList!: any[];
  @Input() data!: any[];
  @Input() pageTitle!: string;
  andOrOptions: any[];

  constructor(injector: Injector, private financeService: FinancialPoliciesService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CREDIT-SCORING-PAGE.MESSAGES.';
    this.andOrOptions = [
      { label: 'And', value: 'AND' },
      { label: 'Or', value: 'OR' },
    ];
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
      prodType: params['prodType'],
      loanType: params['loanType'],
    }))
  );

  data$: Observable<any> = this.params$.pipe(
    switchMap(({ prodType, loanType }) =>
      this.financeService.getCriteriaSetup(prodType, loanType)
    ),
    tap((response: any) => {
      this.formGroup.patchValue(response.result);
      this.populate(response.result?.data);
    })
  );

  get formArray() {
    return this.formGroup.get('data') as UntypedFormArray;
  }

  onTabChange(i: number): void {
    const tabId = this.formArray.at(i).get('tabId').value;
    if (tabId) {
      this.financeService.getAllScoringFields(tabId).subscribe((response: any) => {
        this.formArray.at(i).get('fields').setValue(response.result);
        this.onFieldChange(i);
        this.onOperatorChange(i);
      });
    }
  }

  onFieldChange(i: number): void {
    const fieldId = this.formArray.at(i).getRawValue().fieldId;
    const fields = this.formArray.at(i).get('fields').value;

    if (fields) {
      const availableOperators = fields
        .filter((field: any) => field.fieldId == fieldId)
        .map((field: any) => field.operator)
        .flat();

      const dataTypes = fields
        .filter((field: any) => field.fieldId == fieldId)
        .map((field: any) => field.dataType)
        .flat();

      if (dataTypes.flat().includes('LIST')) {
        this.financeService
          .getAllScoringFiledsListData(fieldId)
          .subscribe((response: any) => {
            this.formArray.at(i).get('list').setValue(response.result);
            this.formArray.at(i).get('isList').setValue(true);
          });
      } else {
        this.formArray.at(i).get('list').setValue([]);
        this.formArray.at(i).get('isList').setValue(false);
      }

      this.formArray.at(i).get('operators').setValue(availableOperators);
    }
  }

  onOperatorChange(i: number): void {
    const operatorId = this.formArray.at(i).getRawValue().operatorId;
    const operators = this.formArray.at(i).get('operators').value;
    const selectedOperator = operators.filter(
      (operator: any) => operator.opratorId == operatorId
    )[0];
    if (selectedOperator?.inputValue == 2) {
      this.formArray.at(i).get('twoInput').setValue(true);
    } else {
      this.formArray.at(i).get('twoInput').setValue(false);
    }
  }

  private _registerSubscriptions(): void {
    this.subscriptions = this.subscriptions.concat([
      this.tabChange$.subscribe(this.onTabChange.bind(this)),
      this.fieldChange$.subscribe(this.onFieldChange.bind(this)),
      this.operatorChange$.subscribe(this.onOperatorChange.bind(this)),
    ]);
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this._registerSubscriptions();
  }

  ngOnChanges(changes: SimpleChange): void {
    if (changes['data']?.currentValue) {
      this.populate(changes['data']?.currentValue);
    }
  }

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

  populate(data: any[] = []): void {
    if (data && data.length >= 1) {
      this.formArray.clear();
      data.forEach((row: any, i: number) => {
        const group = this.getFormBuilder.group({
          fieldId: [row.fieldId, [Validators.required]],
          operatorId: [row.operatorId, [Validators.required]],
          score: [row.score],
          scoringId: [null],
          tabId: [row.tabId, [Validators.required]],
          value1: [row.value1],
          value2: [row.value2],
          parentScoringId: [null],
          andOrOperator: [null],
          subQueries: this.getFormBuilder.array([
            this.getFormBuilder.group({
              fieldId: [row.subQueries[i]?.fieldId],
              operatorId: [row.subQueries[i]?.operatorId],
              score: [row.subQueries[i]?.score],
              scoringId: [null],
              tabId: [row.subQueries[i]?.tabId],
              value1: [row.subQueries[i]?.value1],
              value2: [row.subQueries[i]?.value2],
              parentScoringId: [null],
              andOrOperator: [row.subQueries[i]?.andOrOperator],
              fields: [[]],
              operators: [[]],
              twoInput: false,
              list: false,
              isList: false,
            }),
          ]),
          fields: [[]],
          operators: [[]],
          twoInput: false,
          list: false,
          isList: false,
        });
        this.formArray.push(group);
        this.onTabChange(i);
      });

      this.getActivatedRoute()
        .params.pipe(untilDestroyed(this))
        .subscribe(async (data: any) => {
          if (data.mode) {
            if (data.mode == 'VIEW') {
              this.isEditMode = 'VIEW';
              this.formGroup.disable();
            } else {
              this.isEditMode = 'UPDATE';
            }
          }
        });
    } else {
      this.clearDataArrayItem();
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/credit-scoring']);
  }

  dataArrayItem() {
    return this.getFormBuilder.group({
      fieldId: [null, [Validators.required]],
      operatorId: [null, [Validators.required]],
      score: [0],
      scoringId: [null],
      tabId: [null, [Validators.required]],
      value1: [[null]],
      value2: [null],
      parentScoringId: [null],
      andOrOperator: [null],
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
      fields: [[]],
      operators: [[]],
      twoInput: false,
      list: false,
      isList: false,
    });
  }

  getDataArray() {
    return this.formGroup.get('data') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  getSubQueryArray(i?: any) {
    return (this.formGroup.get('data') as UntypedFormArray)
      .at(i)
      .get('subQueries') as UntypedFormArray;
  }

  getSubQueryFormGroup(i?: any) {
    return (
      (this.formGroup.get('data') as UntypedFormArray)
        .at(i)
        .get('subQueries') as UntypedFormArray
    ).at(0) as UntypedFormGroup;
  }
}
