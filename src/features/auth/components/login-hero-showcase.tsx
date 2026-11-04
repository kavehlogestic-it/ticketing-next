import {
  BrandStat,
  GradientText,
  HorizonDivider,
  KavehAppIcon,
  KavehServiceCard,
  StatusIndicator,
} from "@darkalpha/nova-ui";
import { MessageSquare, ShieldCheck, Zap } from "lucide-react";

const highlights = [
  {
    icon: <MessageSquare />,
    title: "پاسخ‌دهی متنی لحظه‌ای",
    desc: "گفتگوی مستقیم با کارشناسان فنی با قابلیت پیوست فایل و رهگیری سریع",
  },
  {
    icon: <ShieldCheck />,
    title: "امنیت و تفکیک سازمانی",
    desc: "دسترسی تفکیک‌شده بر اساس گروه‌های کاری سازمانی و احراز هویت امن JWT",
  },
  {
    icon: <Zap />,
    title: "مدیریت وضعیت و امتیازدهی",
    desc: "پایش لحظه‌ای چرخه عمر تیکت‌ها و ارزیابی کیفیت عملکرد پشتیبانی",
  },
];

const stats = [
  { value: "۲۴/۷", label: "پایداری و نظارت" },
  { value: "SSL", label: "رمزنگاری امن تبادل اطلاعات" },
  { value: "۳ سطح", label: "پشتیبانی چندسطحی سازمانی" },
];

export function LoginHeroShowcase() {
  return (
    <div className="space-y-6 text-start lg:col-span-7">
      <StatusIndicator
        status="online"
        pulse
        label="سامانه پشتیبانی آنلاین و متصل به سرور مرکزی"
        className="border-primary-border bg-primary-subtle text-primary-on-subtle rounded-full border px-3.5 py-1.5 text-xs font-medium"
      />

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <KavehAppIcon size={52} variant="navy" label="" />
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            سامانه مدیریت <GradientText>تیکت</GradientText> و پشتیبانی
          </h1>
        </div>
        <HorizonDivider drop length="8rem" />
        <p className="text-foreground-secondary sm:text-md max-w-xl text-sm leading-relaxed">
          درگاه یکپارچه ثبت درخواست‌ها، پیگیری مشکلات فنی و ارتباط مستقیم میان کاربران و تیم
          کارشناسان پشتیبانی
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-3">
        {highlights.map((item) => (
          <KavehServiceCard
            key={item.title}
            variant="light"
            icon={item.icon}
            title={<span className="text-sm">{item.title}</span>}
            description={<span className="text-xs leading-relaxed">{item.desc}</span>}
            className="nv-lift h-full"
          />
        ))}
      </div>

      <div className="border-border grid grid-cols-3 gap-4 border-t pt-5">
        {stats.map((stat) => (
          <BrandStat key={stat.label} value={stat.value} label={stat.label} variant="navy" />
        ))}
      </div>
    </div>
  );
}
