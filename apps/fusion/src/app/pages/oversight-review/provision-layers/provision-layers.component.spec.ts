import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProvisionLayersComponent } from './provision-layers.component';

describe('ProvisionLayersComponent', () => {
  let component: ProvisionLayersComponent;
  let fixture: ComponentFixture<ProvisionLayersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProvisionLayersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProvisionLayersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
