import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrepareWriteOffComponent } from './prepare-write-off.component';

describe('PrepareWriteOffComponent', () => {
  let component: PrepareWriteOffComponent;
  let fixture: ComponentFixture<PrepareWriteOffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PrepareWriteOffComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PrepareWriteOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
