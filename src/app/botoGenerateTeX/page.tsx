'use client';
import { useState } from 'react';
import fetchData from '../lib/utils/fetchData';
import { processBlocks } from '../lib/utils/processBlocks';
import type { Block } from '../lib/notion/types';
import type { BlockObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import TexCode from '../components/TexCode';
import { Preliminar } from '../lib/constants/preliminar';
import { concatTex } from '../lib/utils/TexConcat';
import ProgressBar from '../components/ProgressBar';
import { postprocessTex } from '../lib/utils/postProcess';

export default function SimpleTeXButton() {
  const [error, setError] = useState<string | null>(null);
  const [texOutput, setTeXOutput] = useState<string | null>(null);
  const [hasWeirdChars, setHasWeirdChars] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number; loading: boolean }>({ current: 0, total: 0, loading: false });

  // Hardcoded values
  const notionToken = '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';
  const pageId = '23d72e8225e180a48cf1ca83ce688d22';

  const generateTeX = async () => {
    setError(null);
    setTeXOutput(null);
    setProgress({ current: 0, total: 0, loading: true });
    try {
      const jsonBlocs: BlockObjectResponse[] = await fetchData(pageId, notionToken, setError);
      if (!jsonBlocs) {
        setProgress({ current: 0, total: 0, loading: false });
        return;
      }
      const outputRebut = await processBlocks(
        jsonBlocs as Block[],
        notionToken,
        pageId,
        1,
        null,
        undefined,
        (current, total) => setProgress({ current, total, loading: true })
      );
      setProgress(prev => ({ ...prev, loading: false }));
      if (outputRebut.msgErrorOutput !== null) {
        setError(outputRebut.msgErrorOutput);
        setTeXOutput(null);
      } else {
        const texString = (outputRebut.texBlocks && outputRebut.texBlocks.length > 0)
          ? outputRebut.texBlocks.map((b: { tex: string }) => b.tex).join('\n')
          : 'No TeX blocks generated.';
        setTeXOutput(postprocessTex(texString)[0]);
        setHasWeirdChars(postprocessTex(texString)[1]);
      }
    } catch (err) {
      setProgress(prev => ({ ...prev, loading: false }));
      setError('Error inesperat: ' + (err instanceof Error ? err.message : 'Unknown error'));
      setTeXOutput(null);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8 font-sans text-gray-800">
      <button className="bg-green-600 text-white py-3 px-5 rounded-lg font-medium shadow hover:bg-green-500 w-full transition mb-6" onClick={generateTeX}>
        Generar TeX
      </button>
      <div>
        {error && (
          <>
            <h3 className="font-bold text-red-600 mb-2">Error</h3>
            <pre className="bg-red-100 p-3 rounded text-sm font-mono whitespace-pre-wrap mb-4">{error}</pre>
          </>
        )}
        {progress.loading && (
          <ProgressBar current={progress.current} total={progress.total} loading={progress.loading} />
        )}
        {texOutput && (
          <>
            <h3 className="font-bold text-green-700 mb-2">TeX generat</h3>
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
      </div>
    </div>
  );
}
