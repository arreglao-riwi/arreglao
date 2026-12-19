import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  EXPERIENCE_RANGES,
  type ExperienceRange,
  MAX_BIO_LENGTH,
  MAX_CAPTION_LENGTH,
} from '../../domain/professional-profile.js';

export class SaveProfileRequestDto {
  @ApiProperty({ example: 2, description: 'Zone id from GET /zones.' })
  zoneId!: number;

  @ApiProperty({
    type: [Number],
    example: [1, 3],
    minItems: 1,
    description: 'Category ids from GET /categories. They replace the current ones.',
  })
  categoryIds!: number[];

  @ApiProperty({ example: 'Certified electrician, same-day repairs.', maxLength: MAX_BIO_LENGTH })
  bio!: string;

  @ApiProperty({ enum: EXPERIENCE_RANGES, example: '4-7', description: 'Years of experience.' })
  experienceRange!: ExperienceRange;
}

export class UploadAvatarRequestDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'JPG, PNG or WebP, up to 5 MB.' })
  file!: unknown;
}

export class AddPortfolioPhotoRequestDto extends UploadAvatarRequestDto {
  @ApiPropertyOptional({ maxLength: MAX_CAPTION_LENGTH, example: 'Electrical panel replacement' })
  caption?: string;
}

export class AvatarResponseDto {
  @ApiProperty({ example: 'http://localhost:3000/uploads/professionals/<id>/avatar/<photo>.jpg' })
  avatarUrl!: string;
}

export class ProfileZoneDto {
  @ApiProperty({ example: 2 })
  id!: number;

  @ApiProperty({ example: 'Barranquilla' })
  city!: string;

  @ApiProperty({ example: 'Riomar / Alto Prado' })
  sectorName!: string;
}

export class ProfileCategoryDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 'Electricidad' })
  name!: string;
}

export class PortfolioPhotoDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'http://localhost:3000/uploads/professionals/<id>/portfolio/<photo>.jpg' })
  imageUrl!: string;

  @ApiProperty({ type: String, nullable: true, example: 'Electrical panel replacement' })
  caption!: string | null;

  @ApiProperty()
  createdAt!: Date;
}

export class ProfessionalProfileDto {
  @ApiProperty({ format: 'uuid', description: 'User id of the professional.' })
  id!: string;

  @ApiProperty({ example: 'Alex Morgan' })
  fullName!: string;

  @ApiProperty({ type: String, nullable: true })
  bio!: string | null;

  @ApiProperty({ type: String, nullable: true, enum: EXPERIENCE_RANGES, example: '4-7' })
  experienceRange!: string | null;

  @ApiProperty({ type: String, nullable: true })
  avatarUrl!: string | null;

  @ApiProperty({ enum: ['UNVERIFIED', 'BASIC', 'VERIFIED'], example: 'UNVERIFIED' })
  verificationLevel!: string;

  @ApiProperty({ enum: ['FREE', 'PRO'], example: 'FREE' })
  subscriptionPlan!: string;

  @ApiProperty({ type: ProfileZoneDto })
  zone!: ProfileZoneDto;

  @ApiProperty({ type: [ProfileCategoryDto] })
  categories!: ProfileCategoryDto[];

  @ApiProperty({ type: [PortfolioPhotoDto] })
  portfolioPhotos!: PortfolioPhotoDto[];
}
