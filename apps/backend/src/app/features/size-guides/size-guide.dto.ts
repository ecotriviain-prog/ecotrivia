import { ArrayMaxSize, IsArray, IsString, MaxLength, ValidateIf } from 'class-validator';
import { SIZE_GUIDE_LIMITS as L, SizeGuideInput } from '@ecotrivia/shared-utility';

// Shapes only; the rest is sizeGuideProblems() in shared-utility, after cleanSizeGuide().
export class SizeGuideDto implements SizeGuideInput {
  @IsString() @MaxLength(L.nameMax + 20) name: string;

  @IsArray() @ArrayMaxSize(L.columnsMax) @IsString({ each: true }) @MaxLength(L.columnMax + 20, { each: true })
  columns: string[];

  /** string[][]; each row's cells are checked in the service. */
  @IsArray() @ArrayMaxSize(L.rowsMax + 5) @IsArray({ each: true })
  rows: string[][];

  @ValidateIf((_, v) => v !== null) @IsString() @MaxLength(L.noteMax + 50)
  note: string | null;
}
