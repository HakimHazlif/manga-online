'use client';

import { useAppDispatch, useAppSelector } from '@/hooks/globalState.hook';
import { authStatus } from '@/store/slices/user.slice';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { AuthApiService } from '../services/auth.api.service';
import { shouldBeOneFor } from '@/lib/error/paramsMsg';
import { goToConfirmationStateRoute } from '@/config/route';
import { EmailConfirmationTypes } from '../enums/emailConfirmationTypes';

export function useConfirmEmail() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const status = useAppSelector(authStatus);
  const params = useParams();
  const { token, process } = params;
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const currentEmail = searchParams.get('currentEmail');

  if (Array.isArray(token)) throw Error(shouldBeOneFor('token'));
  if (Array.isArray(process)) throw Error(shouldBeOneFor('process'));

  if (
    process !== EmailConfirmationTypes.SIGNUP &&
    process !== EmailConfirmationTypes.UPDATE_EMAIL
  )
    throw Error(
      `يجب أن تكون المعلمة process واحد من هذه القيم ${Object.values(EmailConfirmationTypes).join(', ')}`,
    );

  useEffect(() => {
    if (token && status === 'idle' && process) {
      dispatch(AuthApiService.confirmEmail({ token, process }));
    } else if (status === 'succeeded') {
      router.replace(goToConfirmationStateRoute(process, 'succeeded'));
    } else if (status === 'failed') {
      router.replace(
        `${goToConfirmationStateRoute(process, 'failed')}?email=${email}${currentEmail && process === EmailConfirmationTypes.UPDATE_EMAIL ? `&currentEmail=${currentEmail}` : ''}`,
      );
    }
  }, [token, dispatch, status, router, process, currentEmail, email]);
}
