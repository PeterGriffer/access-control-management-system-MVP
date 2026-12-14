import { v4 as uuidv4 } from 'uuid';
import { Pass, IPass } from '../models/Pass';
import { User } from '../models/User';

export interface ValidatePassResult {
  valid: boolean;
  reason?: string;
  pass?: IPass;
}

export class PassService {
  async createGuestPass(data: {
    userId: string;
    validFrom: Date;
    validTo: Date;
  }): Promise<IPass> {
    if (data.validTo <= data.validFrom) {
      throw new Error('Дата окончания должна быть позже даты начала');
    }

    const user = await User.findById(data.userId);
    if (!user) {
      throw new Error('Пользователь не найден');
    }

    const pass = new Pass({
      type: 'guest',
      validFrom: data.validFrom,
      validTo: data.validTo,
      userId: data.userId,
      status: 'active',
      qrToken: uuidv4(),
    });

    await pass.save();
    return pass;
  }

  async validatePass(qrToken: string): Promise<ValidatePassResult> {
    const pass = await Pass.findOne({ qrToken });
    if (!pass) {
      return { valid: false, reason: 'Пропуск не найден' };
    }
    if (pass.status !== 'active') {
      return { valid: false, reason: 'Пропуск неактивен' };
    }

    const now = new Date();
    if (now < pass.validFrom) {
      return { valid: false, reason: 'Пропуск ещё не действует' };
    }
    if (now > pass.validTo) {
      return { valid: false, reason: 'Срок действия пропуска истёк' };
    }

    return { valid: true, pass };
  }

  async listUserPasses(userId: string): Promise<IPass[]> {
    return Pass.find({ userId }).sort({ validTo: -1 });
  }
}