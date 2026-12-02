---
title: TextInput
date: Last Modified
permalink: /docs/text-input/index.html
eleventyNavigation:
  key: TextInput
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Accessible single- and multi-line text input via a keyboard.
:::

Supports features such as auto-complete, auto-focus, placeholder text, and event callbacks. Note: some props are exclusive to or excluded from `multiline`.

```jsx
import { TextInput } from 'react-native';

<TextInput {...props} />;
```

---

## API

### Props

{% call macro.prop('...AccessibilityProps') %}
The [accessibility props]({{ '/docs/accessibility' | url }}).
{% endcall %}

{% call macro.prop('...PointerProps') %}
The [PointerEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('...FocusProps') %}
The [FocusEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('...KeyboardProps') %}
The [KeyboardEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('...ResponderProps') %}
The [GestureResponderEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('autoCapitalize?', '"characters" | "none" | "sentences" | "words" = "sentences"') %}
Equivalent to [HTMLElement.autocapitalize](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autocapitalize).
{% endcall %}

{% call macro.prop('autoComplete?', 'string') %}
Equivalent to [HTMLElement.autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete). The React Native values `"birthdate-day"`, `"birthdate-full"`, `"birthdate-month"` and `"birthdate-year"` are mapped to the HTML values `"bday-day"`, `"bday"`, `"bday-month"` and `"bday-year"`.
{% endcall %}

{% call macro.prop('autoCorrect?', 'boolean = true') %}
Whether auto-correct behavior is on or off. Sets the `autocorrect` attribute to `"on"` or `"off"`. Safari only. Also the default value of `spellCheck`.
{% endcall %}

{% call macro.prop('autoFocus?', 'boolean = false') %}
If `true`, focuses the input on mount. Only the first form element in a document with auto-focus is focused.
{% endcall %}

{% call macro.prop('caretHidden?', 'boolean = false') %}
If `true`, the caret is hidden.
{% endcall %}

{% call macro.prop('clearTextOnFocus?', 'boolean = false') %}
If `true`, clears the text field automatically when focused.
{% endcall %}

{% call macro.prop('dataSet?', 'Record<string, unknown>') %}
Equivalent to [HTMLElement.dataset](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset).
{% endcall %}

{% call macro.prop('defaultValue?', 'string') %}
The initial value of the input. Useful for simple use-cases where you don't want to deal with listening to events and updating the value prop to keep the controlled state in sync.
{% endcall %}

{% call macro.prop('dir?', '"auto" | "ltr" | "rtl" = "auto"') %}
Equivalent to [HTMLElement.dir](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dir).
{% endcall %}

{% call macro.prop('disabled?', 'boolean = false') %}
Equivalent to [HTMLElement.disabled](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/disabled)
{% endcall %}

{% call macro.prop('editable?', 'boolean = true') %}
If `false`, the text is read-only. Same as `readOnly={true}`.
{% endcall %}

{% call macro.prop('enterKeyHint?', '"done" | "enter" | "go" | "next" | "previous" | "search" | "send"') %}
Specifies what action label (or icon) to present for the enter key on virtual keyboards. Equivalent to [HTMLElement.enterkeyhint](https://html.spec.whatwg.org/multipage/interaction.html#input-modalities:-the-enterkeyhint-attribute)
{% endcall %}

{% call macro.prop('id?', 'string') %}
Equivalent to [HTMLElement.id](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/id).
{% endcall %}

{% call macro.prop('inputMode?', '"decimal" | "email" | "none" | "numeric" | "search" | "tel" | "text" | "url"') %}
Hints at the type of data that might be entered by the user while editing the element or its contents. Equivalent to [HTMLElement.inputMode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode). Safari iOS requires an ancestral `<form action>` element to display the search keyboard. For single-line inputs, `"email"`, `"search"`, `"tel"` and `"url"` also set the `type` attribute.
{% endcall %}

{% call macro.prop('keyboardType?', '"default" | "decimal-pad" | "email-address" | "number-pad" | "numbers-and-punctuation" | "numeric" | "phone-pad" | "search" | "url" | "web-search"') %}
The React Native equivalent of `inputMode`. Mapped to the `type` or `inputMode` attribute. `inputMode` takes precedence.
{% endcall %}

{% call macro.prop('lang?', 'string') %}
Equivalent to [HTMLElement.lang](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/lang). This prop is used to infer writing direction if no `dir` is set.
{% endcall %}

{% call macro.prop('maxLength?', 'number') %}
Equivalent to [HTMLElement.maxlength](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/maxlength).
{% endcall %}

{% call macro.prop('multiline?', 'boolean = false') %}
If `true`, the text input can be multiple lines.
{% endcall %}

{% call macro.prop('numberOfLines?', 'number') %}
The React Native equivalent of `rows`. `rows` takes precedence.
{% endcall %}

{% call macro.prop('onChange?', '(event: TextInputChangeEvent) => void') %}
Equivalent to the React DOM `ChangeEvent`.
{% endcall %}

{% call macro.prop('onChangeText?', '(text: string) => void') %}
Called when the text content of the input changes.
{% endcall %}

{% call macro.prop('onContentSizeChange?', '(event: TextInputContentSizeChangeEvent) => void') %}
Called when the content size of a multiline text input changes.
{% endcall %}

{% call macro.prop('onKeyPress?', '(event: TextInputKeyPressEvent) => void') %}
Equivalent to the [onKeyDown prop]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('onLayout?', '(event: LayoutChangeEvent) => void') %}
This is invoked when a component is mounted and when its layout changes. `x` and `y` are the offsets from the parent node.
{% endcall %}

