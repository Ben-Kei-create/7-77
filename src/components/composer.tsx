"use client";

import { useRef, useState } from "react";
import { AppIcon, type AppIconName } from "@/components/app-icon";
import { AvatarDot } from "@/components/avatar-dot";
import { buildMathPreview, ValidationBadge } from "@/components/validation-badge";
import { padNumericValue } from "@/services/time-format";
import {
  NUMBER_WORLD_MAX_LENGTH,
  sanitizeNumberLanguageCharacters,
  validateNumberLanguageInput,
} from "@/validators/number-language";

interface ComposerProps {
  submitIcon: AppIconName;
  onSubmit: (content: string) => Promise<void>;
  disabled?: boolean;
  avatarSeed: string;
  targetHandle?: string | null;
  onClearTarget?: (() => void) | undefined;
}

export function Composer({
  submitIcon,
  onSubmit,
  disabled = false,
  avatarSeed,
  targetHandle,
  onClearTarget,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [content, setContent] = useState("");
  const [serviceRejected, setServiceRejected] = useState(false);
  const validation = validateNumberLanguageInput(content, {
    required: true,
    maxLength: NUMBER_WORLD_MAX_LENGTH,
  });
  const mathPreview = buildMathPreview(validation);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validation.valid || disabled) {
      return;
    }

    try {
      await onSubmit(validation.normalized);
      setContent("");
      setServiceRejected(false);
    } catch {
      setServiceRejected(true);
    }
  }

  function updateContent(nextContent: string) {
    setContent(nextContent);
    setServiceRejected(false);
  }

  function replaceSelection(rawInsertion: string) {
    const textarea = textareaRef.current;

    if (!textarea) {
      updateContent(
        sanitizeNumberLanguageCharacters(rawInsertion, {
          maxLength: NUMBER_WORLD_MAX_LENGTH,
        }),
      );
      return;
    }

    const selectionStart = textarea.selectionStart ?? content.length;
    const selectionEnd = textarea.selectionEnd ?? content.length;
    const availableLength =
      NUMBER_WORLD_MAX_LENGTH - (content.length - (selectionEnd - selectionStart));
    const sanitizedInsertion = sanitizeNumberLanguageCharacters(rawInsertion, {
      maxLength: Math.max(0, availableLength),
    });

    if (sanitizedInsertion.length === 0) {
      return;
    }

    const nextContent = `${content.slice(
      0,
      selectionStart,
    )}${sanitizedInsertion}${content.slice(selectionEnd)}`;
    const nextCursorPosition = selectionStart + sanitizedInsertion.length;

    updateContent(nextContent);

    requestAnimationFrame(() => {
      const currentTextarea = textareaRef.current;

      if (!currentTextarea) {
        return;
      }

      currentTextarea.selectionStart = nextCursorPosition;
      currentTextarea.selectionEnd = nextCursorPosition;
    });
  }

  function handleBeforeInput(event: React.FormEvent<HTMLTextAreaElement>) {
    const nativeEvent = event.nativeEvent as InputEvent;
    const rawInsertion = nativeEvent.data;

    if (typeof rawInsertion !== "string" || rawInsertion.length === 0) {
      return;
    }

    const textarea = textareaRef.current;
    const selectionStart = textarea?.selectionStart ?? content.length;
    const selectionEnd = textarea?.selectionEnd ?? content.length;
    const availableLength =
      NUMBER_WORLD_MAX_LENGTH - (content.length - (selectionEnd - selectionStart));
    const sanitizedInsertion = sanitizeNumberLanguageCharacters(rawInsertion, {
      maxLength: Math.max(0, availableLength),
    });

    if (sanitizedInsertion === rawInsertion) {
      return;
    }

    event.preventDefault();
    replaceSelection(rawInsertion);
  }

  function handlePaste(event: React.ClipboardEvent<HTMLTextAreaElement>) {
    event.preventDefault();
    replaceSelection(event.clipboardData.getData("text"));
  }

  return (
    <form className="composer-panel panel numeric-ui" onSubmit={handleSubmit}>
      <div className="composer-shell">
        <AvatarDot seed={avatarSeed} />

        <div className="composer-column">
          {targetHandle ? (
            <div className="composer-target-row">
              <span className="mini-code">{targetHandle}</span>
              {onClearTarget ? (
                <button
                  type="button"
                  className="symbol-button"
                  onClick={onClearTarget}
                  aria-label="Reset reply target"
                >
                  <AppIcon name="close" />
                </button>
              ) : null}
            </div>
          ) : null}

          <textarea
            ref={textareaRef}
            className="composer-input numeric-ui"
            aria-label="Compose a number-world post"
            placeholder="7:77"
            inputMode="numeric"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            rows={3}
            value={content}
            onBeforeInput={handleBeforeInput}
            onPaste={handlePaste}
            onChange={(event) => {
              updateContent(
                sanitizeNumberLanguageCharacters(event.target.value, {
                  maxLength: NUMBER_WORLD_MAX_LENGTH,
                }),
              );
            }}
          />

          <div className="composer-meta">
            <ValidationBadge validation={validation} />

            {mathPreview ? <span className="mini-code">{mathPreview}</span> : null}

            {serviceRejected ? <span className="mini-code">0/0</span> : null}

            <span className="mini-code">
              {padNumericValue(content.length)}/{NUMBER_WORLD_MAX_LENGTH}
            </span>

            <button
              type="submit"
              className="symbol-button"
              disabled={!validation.valid || disabled}
              aria-label="Submit number-world post"
            >
              <AppIcon name={submitIcon} />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
