import type { AccountSummary, User } from '@ecotrivia/shared-utility';
import { DECOR, Icon } from '@/components';
import { Avatar, Card, Side, Stat, Who } from './AccountHeader.style';

interface Props {
  user: Pick<User, 'name' | 'email'>;
  /** The shopper's Clerk profile photo, when they've set one. */
  photo?: string;
  summary?: AccountSummary;
}

/** Green card at the top of the account area: photo (or initial), name and email; member since and order count on the right. */
export function AccountHeader({ user, photo, summary }: Props) {
  return (
    <Card>
      <Avatar aria-hidden>{photo ? <img src={photo} alt="" width={84} height={84} /> : user.name.trim().charAt(0).toUpperCase() || '?'}</Avatar>
      <Who>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
      </Who>
      <Side>
        {summary ? (
          <>
            <Stat>
              <Icon name="sprout" size={24} />
              <div>
                <span>Member since</span>
                <strong>{new Date(summary.memberSince).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</strong>
              </div>
            </Stat>
            <Stat>
              <Icon name="package" size={24} />
              <div>
                <span>Total orders</span>
                <strong>{summary.orderCount} {summary.orderCount === 1 ? 'order' : 'orders'}</strong>
              </div>
            </Stat>
          </>
        ) : (
          <Stat>
            <div>
              <strong>My Account</strong>
              <span>Manage your orders, wishlist and details</span>
            </div>
          </Stat>
        )}
        <img src={DECOR.leaf} alt="" aria-hidden width={92} height={58} />
      </Side>
    </Card>
  );
}
