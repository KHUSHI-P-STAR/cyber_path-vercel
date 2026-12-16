"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import type { OptionId } from "@/app/types/quiz";
import { QUIZ_QUESTIONS } from "@/data/quiz";
import { useUserState } from "@/hooks/useUserState";
import { CODING_LEVEL_LABEL } from "@/lib/content/labels";
import { getRole } from "@/lib/content/selectors";
import { explainMatch, NEUTRAL_RESULT_MESSAGE, recommendRoles } from "@/lib/recommend";
import { answersFromSelections, toggleOption, type Selections } from "@/lib/recommend/answers";
import { ROUTES, roadmapPath } from "@/lib/routes";
import {buttonClasses } from "@/components/ui/buttonStyles";
import { ProgressBar } from "@/components/ui/ProgressBar";

const TOTAL = QUIZ_QUESTIONS.length;
const cardClasses = "flex flex-col rounded-xl border border-line bg-surface p-5";

interface OptionView {
  id: string;
  label: string;
  description?: string;
  isUnsure?: boolean;
}

/** One question at a time, then up to three suggested paths with the reasons for each. */
export function DiscoveryFlow() {
  const { dispatch } = useUserState();
  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState<Selections>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);

  // Move focus to the new heading when the step changes, but never on first load.
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    headingRef.current?.focus();
  }, [step]);

  function advance(next: Selections): void {
    // Answers are saved when the last question is done, so a half-finished quiz changes nothing.
    if (step === TOTAL - 1) {
      dispatch({ type: "set-quiz-answers", answers: answersFromSelections(next) });
    }
    setStep(step + 1);
  }

  if (step >= TOTAL) {
    return (
      <Results
        selections={selections}
        headingRef={headingRef}
        onRetake={() => {
          setSelections({});
          setStep(0);
        }}
      />
    );
  }

  const question = QUIZ_QUESTIONS[step];
  const options = question.options as readonly OptionView[];
  const selected: OptionId[] = selections[question.id] ?? [];
  const multiple = "selection" in question && question.selection === "multiple";
  const max = "maxSelections" in question ? question.maxSelections : 1;
  const unsureId = options.find((option) => option.isUnsure)?.id;
  const helpId = `${question.id}-help`;

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    advance(selections);
  }

  function skip(): void {
    const cleared: Selections = { ...selections, [question.id]: [] };
    setSelections(cleared);
    advance(cleared);
  }

  return (
    <section aria-label="Career path quiz">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-sm font-semibold uppercase tracking-wide text-muted focus:outline-none"
      >
        Question {step + 1} of {TOTAL}
      </h2>
      <div className="mt-2">
        <ProgressBar value={(step / TOTAL) * 100} label="Quiz progress" />
      </div>

      <form onSubmit={onSubmit} className="mt-6">
        <fieldset aria-describedby={question.helpText ? helpId : undefined}>
          <legend className="text-xl font-semibold">{question.prompt}</legend>
          {question.helpText ? (
            <p id={helpId} className="mt-1 text-muted">
              {question.helpText}
            </p>
          ) : null}

          <ul className="mt-4 space-y-3">
            {options.map((option) => {
              const checked = selected.includes(option.id);
              const countedSelected = selected.filter((id) => id !== unsureId).length;
              const atLimit = multiple && !checked && option.id !== unsureId && countedSelected >= max;
              const inputId = `${question.id}-${option.id}`;

              return (
                <li key={option.id}>
                  <label
                    htmlFor={inputId}
                    className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-line-strong bg-surface p-3 hover:bg-canvas has-[:checked]:border-accent has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
                  >
                    <input
                      id={inputId}
                      type={multiple ? "checkbox" : "radio"}
                      name={question.id}
                      value={option.id}
                      checked={checked}
                      disabled={atLimit}
                      onChange={() =>
                        setSelections({
                          ...selections,
                          [question.id]: toggleOption(selected, option.id, {
                            multiple,
                            max,
                            exclusiveId: unsureId,
                          }),
                        })
                      }
                      className="mt-1 size-5 shrink-0 accent-accent"
                    />
                    <span>
                      <span className="font-semibold">{option.label}</span>
                      {option.description ? (
                        <span className="mt-0.5 block text-sm text-muted">{option.description}</span>
                      ) : null}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <div className="mt-6 flex flex-wrap gap-3">
          {step > 0 ? (
            <button type="button" onClick={() => setStep(step - 1)} className={buttonClasses("secondary")}>
              Back
            </button>
          ) : null}
          <button type="button" onClick={skip} className={buttonClasses("ghost")}>
            Skip this question
          </button>
          <button
            type="submit"
            disabled={selected.length === 0}
            className={`${buttonClasses("primary")} disabled:opacity-60`}
          >
            {step === TOTAL - 1 ? "See my results" : "Next"}
          </button>
        </div>
      </form>
    </section>
  );
}

interface ResultsProps {
  selections: Selections;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRetake: () => void;
}

function Results({ selections, headingRef, onRetake }: ResultsProps) {
  const { dispatch } = useUserState();
  const result = recommendRoles(answersFromSelections(selections));

  return (
    <section aria-label="Your quiz results">
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold focus:outline-none">
        {result.kind === "ranked" ? "Paths that may suit you" : "Three different paths to explore"}
      </h2>

      {result.kind === "neutral" ? (
        <p className="mt-2 max-w-2xl text-muted">{NEUTRAL_RESULT_MESSAGE}</p>
      ) : (
        <p className="mt-2 max-w-2xl text-muted">
          These are suggestions based only on your answers, with the reasons shown. Pick the one that
          sounds most interesting, or look at all of them.
        </p>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {result.kind === "ranked"
          ? result.topMatches.map((match) => {
              const role = getRole(match.roleId);
              if (!role) return null;
              const explanation = explainMatch(match);

              return (
                <li key={role.id} className={cardClasses}>
                  <h3 className="text-lg font-semibold">{role.title}</h3>
                  <p className="mt-2 text-muted">{role.summary}</p>
                  <p className="mt-3 text-sm">
                    <span className="font-semibold">Coding: </span>
                    {CODING_LEVEL_LABEL[role.codingLevel]}
                  </p>
                  <h4 className="mt-3 text-sm font-semibold">Why this fits</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
                    {explanation.reasons.map((reason) => (
                      <li key={`${reason.questionId}-${reason.optionId}`}>{reason.text}</li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-col gap-2 pt-4">
                    <Link
                      href={roadmapPath(role.id)}
                      onClick={() => dispatch({ type: "select-role", role: role.id })}
                      className={buttonClasses("primary")}
                    >
                      Choose {role.title}
                    </Link>
                    <Link href={roadmapPath(role.id)} className={buttonClasses("secondary")}>
                      Preview the {role.title} roadmap
                    </Link>
                  </div>
                </li>
              );
            })
          : result.exampleRoleIds.map((roleId) => {
              const role = getRole(roleId);
              if (!role) return null;

              return (
                <li key={role.id} className={cardClasses}>
                  <h3 className="text-lg font-semibold">{role.title}</h3>
                  <p className="mt-2 text-muted">{role.summary}</p>
                  <p className="mt-3 text-sm">
                    <span className="font-semibold">Coding: </span>
                    {CODING_LEVEL_LABEL[role.codingLevel]}
                  </p>
                  <Link href={roadmapPath(role.id)} className={`${buttonClasses("secondary")} mt-auto`}>
                    Preview the {role.title} roadmap
                  </Link>
                </li>
              );
            })}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={ROUTES.explore} className={buttonClasses("secondary")}>
          Browse every career
        </Link>
        <button type="button" onClick={onRetake} className={buttonClasses("ghost")}>
          Retake the quiz
        </button>
      </div>
    </section>
  );
}