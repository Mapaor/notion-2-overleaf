import { Block, RichText, ImageBlock, EquationBlock } from '../notion/types';

// Funció per processar rich_text i convertir-lo a LaTeX mantenint l'estil
// Helper to nest LaTeX commands for multiple styles
function nestStyles(text: string, annotations: RichText['annotations']): string {
    let result = text;
    if (annotations.code) result = `\\texttt{${result}}`;
    if (annotations.strikethrough) result = `\\sout{${result}}`;
    if (annotations.underline) result = `\\underline{${result}}`;
    if (annotations.italic) result = `\\textit{${result}}`;
    if (annotations.bold) result = `\\textbf{${result}}`;
    // Color not handled for now
    return result;
}

function processChunks(rich_text: RichText[]): string {
    if (!Array.isArray(rich_text)) return '';
    return rich_text.map(chunk => {
        if (chunk.type === 'text') {
            let text = chunk.text?.content || '';
            if (chunk.annotations) {
                text = nestStyles(text, chunk.annotations);
            }
            return text;
        } else if (chunk.type === 'equation') {
            return `$${chunk.equation?.expression || ''}$`;
        } else {
            return 'ERROR DE LÒGICA';
        }
    }).join('');
}
import fetchData from './fetchData';



export async function processBlocks(
    blocks: Block[],
    notionToken: string,
    pageId: string,
    level = 1,
    parentBlockId: string | null = null,
    setError?: unknown,
    onProgress?: (current: number, total: number) => void
): Promise<{ numBlocsProcessats: number; msgErrorOutput: string | null; texBlocks: { id: string; tex: string }[] }> {
    const processables = [
        'paragraph',
        'bulleted_list_item',
        'numbered_list_item',
        'heading_1',
        'heading_2',
        'heading_3',
        'equation',
        'image'
    ];

    // Limitar la recursió a 3 nivells
    if (level > 3) {
        console.log("Nivell màxim d'anidament (3) assolit. No es processaran més nivells.");
        return { numBlocsProcessats: 0, msgErrorOutput: null, texBlocks: [] };
    }

    let numBlocsProcessats = 0;
    let msgErrorOutput: string | null = null;
    const texBlocks: { id: string; tex: string }[] = [];

    let i = 0;
    const totalBlocks = blocks.length;
    while (i < blocks.length) {
        const block = blocks[i];
        if (!block || !block.id || !block.type || block.archived || block.in_trash || !processables.includes(block.type)) {
            i++;
            continue;
        }
        try {
            if (onProgress) onProgress(i + 1, totalBlocks);
            await new Promise((resolve) => setTimeout(resolve, 334));
            let tex = '';

            // Paragraphs
            if (block.type === 'paragraph') {
                const content = processChunks((block[block.type] as { rich_text?: RichText[] })?.rich_text || []);
                tex = `${content}\\par`;
            }
            // Headings
            else if (block.type === 'heading_1') {
                const content = processChunks((block[block.type] as { rich_text?: RichText[] })?.rich_text || []);
                tex = `\\section*{${content}}`;
            } else if (block.type === 'heading_2') {
                const content = processChunks((block[block.type] as { rich_text?: RichText[] })?.rich_text || []);
                tex = `\\subsection*{${content}}`;
            } else if (block.type === 'heading_3') {
                const content = processChunks((block[block.type] as { rich_text?: RichText[] })?.rich_text || []);
                tex = `\\subsubsection*{${content}}`;
            }
            // Bulleted list item
            else if (block.type === 'bulleted_list_item') {
                const content = processChunks((block[block.type] as { rich_text?: RichText[] })?.rich_text || []);
                let childrenTeX = '';
                if (block.has_children) {
                    try {
                        const children = await fetchData(block.id, notionToken, setError);
                        if (children && children.length > 0) {
                            const childResult = await processBlocks(children as Block[], notionToken, pageId, level + 1, block.id, setError);
                            // Each child block on its own line
                            childrenTeX = childResult.texBlocks.map(b => '\n' + b.tex).join('');
                            numBlocsProcessats += childResult.numBlocsProcessats;
                            if (childResult.msgErrorOutput) {
                                msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + childResult.msgErrorOutput;
                            }
                        }
                    } catch {
                        msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + "Error inesperat obtenint o processant els children recursivament.";
                    }
                }
                tex = `\\begin{itemize}\n\\item ${content}${childrenTeX}\n\\end{itemize}`;
                texBlocks.push({ id: block.id, tex });
                numBlocsProcessats++;
                // Do NOT add children texBlocks to the top-level array (already included in this tex)
                tex = '';
            }
            // Numbered list item
            else if (block.type === 'numbered_list_item') {
                const content = processChunks((block[block.type] as { rich_text?: RichText[] })?.rich_text || []);
                let childrenTeX = '';
                if (block.has_children) {
                    try {
                        const children = await fetchData(block.id, notionToken, setError);
                        if (children && children.length > 0) {
                            const childResult = await processBlocks(children as Block[], notionToken, pageId, level + 1, block.id, setError);
                            // Each child block on its own line
                            childrenTeX = childResult.texBlocks.map(b => '\n' + b.tex).join('');
                            numBlocsProcessats += childResult.numBlocsProcessats;
                            if (childResult.msgErrorOutput) {
                                msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + childResult.msgErrorOutput;
                            }
                        }
                    } catch {
                        msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + "Error inesperat obtenint o processant els children recursivament.";
                    }
                }
                tex = `\\begin{enumerate}\n\\item ${content}${childrenTeX}\n\\end{enumerate}`;
                texBlocks.push({ id: block.id, tex });
                numBlocsProcessats++;
                // Do NOT add children texBlocks to the top-level array (already included in this tex)
                tex = '';
            }
            // Equation
            else if (block.type === 'equation') {
                // Notion API: block.equation?.expression (block-level), or block.equation (inline)
                let expr = '';
                if (typeof block.equation === 'object' && block.equation && 'expression' in block.equation) {
                    expr = (block.equation as { expression?: string }).expression || '';
                }
                tex = `\\begin{equation*}${expr}\\end{equation*}`;
            }
            // Image
            else if (block.type === 'image' && 'image' in block) {
                const imageBlock = block as ImageBlock;
                let imageUrl = '';
                let caption: string = '';
                if (imageBlock.image.type === 'file' && imageBlock.image.file) {
                    // Use only the filename for uploaded images, stripping query params
                    const url = imageBlock.image.file.url;
                    // Remove query string and fragment
                    const cleanUrl = url.split(/[?#]/)[0];
                    imageUrl = cleanUrl.substring(cleanUrl.lastIndexOf('/') + 1);
                } else if (imageBlock.image.type === 'external' && imageBlock.image.external) {
                    // Use the full URL for external images
                    imageUrl = imageBlock.image.external.url;
                }
                caption = processChunks(imageBlock.image.caption || []);
                tex = `\\begin{figure}[H]\n    \\centering\n    \\includegraphics[scale = 0.4]{${imageUrl}}\n    \\caption{${caption}}\n\\end{figure}`;
            }

            if (tex) {
                texBlocks.push({ id: block.id, tex });
                numBlocsProcessats++;
            }

            // Si té fills, processa'ls recursivament (handled above for list items)
            if (block.has_children && block.type !== 'bulleted_list_item' && block.type !== 'numbered_list_item') {
                try {
                    const children = await fetchData(block.id, notionToken, setError);
                    if (children && children.length > 0) {
                        const childResult = await processBlocks(children as Block[], notionToken, pageId, level + 1, block.id, setError);
                        numBlocsProcessats += childResult.numBlocsProcessats;
                        texBlocks.push(...childResult.texBlocks);
                        if (childResult.msgErrorOutput) {
                            msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + childResult.msgErrorOutput;
                        }
                    }
                } catch {
                    msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + "Error inesperat obtenint o processant els children recursivament.";
                }
            }
        } catch {
            msgErrorOutput = (msgErrorOutput ? msgErrorOutput + '\n' : '') + "Error inesperat processant un bloc.";
        }
        i++;
    }

    console.log(`Tots els blocs de nivell ${level} iterats. Num de blocs processats: ${numBlocsProcessats}`);
    const outputFinal = { numBlocsProcessats, msgErrorOutput, texBlocks };
    console.log(`Output final del nivell ${level}:`, outputFinal);
    console.log(`Codi TeX generat:`, texBlocks.map(b => b.tex).join('\n'));
    return { numBlocsProcessats, msgErrorOutput, texBlocks };

}