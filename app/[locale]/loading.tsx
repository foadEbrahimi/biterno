import { LoadingState } from '@/components/ui/state-views';

export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
      <LoadingState rows={5} />
    </div>
  );
}
