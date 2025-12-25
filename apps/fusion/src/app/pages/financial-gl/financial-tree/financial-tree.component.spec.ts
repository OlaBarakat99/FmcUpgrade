import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinancialTreeComponent } from './financial-tree.component';

describe('FinancialTreeComponent', () => {
  let component: FinancialTreeComponent;
  let fixture: ComponentFixture<FinancialTreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FinancialTreeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FinancialTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
