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
    console.log("MERGING CONSECUTIVE LISTS");
    console.log("RAW INPUT:", JSON.stringify(text));
    // Fix: Replace double backslashes with single backslash for regex matching
    const normalized = text.replace(/\\\\/g, "\\");
  // Helper to merge consecutive environments of a given type
  function mergeEnv(envName: string, input: string): string {
    // Regex to match \begin{envName} ... \end{envName} blocks
    const pattern = String.raw`\\begin\{${envName}\}([\s\S]*?)\\end\{${envName}\}`;
    console.log(`mergeEnv: envName=${envName}, regex=`, pattern);
    const envRegex = new RegExp(pattern, 'g');
    let result = '';
    let lastIndex = 0;
    let match;
    // Collect all matches
    const matches: { start: number; end: number; content: string }[] = [];
    while ((match = envRegex.exec(input)) !== null) {
      matches.push({
        start: match.index,
        end: envRegex.lastIndex,
        content: match[1],
      });
    }
    console.log(`mergeEnv: envName=${envName}, found ${matches.length} matches`);
    matches.forEach((m, idx) => {
      console.log(`  Match ${idx}: start=${m.start}, end=${m.end}, content=`, JSON.stringify(m.content));
    });
    if (matches.length === 0) return input;

    let i = 0;
    while (i < matches.length) {
      // Start of a group of consecutive environments
      const groupStart = matches[i].start;
      let groupEnd = matches[i].end;
      let mergedContent = matches[i].content;
      let j = i + 1;
      // Merge all consecutive environments separated only by whitespace
      while (
        j < matches.length &&
        /^[ \t\r\n]*$/.test(input.slice(groupEnd, matches[j].start))
      ) {
        console.log(`  Merging match ${j} into group starting at ${i}`);
        mergedContent += matches[j].content;
        groupEnd = matches[j].end;
        j++;
      }
      result += input.slice(lastIndex, groupStart);
      // Ensure each \item is on its own line, and begin/end on their own lines
      const formattedContent = mergedContent
        .replace(/\\item/g, '\n\\item')
        .replace(/^\n+/, '') // Remove leading newlines
        .replace(/\s+$/, ''); // Remove trailing whitespace
      result += `\\begin{${envName}}\n${formattedContent}\n\\end{${envName}}`;
      lastIndex = groupEnd;
      i = j;
    }
    result += input.slice(lastIndex);
    console.log(`mergeEnv: result=`, result);
    return result;
  }

  // Merge itemize and enumerate consecutives
  let merged = mergeEnv('itemize', normalized);
  merged = mergeEnv('enumerate', merged);
  return merged;
}



