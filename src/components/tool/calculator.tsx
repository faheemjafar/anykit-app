"use client";

import { useMemo, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { UNITS, convertValues, defaultsFor, isVisible, makeFormatter, readInputs, type CalcDefinition, type UnitSystem, type Values } from "@/lib/calculator";
import { CopyButton } from "./action-buttons";
import { Field, Segmented, Stat, StatGrid } from "./fields";
import { ListRow } from "./rows";
import { ToolAlert } from "./status";
import { OptionsLayout, ToolPanel } from "./tool-panel";

const unitStore = createLocalStore<UnitSystem>("calculator-units", "imperial", (raw) => (raw === "metric" ? "metric" : "imperial"));

interface CalculatorProps {
  definition: CalcDefinition;
  /** Draws a figure from the solved numbers (base units). */
  diagram?: (data: Record<string, number>) => ReactNode;
}

/**
 * Shared workspace for calculators: typed fields with unit switching and
 * validation on the left, results, formula steps and an optional diagram on the right.
 * Fields are defined (in imperial units) in `definition`; see src/lib/calculator.ts.
 */
export function Calculator({ definition, diagram }: CalculatorProps) {
  const { fields, compute } = definition;
  const [system, setSystem] = useLocalStore(unitStore);
  const [typed, setTyped] = useState<{ system: UnitSystem; values: Values }>(() => ({ system: "imperial", values: defaultsFor(fields, "imperial") }));
  const values = typed.system === system ? typed.values : convertValues(fields, typed.values, typed.system, system);

  const { inputs, errors } = useMemo(() => readInputs(fields, values, system), [fields, values, system]);
  const failed = Object.keys(errors).length > 0;
  const output = useMemo(() => (failed ? undefined : compute(inputs, makeFormatter(system))), [failed, compute, inputs, system]);

  const edit = (id: string, value: string) => setTyped({ system, values: { ...values, [id]: value } });
  const pickSystem = (next: UnitSystem) => {
    setTyped({ system: next, values: convertValues(fields, values, system, next) });
    setSystem(next);
  };
  const primary = output?.results.filter((r) => r.primary) ?? [];
  const secondary = output?.results.filter((r) => !r.primary) ?? [];

  const options = (
    <ToolPanel
      title="Inputs"
      actions={
        <Button variant="ghost" size="sm" onClick={() => setTyped({ system, values: defaultsFor(fields, system) })}>
          <RotateCcw /> Reset
        </Button>
      }
      bodyClassName="p-3 space-y-3"
    >
      <Segmented size="sm" value={system} onChange={pickSystem} options={[{ value: "imperial", label: "Imperial (ft, in)" }, { value: "metric", label: "Metric (m, mm)" }]} />
      {fields.filter((f) => isVisible(f, values)).map((f) => {
        const id = `calc-${f.id}`;
        const error = errors[f.id];
        const unit = f.kind === "number" ? UNITS[f.quantity][system].symbol : "";
        return (
          <Field key={f.id} label={f.label} htmlFor={id} hint={f.hint}>
            {f.kind === "select" ? (
              <NativeSelect id={id} value={values[f.id]} onChange={(e) => edit(f.id, e.target.value)} className="w-full">
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </NativeSelect>
            ) : (
              <div className="relative">
                <Input
                  id={id}
                  value={values[f.id]}
                  onChange={(e) => edit(f.id, e.target.value)}
                  inputMode="decimal"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-error` : undefined}
                  className={unit ? "pr-9 font-mono" : "font-mono"}
                />
                {unit && <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-muted-foreground">{unit}</span>}
              </div>
            )}
            {error && <p id={`${id}-error`} role="alert" className="mt-1 text-[11px] text-destructive">{error}</p>}
          </Field>
        );
      })}
    </ToolPanel>
  );

  return (
    <OptionsLayout options={options}>
      {!output ? (
        <ToolAlert tone="warning" title="Check the highlighted fields">Fix the inputs on the left to see the results.</ToolAlert>
      ) : (
        <>
          <ToolPanel title="Results" actions={<CopyButton getText={() => output.results.map((r) => `${r.label}: ${r.text}`).join("\n")} label="Copy results" />} bodyClassName="p-3 space-y-2">
            {primary.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {primary.map((r) => <Stat key={r.label} label={r.label} value={r.text} hint={r.hint} className="[&>p:nth-child(2)]:text-2xl" />)}
              </div>
            )}
            <StatGrid>{secondary.map((r) => <Stat key={r.label} label={r.label} value={r.text} hint={r.hint} />)}</StatGrid>
          </ToolPanel>
          {diagram && output.data && <ToolPanel title="Diagram" bodyClassName="p-3">{diagram(output.data)}</ToolPanel>}
          <ToolPanel title="How it's calculated">
            <ol className="divide-y divide-border">
              {output.steps.map((s) => (
                <ListRow key={s.label} size="auto" className="flex-col items-start gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="w-28 shrink-0 text-xs text-muted-foreground">{s.label}</span>
                  <code className="min-w-0 break-words font-mono text-[12.5px]">{s.formula}</code>
                </ListRow>
              ))}
            </ol>
          </ToolPanel>
        </>
      )}
    </OptionsLayout>
  );
}
