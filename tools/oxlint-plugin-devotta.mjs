const emDash = String.fromCodePoint(0x20_14);

const lineStartsFor = (text) => {
  const starts = [0];

  for (let index = 0; index < text.length; index += 1) {
    if (text.codePointAt(index) === 10) {
      starts.push(index + 1);
    }
  }

  return starts;
};

const locate = (starts, index) => {
  let low = 0;
  let high = starts.length - 1;

  while (low < high) {
    const middle = Math.floor((low + high + 1) / 2);

    if (starts[middle] <= index) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }

  return { line: low + 1, column: index - starts[low] };
};

const noEmDashRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow em dash characters in source files.",
    },
    messages: {
      unexpected:
        "Em dash characters are not allowed. Use simpler punctuation or an ASCII hyphen instead.",
    },
  },
  create(context) {
    return {
      Program() {
        const { text } = context.sourceCode;
        const starts = lineStartsFor(text);
        let index = text.indexOf(emDash);

        while (index !== -1) {
          context.report({
            loc: {
              start: locate(starts, index),
              end: locate(starts, index + emDash.length),
            },
            messageId: "unexpected",
          });
          index = text.indexOf(emDash, index + emDash.length);
        }
      },
    };
  },
};

export default {
  meta: { name: "devotta" },
  rules: {
    "no-em-dash": noEmDashRule,
  },
};
