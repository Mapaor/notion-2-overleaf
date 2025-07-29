import { Client } from '@notionhq/client';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  console.log('Rebent petició POST');
  try {
    const body = await req.json();
    const { pageId, notionToken } = body;

    if (!pageId || !notionToken) {
      return new Response(JSON.stringify({ error: 'Falten el blockId o el notionToken' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const notion = new Client({ auth: notionToken });
    const response = await notion.blocks.children.list({
      block_id: pageId,
    });

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    let errorMsg = 'Error desconegut';
    if (error instanceof Error) errorMsg = error.message;
    console.error('Error:', errorMsg);
    return new Response(JSON.stringify({ error: errorMsg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}