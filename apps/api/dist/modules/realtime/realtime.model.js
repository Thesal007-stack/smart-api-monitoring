var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { MonitoringResultObject } from '../monitoring/monitoring.model.js';
let ServiceStatusUpdateObject = class ServiceStatusUpdateObject {
    serviceId;
    result;
};
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], ServiceStatusUpdateObject.prototype, "serviceId", void 0);
__decorate([
    Field(() => MonitoringResultObject),
    __metadata("design:type", MonitoringResultObject)
], ServiceStatusUpdateObject.prototype, "result", void 0);
ServiceStatusUpdateObject = __decorate([
    ObjectType('ServiceStatusUpdate')
], ServiceStatusUpdateObject);
export { ServiceStatusUpdateObject };
//# sourceMappingURL=realtime.model.js.map