{% call macro.prop('onScroll?', '(event: UIEvent) => void') %}
Called during scrolling.
{% endcall %}

{% call macro.prop('onSelectionChange?', '(event: TextInputSelectionChangeEvent) => void') %}
Callback that is called when the text input's selection changes.
{% endcall %}

{% call macro.prop('onSubmitEditing?', '(event: TextInputSubmitEditingEvent) => void') %}
Callback that is called when the keyboard's submit button is pressed. When `multiline={true}`, this is not called if `submitBehavior` is `'newline'` (the default).
{% endcall %}

{% call macro.prop('placeholder?', 'string') %}
Text that appears in the form control when it has no value set.
{% endcall %}

{% call macro.prop('placeholderTextColor?', 'ColorValue') %}
Equivalent to defining `::placeholder { color }` via a CSS property.
{% endcall %}

{% call macro.prop('readOnly?', 'boolean = false') %}
Equivalent to [HTMLElement.readonly](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly)
{% endcall %}

{% call macro.prop('returnKeyType?', '"done" | "enter" | "go" | "next" | "previous" | "search" | "send"') %}
The React Native equivalent of `enterKeyHint`. `enterKeyHint` takes precedence.
{% endcall %}

{% call macro.prop('rows?', 'number = 1') %}
Sets the number of lines for a multiline input. (Requires `multiline` to be `true`.)
{% endcall %}

{% call macro.prop('secureTextEntry?', 'boolean = false') %}
Set to `true` for passwords and other sensitive data. Equivalent to HTMLInputElement ["password" `type`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/password). (Not available when `multiline` is `true`.)
{% endcall %}

{% call macro.prop('selection?', '{ start: number; end?: number }') %}
The start and end of the text selection. The selection is set again each time this prop changes.
{% endcall %}

{% call macro.prop('selectTextOnFocus?', 'boolean = false') %}
If `true`, all text will automatically be selected on focus.
{% endcall %}

{% call macro.prop('spellCheck?', 'boolean') %}
Equivalent to [HTMLElement.spellcheck](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/spellcheck). Defaults to the value of `autoCorrect`.
{% endcall %}

{% call macro.prop('showSoftInputOnFocus?', 'boolean = true') %}
If `false`, will set [HTMLElement.virtualkeyboardpolicy](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/virtualkeyboardpolicy) to `manual`.
{% endcall %}

{% call macro.prop('style?', 'StyleProp<TextStyle>') %}
Set the styles of the view. `TextInput` supports typographic styles in addition to those of `View`.
{% endcall %}

{% call macro.prop('submitBehavior?', '"submit" | "blurAndSubmit" | "newline"') %}
What happens when the return key is pressed. `'submit'` calls `onSubmitEditing`. `'blurAndSubmit'` calls `onSubmitEditing` and blurs the field. `'newline'` inserts a newline and is only valid for multiline fields (single-line fields use `'blurAndSubmit'` instead). The default value is `'blurAndSubmit'` for single-line fields and `'newline'` for multiline fields.
{% endcall %}

{% call macro.prop('testID?', 'string') %}
Set the test selector label (via `data-testid`).
{% endcall %}

{% call macro.prop('textAlign?', '"left" | "center" | "right" | "start" | "end"') %}
The alignment of the text. Equivalent to the `textAlign` style.
{% endcall %}

{% call macro.prop('title?', 'string') %}
Set the advisory information for the element (via `title`). Browsers usually show it as a tooltip on hover.
{% endcall %}

{% call macro.prop('value?', 'string') %}
The value of the input when using it as a controlled component.
{% endcall %}

### Instance methods

{% call macro.prop('blur', '() => void') %}
Blur the underlying DOM input.
{% endcall %}

{% call macro.prop('clear', '() => void') %}
Clear the text from the underlying DOM input.
{% endcall %}

{% call macro.prop('focus', '() => void') %}
Focus the underlying DOM input.
{% endcall %}

{% call macro.prop('isFocused', '() => boolean') %}
Returns `true` if the input is currently focused; `false` otherwise.
{% endcall %}

---

## Examples

{{ macro.example('text-input') }}
