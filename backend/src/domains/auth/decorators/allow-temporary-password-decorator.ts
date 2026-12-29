import { SetMetadata } from '@nestjs/common';

export const ALLOWS_TEMPORARY_PASSWORD = 'allowsTemporaryPassword';
/** Route accessible avant d'avoir changé son mot de passe provisoire. */
export const AllowTemporaryPassword = () =>
  SetMetadata(ALLOWS_TEMPORARY_PASSWORD, true);
