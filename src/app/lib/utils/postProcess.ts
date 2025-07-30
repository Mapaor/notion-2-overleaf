/**
 * Post-processes LaTeX code to merge consecutive lists (itemize/enumerate) into a single environment.
 * @param inputTex The LaTeX code to process
 * @returns The processed LaTeX code with merged lists
 */
export function postprocessTex(inputTex: string): string {
    return mergeConsecutiveLists(inputTex);
}


/**
 * Merges consecutive LaTeX list environments (itemize/enumerate) into a single environment.
 * Handles whitespace and preserves order. Works for both itemize and enumerate.
 * @param text The LaTeX code to process
 * @returns The processed LaTeX code with merged lists
 */

function mergeConsecutiveLists(text: string): string {
  // 1) recursively pull up any same‑type nested \begin…\end blocks
  function flattenEnv(envName: string, input: string): string {
    const pattern = String.raw`\\begin\{${envName}\}([\s\S]*?)\\end\{${envName}\}`;
    const envRegex = new RegExp(pattern, 'g');
    let result = '';
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = envRegex.exec(input)) !== null) {
      result += input.slice(lastIndex, match.index);

      // flatten deeper first
      let content = flattenEnv(envName, match[1]);
      // strip any same‑type wrappers inside
      content = content.replace(new RegExp(pattern, 'g'), (_, inner) =>
        flattenEnv(envName, inner)
      );

      result += `\\begin{${envName}}\n${content}\n\\end{${envName}}`;
      lastIndex = envRegex.lastIndex;
    }

    result += input.slice(lastIndex);
    return result;
  }

  // 2) merge any “…\end{env}   \begin{env}…” into one block
  function mergeEnv(envName: string, input: string): string {
    const mergePattern = new RegExp(
      String.raw`\\end\{${envName}\}[ \t\r\n]*\\begin\{${envName}\}`,
      'g'
    );
    return input.replace(mergePattern, '\n');
  }

  // 3) strip out purely empty lines
  function removeEmptyLines(input: string): string {
    // match lines that are only whitespace (or empty) and remove them
    return input.replace(/^[ \t]*[\r\n]/gm, '');
  }

  // apply steps
  let out = flattenEnv('itemize', text);
  out = flattenEnv('enumerate', out);
  out = mergeEnv('itemize', out);
  out = mergeEnv('enumerate', out);
  out = removeEmptyLines(out);

  return out;
}



