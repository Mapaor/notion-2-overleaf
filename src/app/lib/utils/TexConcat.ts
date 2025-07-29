
export function concatTex(preliminar: string, texOutput: string): string {
  // Split preliminar into lines
  const lines = preliminar.split(/\r?\n/);
  // Remove the last 3 lines
  const prelimWithoutEnd = lines.slice(0, -3).join('\n');
  // Add texOutput and the final \end{document}
  return `${prelimWithoutEnd}\n${texOutput}\n\n\\end{document}`;
}
