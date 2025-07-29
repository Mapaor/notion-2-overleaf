// Tipus RichText segons l'estructura real de la Notion API
export type RichText = {
    type: 'text' | 'equation';
    text?: {
        content: string;
        link: null | { url: string };
    };
    equation?: {
        expression: string;
    };
    annotations: {
        bold: boolean;
        italic: boolean;
        underline: boolean;
        strikethrough?: boolean;
        code?: boolean;
        color?: string;
    };
    plain_text: string;
    href: string | null;
};

export type NotionFile = {
    url: string;
    expiry_time?: string;
};

export type NotionExternal = {
    url: string;
};

export type ImageBlock = Block & {
    type: 'image';
    image: {
        type: 'file' | 'external';
        file?: NotionFile;
        external?: NotionExternal;
        caption: RichText[];
    };
};

export type EquationBlock = {
    type: 'equation';
    equation: {
        expression: string;
    };
};

export type Block = {
    id: string;
    type: string;
    archived?: boolean;
    in_trash?: boolean;
    has_children?: boolean;
    [key: string]: unknown;
};
