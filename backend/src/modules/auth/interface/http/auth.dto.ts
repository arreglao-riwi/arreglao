import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterRequestDto {
  @ApiProperty({ example: 'Alex Morgan', description: 'Full name of the user.' })
  fullName!: string;

  @ApiProperty({ example: 'alex.morgan@example.com', description: 'Unique account email.' })
  email!: string;

  @ApiProperty({ example: 'StrongPass123!', minLength: 8, description: 'Password with at least 8 characters.' })
  password!: string;

  @ApiProperty({ example: '+1-555-0100', description: 'Contact phone number.' })
  phone!: string;

  @ApiProperty({ example: 'Barranquilla', description: 'User city.' })
  city!: string;

  @ApiPropertyOptional({ example: '123 Main Street, Apt 4B', description: 'User street address.' })
  address?: string;

  @ApiProperty({ enum: ['CLIENT', 'PROFESSIONAL'], example: 'CLIENT' })
  role!: 'CLIENT' | 'PROFESSIONAL';
}

export class LoginRequestDto {
  @ApiProperty({ example: 'alex.morgan@example.com' })
  email!: string;

  @ApiProperty({ example: 'StrongPass123!' })
  password!: string;
}

export class AuthTokenResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiYjZmOWRkMmUtYzFhMi00YjEzLTk0MmYtZTM4OGEwNDczNWY3Iiwicm9sZSI6IkNMSUVOVCIsImlhdCI6MTc2NTcwMDAwMCwiZXhwIjoxNzY1NzAwOTAwfQ.signature',
    description: 'Signed JWT. Its payload contains user_id and role.',
  })
  accessToken!: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType!: string;
}

export class AuthPrincipalResponseDto {
  @ApiProperty({ example: 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7' })
  user_id!: string;

  @ApiProperty({ enum: ['CLIENT', 'PROFESSIONAL', 'ADMIN'], example: 'CLIENT' })
  role!: 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
}