import { SetMetadata } from '@nestjs/common';

export const REQUIRE_CAPABILITY = 'require_capability';
export const RequireCapability = (code: string) => SetMetadata(REQUIRE_CAPABILITY, code);
