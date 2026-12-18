import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Button, StatusMessage } from '@/components';
import { useDropPrerender } from '@/hooks/useDropPrerender';
import { PATHS } from './paths';

/** Shown instead of React Router's default error screen when a page crashes. */
export function RouteError() {
  const error = useRouteError();
  useDropPrerender();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error';

  if (import.meta.env.DEV) console.error(error);

  return (
    <StatusMessage
      tone="error"
      title="Something went wrong"
      action={<Button onClick={() => window.location.assign(PATHS.home)}>Back to the home page</Button>}
    >
      {message}
    </StatusMessage>
  );
}
