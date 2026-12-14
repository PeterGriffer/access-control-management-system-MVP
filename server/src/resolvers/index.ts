import { AuthService } from '../services/authService';
import { PassService } from '../services/passService';
import { AccessService } from '../services/accessService';

const authService = new AuthService();
const passService = new PassService();
const accessService = new AccessService();

export const root = {
  health: () => 'ok',

  registerUser: async (args: {
    fullName: string;
    role: string;
    password: string;
  }) => {
    const user = await authService.register({
      fullName: args.fullName,
      role: args.role as any,
      password: args.password,
    });
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      role: user.role,
      status: user.status,
    };
  },

  createGuestPass: async (args: {
    input: { userId: string; validFrom: string; validTo: string };
  }) => {
    const pass = await passService.createGuestPass({
      userId: args.input.userId,
      validFrom: new Date(args.input.validFrom),
      validTo: new Date(args.input.validTo),
    });
    return {
      id: pass._id.toString(),
      type: pass.type,
      validFrom: pass.validFrom.toISOString(),
      validTo: pass.validTo.toISOString(),
      status: pass.status,
      qrToken: pass.qrToken,
      userId: pass.userId.toString(),
    };
  },

  validatePass: async (args: { qrToken: string; deviceId: string }) => {
    const result = await passService.validatePass(args.qrToken);
    return { granted: result.valid, reason: result.reason };
  },

  myPasses: async (args: { userId: string }) => {
    const passes = await passService.listUserPasses(args.userId);
    return passes.map((p) => ({
      id: p._id.toString(),
      type: p.type,
      validFrom: p.validFrom.toISOString(),
      validTo: p.validTo.toISOString(),
      status: p.status,
      qrToken: p.qrToken,
      userId: p.userId.toString(),
    }));
  },

  registerAccessEvent: async (args: {
    input: { qrToken: string; deviceId: string; direction: string };
  }) => {
    return accessService.handleAccessEvent({
      qrToken: args.input.qrToken,
      deviceId: args.input.deviceId,
      direction: args.input.direction as any,
    });
  },

  accessEvents: async (args: { passId: string }) => {
    const events = await accessService.listEvents(args.passId);
    return events.map((e) => ({
      id: e._id.toString(),
      passId: e.passId.toString(),
      timestamp: e.timestamp.toISOString(),
      deviceId: e.deviceId,
      direction: e.direction,
      result: e.result,
    }));
  },
  login: async (args: { fullName: string; password: string }) => {
  const result = await authService.login({
    fullName: args.fullName,
    password: args.password,
  });
  return {
    token: result.token,
    user: result.user,
  };
 },
};