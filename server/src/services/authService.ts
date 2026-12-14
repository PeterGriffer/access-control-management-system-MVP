import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser, UserRole } from '../models/User';

export interface LoginResult {
  token: string;
  user: {
    id: string;
    fullName: string;
    role: string;
  };
}

export class AuthService {
  async register(data: {
    fullName: string;
    role: UserRole;
    password: string;
  }): Promise<IUser> {
    const existing = await User.findOne({ fullName: data.fullName });
    if (existing) {
      throw new Error('Пользователь с таким именем уже существует');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = new User({
      fullName: data.fullName,
      role: data.role,
      passwordHash,
      status: 'active',
    });

    await user.save();
    return user;
  }

  async login(data: { fullName: string; password: string }): Promise<LoginResult> {
    const user = await User.findOne({ fullName: data.fullName }).select('+passwordHash');
    if (!user) {
      throw new Error('Неверное имя пользователя или пароль');
    }
    if (user.status !== 'active') {
      throw new Error('Учётная запись заблокирована');
    }

    const isValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isValid) {
      throw new Error('Неверное имя пользователя или пароль');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET не задан');
    }

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      secret,
      { expiresIn: '8h' }
    );

    return {
      token,
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        role: user.role,
      },
    };
  }
}