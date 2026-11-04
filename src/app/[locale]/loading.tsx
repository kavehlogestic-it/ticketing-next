import { KavehLoader } from "@darkalpha/nova-ui";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <KavehLoader variant="wave" size={64} label="در حال بارگذاری اطلاعات" />
        <p className="animate-nv-pulse text-foreground-muted text-sm font-medium">
          در حال بارگذاری اطلاعات...
        </p>
      </div>
    </div>
  );
}
