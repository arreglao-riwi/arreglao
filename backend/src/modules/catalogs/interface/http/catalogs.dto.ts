import { ApiProperty } from '@nestjs/swagger';

export class ZoneResponseDto {
  @ApiProperty({ example: 2 })
  id!: number;

  @ApiProperty({ example: 'Barranquilla' })
  city!: string;

  @ApiProperty({ example: 'Riomar / Alto Prado' })
  sectorName!: string;
}

export class CategoryResponseDto {
  @ApiProperty({ example: 2 })
  id!: number;

  @ApiProperty({ example: 'Plomería' })
  name!: string;

  @ApiProperty({ type: String, nullable: true, example: 'Fugas, tuberías, grifería y destapes' })
  description!: string | null;
}
