import { GIFT_NOTE_MAX } from '@ecotrivia/shared-utility';
import { TextArea } from '@/components';
import { Choice, Counter, MessageField } from './GiftNote.style';

interface Props {
  isGift: boolean;
  onGiftChange: (isGift: boolean) => void;
  message: string;
  onMessageChange: (message: string) => void;
}

/** "This order is a gift" and, when ticked, the message packed with it. */
export function GiftNote({ isGift, onGiftChange, message, onMessageChange }: Props) {
  const left = GIFT_NOTE_MAX - message.length;
  return (
    <>
      <Choice $checked={isGift}>
        <input type="checkbox" checked={isGift} onChange={(e) => onGiftChange(e.target.checked)} />
        <strong>This order is a gift</strong>
        <span>Add a message and we’ll pack it with your order.</span>
      </Choice>
      {isGift && (
        <MessageField>
          Gift message
          <TextArea
            value={message}
            onChange={(e) => onMessageChange(e.target.value.slice(0, GIFT_NOTE_MAX))}
            maxLength={GIFT_NOTE_MAX}
            rows={4}
            required
            placeholder="Happy birthday! Hope this one grows as fast as you do. Love, Asha"
            aria-describedby="gift-count"
          />
          <Counter id="gift-count" $low={left <= 20} aria-live="polite">
            {left} of {GIFT_NOTE_MAX} characters left
          </Counter>
        </MessageField>
      )}
    </>
  );
}
