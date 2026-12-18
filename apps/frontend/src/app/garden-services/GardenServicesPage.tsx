import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, Heading, StatusMessage } from '@/components';
import { HomeSections } from '@/components/page-sections';
import { PATHS } from '@/router/paths';
import { Empty, Intro } from './GardenServicesPage.style';
import { COMING_SOON_ROBOTS, FIXED_PAGE_META } from '@ecotrivia/shared-utility';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * Garden services: everything below the heading is built in /admin/home-sections (services, how it
 * works, questions, the call-back form). Until the admin adds sections, it says so plainly.
 */
export function GardenServicesPage() {
  const navigate = useNavigate();
  const [count, setCount] = useState<number>();
  // Out of search results while it only says "Coming soon" (the server does the same).
  usePageMeta({ ...FIXED_PAGE_META['/garden-services'], ...(count === 0 && { robots: COMING_SOON_ROBOTS }) });
  return (
    <>
      <Container>
        <Intro>
          <Heading level={1} variant="displaySm">Garden services</Heading>
          <p>Help from gardeners for your balcony, terrace or garden.</p>
        </Intro>
        {count === 0 && (
          <Empty>
            <StatusMessage
              title="Coming soon"
              action={<Button variant="secondary" onClick={() => navigate(PATHS.shop)}>Shop plants</Button>}
            >
              We are not taking garden service bookings yet. Please check back soon.
            </StatusMessage>
          </Empty>
        )}
      </Container>
      <HomeSections page="SERVICES" onLoaded={setCount} />
    </>
  );
}
