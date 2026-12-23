import { User, UserData } from '@/features/user/types/user';
import { ThemeStatus } from '@/features/user/enums/user.enum';

export class UserResponse {
  constructor(private userResponse: UserData) {}

  public toPlainObject() {
    return {
      user: {
        id: this.userResponse.id,
        providerId: this.userResponse.providerId,
        authProvider: this.userResponse.authProvider,
        role: this.userResponse.role,
        username: this.userResponse.username,
        email: this.userResponse.email,
        bio: this.userResponse.bio,
        avatar: this.userResponse.avatar,
        createdAt: this.userResponse.createdAt,
        updatedAt: this.userResponse.updatedAt,
        lastLogin: this.userResponse.lastLogin,
      } as User,
      theme: this.userResponse.theme as ThemeStatus,
    };
  }
}
