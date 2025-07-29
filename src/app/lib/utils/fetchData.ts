async function fetchData(blockId: string, notionToken: string, setError: unknown): Promise<unknown[]> {
    if (!blockId || !notionToken) {
        throw new Error('Falten el blockId o el notionToken');
    }
    try {
        const res = await fetch('/api/notionGET', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ pageId: blockId, notionToken }),
        });
        if (!res.ok) {
            throw new Error(`Error obtenint blocs: ${res.status}`);
        }
        const json = await res.json();
        if (!json || !json.results || !Array.isArray(json.results)) {
            throw new Error('Resposta JSON no vàlida o sense blocs.');
        }
        return json.results;
    } catch (err: unknown) {
        let errorMsg = 'Error desconegut';
        if (err instanceof Error) errorMsg = err.message;
        console.error('Error al fetchData:', errorMsg);
        throw err;
    }
}

export default fetchData;