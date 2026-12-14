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

export class AuthMessageResponseDto {
  @ApiProperty({ example: 'Registration successful.' })
  message!: string;
}

export class CsrfTokenResponseDto {
  @ApiProperty({
    example: 'randomNonce.signature',
    description: 'Send this value in the X-CSRF-Token header for state-changing Auth requests.',
  })
  csrfToken!: string;
}

export class LoginRequestDto {
  @ApiProperty({ example: 'alex.morgan@example.com' })
  email!: string;

  @ApiProperty({ example: 'StrongPass123!' })
  password!: string;
}

export class AuthPrincipalResponseDto {
  @ApiProperty({ example: 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7' })
  user_id!: string;

  @ApiProperty({ enum: ['CLIENT', 'PROFESSIONAL', 'ADMIN'], example: 'CLIENT' })
  role!: 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
}