'use client';
import { useState } from 'react';
import fetchData from './lib/utils/fetchData';
import getPage from './lib/utils/getPage';
import { processBlocks } from './lib/utils/processBlocks';
import Head from 'next/head';
import type { Block } from './lib/notion/types';
import type { BlockObjectResponse, PageObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import TexCode from './components/TexCode';
import ProgressBar from './components/ProgressBar';
import { Preliminar } from './lib/constants/preliminar';
import { concatTex } from './lib/utils/TexConcat';
import JSONCode from './components/JSONCode';
import { postprocessTex } from './lib/utils/postProcess';


export default function Home() {
  const [pageId, setPageId] = useState('');
  const [notionToken, setNotionToken] = useState('');
  const [data, setData] = useState<BlockObjectResponse[] | null>(null);
  const [pageInfo, setPageInfo] = useState<PageObjectResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msgOutput, setOutput] = useState<string | null>(null);
  const [texOutput, setTeXOutput] = useState<string | null>(null);
  const [hasWeirdChars, setHasWeirdChars] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number; loading: boolean }>({ current: 0, total: 0, loading: false });

  const fetchDataHandler = async () => {
    try {
      setError(null);
      setData(null);
      const result = await fetchData(pageId, notionToken, setError);
      setData(result);
    } catch (err: unknown) {
      let errorMsg = 'Error desconegut';
      if (err instanceof Error) errorMsg = err.message;
      console.error('Error inesperat:', errorMsg);
      setError(errorMsg);
    }
  };

  const getPageHandler = async () => {
    try {
      setError(null);
      setPageInfo(null);
      const pageResult = await getPage(pageId, notionToken, setError);
      
      // Check if access was denied for the main page (this should be an error for the user)
      if ('accessDenied' in pageResult && pageResult.accessDenied) {
        setError('Page not accessible by integration. Make sure the page is shared with your integration.');
        return;
      }
      
      setPageInfo(pageResult as PageObjectResponse);
    } catch (err: unknown) {
      let errorMsg = 'Error desconegut';
      if (err instanceof Error) errorMsg = err.message;
      console.error('Error inesperat:', errorMsg);
      setError(errorMsg);
    }
  };

  const generateTeX = async () => {
    let outputRebut: { numBlocsProcessats: number; msgErrorOutput: string | null; texBlocks?: { id: string; tex: string }[] } = { numBlocsProcessats: 0, msgErrorOutput: null };
    try {
      setError(null);
      setOutput(null);
      setTeXOutput(null);
      setProgress({ current: 0, total: 0, loading: true });
      const jsonBlocs = await fetchData(pageId, notionToken, setError);
      if (!jsonBlocs) {
        setProgress({ current: 0, total: 0, loading: false });
        return;
      }
      console.log('fetchData correcte');
      try {
        console.log("Abans de processar els blocs");
        outputRebut = await processBlocks(
          jsonBlocs as Block[],
          notionToken,
          pageId,
          1,
          null,
          undefined,
          (current, total) => setProgress({ current, total, loading: true })
        );
        setProgress(prev => ({ ...prev, loading: false }));
        console.log("Blocs processats correctament");
        console.log("outputRebut:", outputRebut);
        if (outputRebut.msgErrorOutput !== null) {
          setOutput(outputRebut.msgErrorOutput);
          setTeXOutput(null);
        } else {
          setOutput(`Tot ha anat correctament. Blocs processats: ${outputRebut.numBlocsProcessats}`);
          const texString = (outputRebut.texBlocks && outputRebut.texBlocks.length > 0)
            ? outputRebut.texBlocks.map((b: { tex: string }) => b.tex).join('\n')
            : 'No TeX blocks generated.';
          console.log("Codi TeX rebut:", texString);
          setTeXOutput(postprocessTex(texString)[0]);
          setHasWeirdChars(postprocessTex(texString)[1]);
        }
      } catch (err: unknown) {
        setProgress(prev => ({ ...prev, loading: false }));
        let errorMsg = 'Error desconegut';
        if (err instanceof Error) errorMsg = err.message;
        console.error('Error al fer processBlocks:', errorMsg);
        setError(errorMsg);
        setTeXOutput(null);
      }
    } catch (err: unknown) {
      setProgress(prev => ({ ...prev, loading: false }));
      let errorMsg = 'Error desconegut';
      if (err instanceof Error) errorMsg = err.message;
      console.error('Error al fer fetchData:', errorMsg);
      setError(errorMsg);
      setTeXOutput(null);
    }
    console.log("Conversio a document LaTeX finalitzada!");
  };

  return (
    <div className="max-w-xl mx-auto p-8 font-sans text-gray-800">
      <Head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css"
        />
      </Head>
      <h1 className="text-3xl font-bold text-center text-green-600 mb-2">Convertir pàgina de Notion a document d&apos;Overleaf</h1>
      <h3 className="mt-6 text-lg text-gray-600 font-semibold">NOTION_TOKEN</h3>
      <input
        className="w-full p-3 mt-2 border border-gray-300 rounded-md text-base"
        type="text"
        placeholder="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"
        value={notionToken}
        onChange={(e) => setNotionToken(e.target.value)}
      />
      <h3 className="mt-6 text-lg text-gray-600 font-semibold">Page ID</h3>
      <input
        className="w-full p-3 mt-2 border border-gray-300 rounded-md text-base"
        type="text"
        placeholder="23d72e8225e180a48cf1ca83ce688d22"
        value={pageId}
        onChange={(e) => setPageId(e.target.value)}
      />
      <h3 className="mt-6 text-lg text-gray-600 font-semibold">Tria una opció</h3>
      <button className="bg-green-600 mt-6 text-white py-3 px-5 rounded-lg font-medium shadow hover:bg-green-500 w-full transition" onClick={fetchDataHandler}>
        Obtenir blocs
      </button>
      <button className="bg-green-600 mt-4 text-white py-3 px-5 rounded-lg font-medium shadow hover:bg-green-500 w-full transition" onClick={getPageHandler}>
        Obtenir informació de la pàgina
      </button>
      <button className="bg-green-600 mt-4 text-white py-3 px-5 rounded-lg font-medium shadow hover:bg-green-500 w-full transition" onClick={generateTeX}>
        Generar codi TeX
      </button>
      <h3 className="mt-6 text-lg text-gray-600 font-semibold">Output</h3>
      <div className="mt-2">
      {error && (
        <>
          <p className="mt-10 font-bold text-gray-800">Error</p>
          <pre className="text-red-600 mt-2 whitespace-pre-wrap">{error}</pre>
        </>
      )}

      {progress.loading && (
        <ProgressBar current={progress.current} total={progress.total} loading={progress.loading} />
      )}

      {msgOutput && (
        <>
          <p className="mt-10 font-bold text-gray-800">Missatge Output</p>
          <pre className="mt-2 bg-gray-100 p-3 rounded text-sm font-mono whitespace-pre-wrap">{msgOutput}</pre>
        </>
      )}

      {texOutput && (
        <>
          <p className="mt-10 font-bold text-gray-800">TeX generat</p>
          <details className="mb-4">
            <summary className="cursor-pointer font-semibold text-green-700">Preàmbul</summary>
            <div className="mt-2">
              <TexCode code={Preliminar} />
            </div>
          </details>
          <TexCode code={texOutput} />
          <details className="mt-4">
            <summary className="cursor-pointer font-semibold text-green-700">Tot junt</summary>
            <div className="mt-2">
          <TexCode code={concatTex(Preliminar, texOutput, hasWeirdChars)} />
            </div>
          </details>
        </>
      )}
      {data && (
        <details open className="mt-10 mb-4">
          <summary className="font-bold text-gray-800 cursor-pointer">JSON Data (Children)</summary>
          <div className="mt-2">
            <JSONCode code={JSON.stringify(data, null, 2)} />
          </div>
        </details>
      )}
      {pageInfo && (
        <details open className="mt-10 mb-4">
          <summary className="font-bold text-gray-800 cursor-pointer">JSON Data (Page Info)</summary>
          <div className="mt-2">
            <JSONCode code={JSON.stringify(pageInfo, null, 2)} />
          </div>
        </details>
      )}
      </div>
      <hr className="my-8 border-t border-gray-200" />
      <h1 className="text-2xl font-bold text-center text-green-600 mt-10">Exemple</h1>
      <h3 className="mt-6 text-lg text-gray-600 font-semibold">Pàgina de Notion d&apos;exemple</h3>
      <a
        href="https://silky-gastonia-a58.notion.site/Exportar-Notion-a-Overleaf-23d72e8225e180a48cf1ca83ce688d22?source=copy_link"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center bg-blue-600 rounded-lg px-4 py-3 my-4 shadow text-white font-medium hover:bg-blue-400 transition"
      >
        Exportar Notion a Overleaf
      </a>
      <p className="text-gray-400">
        Utilitza el NOTION_TOKEN i el Page ID que apareixen als placeholders, o entra a {' '}
        <a
          href="./botoGenerateTeX"
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-gray-400 hover:text-gray-600"
        >
          aquí
        </a> per fer servir la pàgina d&apos;exemple
        .
      </p>
      <div className="flex justify-center mt-12">
        <a
          href="https://github.com/Mapaor/GPT2Notion"
          target="_blank"
          rel="noopener noreferrer"
          title="Veure el repositori de GitHub"
          className="text-gray-700 text-4xl hover:text-green-600 transition"
        >
          <i className="fab fa-github"></i>
        </a>
      </div>
    </div>
  );
}