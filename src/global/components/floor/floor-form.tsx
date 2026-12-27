"use client";

import type { ReactNode } from "react";
import { Callout, FieldGrid, FormActions } from "@/global/components/layout";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { MoneyInput, PercentInput } from "@/global/components/inputs";
import { useActionForm } from "@/global/hooks/use-action-form";
import type { ActionResult } from "@/global/lib/action-result";
import { BUSINESS_CATEGORIES, PERSONAL_CATEGORIES } from "@/global/lib/expense-categories";
import { previewFloor, type OneTimeCosts } from "@/global/lib/floor-form";
import { floorSchema, type FloorFormValues } from "@/global/lib/schemas/floor";
import { QuickExpenseFields } from "./quick-expense-fields";
import { FloorSummary } from "./floor-summary";
import { ScopedExpenseFields } from "./scoped-expense-fields";
import { useCostScope } from "./use-cost-scope";

type FloorFormProps = {
  initialValues: FloorFormValues;
  /** saveFloor in onboarding, updateFloor on the Life vest page. */
  action: (values: FloorFormValues) => Promise<ActionResult>;
  submitLabel: string;
  back?: ReactNode;
  secondary?: ReactNode;
  onSuccess?: () => void;
  /** Rendered above the fields, e.g. the step's PageHeader. */
  header?: ReactNode;
  /**
   * Onboarding: one rough total per section with an optional breakdown,
   * instead of all fifteen categories. Life vest keeps the full form,
   * Personal and Business one at a time.
   */
  quick?: boolean;
  /** Life vest: this month's purchases, shown as their own line in the floor summary. */
  oneTime?: OneTimeCosts;
};

/**
 * Monthly expenses, tax set-aside and revenue estimate, with the floor
 * recalculated live beside them. Controlled mode, because the summary has
 * to re-render on every keystroke.
 */
export function FloorForm({ initialValues, action, submitLabel, back, secondary, onSuccess, header, quick = false, oneTime }: FloorFormProps) {
  const { scope, setScope, showErrors } = useCostScope();
  const { form, onSubmit, pending, formError } = useActionForm<FloorFormValues>({
    schema: floorSchema,
    action,
    // The full form always has a custom list, so Add a cost has somewhere to
    // go. Quick mode leaves it as given: no list means "don't touch them".
    initialValues: quick ? initialValues : { ...initialValues, custom: initialValues.custom ?? [] },
    mode: "controlled",
    onSuccess,
    onInvalid: showErrors,
  });
  const values = form.getValues();
  const breakdown = previewFloor(values);
  // The gap between the two floors, so a personal purchase's share of tax is in it.
  const oneTimeCents = previewFloor(values, oneTime).floorCents - breakdown.floorCents;
  const taxPercent = values.tax_rate === "" ? 25 : Number(values.tax_rate);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <GlassPanel padding={quick ? "lg" : "md"}>
        {header}
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
          {quick ? (
            <>
              <QuickExpenseFields
                title="Personal"
                scope="personal"
                question="Roughly what does a month cost you personally?"
                hint="Rent, food, bills, debt, savings: everything, as one number."
                categories={PERSONAL_CATEGORIES}
                totalCents={breakdown.personalCents}
                form={form}
              />
              <QuickExpenseFields
                title="Business"
                scope="business"
                question="Roughly what does it cost to run the business?"
                hint="Software, help, marketing, workspace: everything, as one number."
                categories={BUSINESS_CATEGORIES}
                totalCents={breakdown.businessCents}
                form={form}
              />
            </>
          ) : (
            <ScopedExpenseFields scope={scope} onScopeChange={setScope} breakdown={breakdown} form={form} />
          )}
          <FieldGrid cols={2}>
            <PercentInput
              label="Set aside for taxes"
              description="Leave blank to use 25%"
              key={form.key("tax_rate")}
              {...form.getInputProps("tax_rate")}
            />
            <MoneyInput
              label="What you bring in now (optional)"
              description="Monthly. Used until you add clients"
              key={form.key("estimated_revenue")}
              {...form.getInputProps("estimated_revenue")}
            />
          </FieldGrid>
          {formError && <Callout tone="bad" role="alert" title={formError} />}
          <FormActions submitLabel={submitLabel} pending={pending} back={back} secondary={secondary} />
        </form>
      </GlassPanel>
      {/* Sticky on wide screens: the total stays in view while you scroll the costs. */}
      <div className="lg:sticky lg:top-4">
        <FloorSummary breakdown={breakdown} oneTimeCents={oneTimeCents} taxPercent={Number.isFinite(taxPercent) ? taxPercent : 25} />
      </div>
    </div>
  );
}
