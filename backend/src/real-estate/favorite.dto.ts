import { IsString, Matches } from 'class-validator';

export class FavoriteVisitorDto {
  @IsString() @Matches(/^[a-f0-9]{64}$/i) visitorKey!: string;
}
