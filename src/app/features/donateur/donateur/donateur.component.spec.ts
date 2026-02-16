import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Donateur } from './donateur.component';

describe('Donateur', () => {
  let component: Donateur;
  let fixture: ComponentFixture<Donateur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Donateur]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Donateur);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
