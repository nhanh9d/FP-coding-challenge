import { ApiProperty } from '@nestjs/swagger';
import { User } from '../mock-auth.util';

export class UserDto implements User {
  @ApiProperty({ example: 'nhanh9d' })
  id: string;

  @ApiProperty({ example: 'awmtrg21@gmail.com' })
  email: string;

  @ApiProperty({ example: 'NhaAn' })
  name: string;

  @ApiProperty({ enum: ['basic', 'premium', 'elite'] })
  membershipType: 'basic' | 'premium' | 'elite';

  @ApiProperty({ example: '2024-01-15' })
  memberSince: string;
}

export class LoginResponseDto {
  @ApiProperty({ description: 'Bearer token for the secured endpoints' })
  token: string;

  @ApiProperty({ type: UserDto })
  user: UserDto;
}
