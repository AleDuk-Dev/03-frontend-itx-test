import { useRouteError } from 'react-router';
import { ButtonLink } from '../components/Button/ButtonLink';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';

/** Last-resort boundary for render errors inside a route. */
export function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);

  return (
    <StatusMessage
      tone="error"
      title="Something went wrong"
      action={<ButtonLink to="/">Back to all phones</ButtonLink>}
    >
      This page failed to load. Going back to the list usually helps.
    </StatusMessage>
  );
}
