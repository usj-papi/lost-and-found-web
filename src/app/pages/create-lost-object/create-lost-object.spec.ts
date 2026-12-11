import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateLostObject } from './create-lost-object';

describe('CreateLostObject', () => {
  let component: CreateLostObject;
  let fixture: ComponentFixture<CreateLostObject>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateLostObject],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateLostObject);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
