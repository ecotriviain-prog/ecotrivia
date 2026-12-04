import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsIn, IsObject, IsOptional, IsString, IsUUID, MaxLength, ValidateIf } from 'class-validator';
import {
  HOME_SECTION_KINDS,
  HOME_SECTION_LIMITS as L,
  HOME_SECTION_PAGES,
  HOME_SECTION_TONES,
  HomeSectionConfig,
  HomeSectionInput,
  HomeSectionItemInput,
  HomeSectionKind,
  HomeSectionPage,
  HomeSectionTone,
} from '@ecotrivia/shared-utility';

// Shapes only; the rest is homeSectionProblems() in shared-utility, after cleanHomeSection().
export class HomeSectionDto implements HomeSectionInput {
  @IsIn(HOME_SECTION_KINDS) kind: HomeSectionKind;

  @IsIn(HOME_SECTION_PAGES) page: HomeSectionPage;

  @ValidateIf((_, v) => v !== null) @IsString() @MaxLength(L.titleMax + 20) title: string | null;

  @ValidateIf((_, v) => v !== null) @IsString() @MaxLength(L.subtitleMax + 50) subtitle: string | null;

  @IsIn(HOME_SECTION_TONES) tone: HomeSectionTone;

  @IsBoolean() isActive: boolean;

  /** Checked key by key in the service. */
  @IsObject() config: HomeSectionConfig;

  /** Each item's fields are checked in the service. */
  @IsArray() @ArrayMaxSize(40) @IsObject({ each: true }) items: HomeSectionItemInput[];
}

export class HomeSectionActiveDto {
  @IsBoolean() isActive: boolean;
}

export class LiveSectionsQueryDto {
  @IsOptional() @IsIn(HOME_SECTION_PAGES) page?: HomeSectionPage;
}

export class ReorderHomeSectionsDto {
  @IsIn(HOME_SECTION_PAGES) page: HomeSectionPage;

  /** Every section id of that page, in the new order. */
  @IsArray() @ArrayUnique() @IsUUID('4', { each: true }) ids: string[];
}
