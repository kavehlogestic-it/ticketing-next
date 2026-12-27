"use client";

import { Alert, Button, FormField, KavehCard, Rating, Textarea } from "@darkalpha/nova-ui";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { rateTicketAction } from "@/features/tickets/actions/rate-ticket-action";

interface TicketRatingProps {
  ticketId: number;
  existingRating?: number | null;
  existingDescription?: string | null;
  readOnly?: boolean;
}

export function TicketRating({
  ticketId,
  existingRating = null,
  existingDescription = null,
  readOnly = false,
}: TicketRatingProps) {
  const t = useTranslations("tickets.rating");
  const [rating, setRating] = useState<number>(existingRating || 0);
  const [description, setDescription] = useState<string>(existingDescription || "");
  const [submittedRating, setSubmittedRating] = useState<number | null>(existingRating);
  const [submittedDescription, setSubmittedDescription] = useState<string | null>(
    existingDescription,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const isLowRating = rating > 0 && rating < 3;

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      setError("لطفاً یک امتیاز از ۱ تا ۵ ستاره انتخاب کنید.");
      return;
    }

    if (isLowRating && !description.trim()) {
      setError("برای امتیازهای کمتر از ۳ ستاره، نوشتن دلیل نارضایتی الزامی است.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await rateTicketAction(ticketId, rating, description);
      if (res.success) {
        setSubmittedRating(rating);
        setSubmittedDescription(description);
        setSuccess(true);
      } else {
        setError(res.error || "سرویس ثبت امتیاز در بک‌اند در دسترس نیست.");
      }
    } catch {
      setError("سرویس ثبت امتیاز در بک‌اند در دسترس نیست.");
    } finally {
      setLoading(false);
    }
  };

  // Already rated / just submitted
  if (submittedRating !== null && submittedRating > 0) {
    return (
      <KavehCard
        variant="band"
        className={success ? "animate-nv-bounce-in" : undefined}
        title={
          <span className="flex items-center gap-1.5 text-sm">
            <Star className="size-4" />
            {t("yourRating")}
          </span>
        }
        headerEnd={<span className="font-mono text-xs font-bold">{submittedRating} / 5</span>}
      >
        <div className="space-y-3 p-4">
          {success ? <Alert variant="success">{t("success")}</Alert> : null}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-foreground-muted text-xs">{t("thankYou")}</p>
            <Rating value={submittedRating} readOnly size="sm" label={t("yourRating")} />
          </div>

          {submittedDescription && submittedDescription.trim() ? (
            <div className="border-border bg-surface-sunken space-y-1 rounded-md border p-3 text-xs">
              <span className="text-2xs text-foreground-muted block font-semibold">
                توضیحات و بازخورد ثبت شده:
              </span>
              <p className="text-foreground-secondary leading-relaxed whitespace-pre-wrap">
                {submittedDescription}
              </p>
            </div>
          ) : null}
        </div>
      </KavehCard>
    );
  }

  if (readOnly) {
    return null;
  }

  return (
    <KavehCard
      variant="horizon"
      title={
        <span className="flex items-center gap-2 text-sm">
          <Star className="text-warning-text size-4" />
          {t("title")}
        </span>
      }
      description={<span className="text-xs">{t("desc")}</span>}
    >
      <div className="space-y-4 p-5 pt-3">
        <div className="flex items-center gap-3">
          <Rating
            value={rating}
            onValueChange={(value) => {
              setRating(value);
              setError(null);
            }}
            size="lg"
            label={t("title")}
            getOptionLabel={(value) => t("ratingOf", { rating: value })}
          />
          {rating > 0 ? (
            <span className="text-foreground font-mono text-xs font-bold">
              {t("ratingOf", { rating })}
            </span>
          ) : null}
        </div>

        {rating > 0 ? (
          <FormField
            id="rating-comment"
            className="animate-nv-fade-in"
            label={isLowRating ? t("lowRatingReason") : t("optionalComment")}
            required={isLowRating}
            optional={!isLowRating}
            disabled={loading}
          >
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder={isLowRating ? t("lowRatingPlaceholder") : t("optionalPlaceholder")}
              className="resize-none text-xs"
            />
          </FormField>
        ) : null}

        {error ? <Alert variant="danger">{error}</Alert> : null}

        <div className="flex justify-end">
          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={rating === 0}
            loading={loading}
            loadingText={t("submitting")}
          >
            {t("submitRating")}
          </Button>
        </div>
      </div>
    </KavehCard>
  );
}
