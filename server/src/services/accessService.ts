import { AccessEvent, AccessDirection } from '../models/AccessEvent';
import { PassService } from './passService';

export interface AccessDecision {
  granted: boolean;
  reason?: string;
}

export class AccessService {
  private passService = new PassService();

  async handleAccessEvent(data: {
    qrToken: string;
    deviceId: string;
    direction: AccessDirection;
  }): Promise<AccessDecision> {
    const validation = await this.passService.validatePass(data.qrToken);

    if (!validation.valid || !validation.pass) {
      return { granted: false, reason: validation.reason };
    }

    const pass = validation.pass;

    const lastEvent = await AccessEvent.findOne({ passId: pass._id }).sort({
      timestamp: -1,
    });

    if (lastEvent && lastEvent.direction === data.direction) {
      await AccessEvent.create({
        passId: pass._id,
        deviceId: data.deviceId,
        direction: data.direction,
        result: 'denied',
      });
      return {
        granted: false,
        reason: 'Antipassback: повторный проход без выхода',
      };
    }

    await AccessEvent.create({
      passId: pass._id,
      deviceId: data.deviceId,
      direction: data.direction,
      result: 'granted',
    });

    return { granted: true };
  }

  async listEvents(passId: string) {
    return AccessEvent.find({ passId }).sort({ timestamp: -1 });
  }
}