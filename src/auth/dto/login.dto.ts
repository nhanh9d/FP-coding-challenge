import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'awmtrg21@gmail.com' })
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({
    example: 'password',
    description: "Any value succeeds except 'error' (mock auth).",
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}
